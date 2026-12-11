import {generateSeed, crashFromSeed, hashSeed} from './CrashGenerator.js';
const BETTING_MS = 6000;
const CRASHED_MS = 3000;
const TICK = 100;
const HISTORY_SIZE = 20;
const K = 0.06;

const PHASES = {
  BETTING: 'BETTING',
  FLYING: 'FLYING',
  CRASHED: 'CRASHED',
};

export const GameLoop = ({clock, emit}) => {
  if(!emit) throw new Error('emit je obavezan')
  let phase=null;
  let roundId = 0;
  let history = [];

  //podaci runde
  let hash = null;
  let serverSeed = null;
  let crashPoint = null;
  let bettingEnd = null;
  let startedAt = null;
  let crashAt = null;
  let crashedEnd = null;  

  let phaseTimer = null;
  let tickTimer = null;

  function start(){
    transitionTo(PHASES.BETTING);
  }

  function stopTimers() {
    clearTimers();
  }

  function clearTimers(){
    if(phaseTimer){
      clearTimeout(phaseTimer);
      phaseTimer = null;
    }
    if(tickTimer){
      clearInterval(tickTimer);
      tickTimer = null;
    }
  }

  function transitionTo(next){
    clearTimers();
    phase=next;
    switch(phase){
      case PHASES.BETTING:
        onEnterBetting();
        break;
      case PHASES.FLYING:
        onEnterFlying();
        break;
      case PHASES.CRASHED:
        onEnterCrashed();
        break;
      default:
        throw new Error(`Nepoznata faza ${phase}`);
    }
  }

    function currentMultiplier(){
      const t = (clock.now() - startedAt) /1000;
      return Math.exp(K*t);
    }
    function updateHistory(){
      history.unshift(crashPoint);
      if(history.length > HISTORY_SIZE) history.pop();
    }
    function roundedMultiplier(){
      return Math.floor(currentMultiplier()*100)/100;
    }
    function getHistory(){
      return [...history];
    }
    function getRoundState(){
      switch(phase){
        case PHASES.BETTING :
          return {
            phase: phase,
            roundId: roundId,
            hash: hash,
            bettingEnd : bettingEnd,
            };
        case PHASES.FLYING :
          return{
            phase:phase,
            roundId:roundId,
            hash : hash,
            startedAt: startedAt,
            multiplier : roundedMultiplier()
          }
        case PHASES.CRASHED : 
          return{
            phase:phase,
            roundId:roundId,
            serverSeed: serverSeed,
            crashPoint:crashPoint,
            crashedEnd:crashedEnd
          }
      }
  }
  function onEnterBetting(){
    roundId++;
    serverSeed = generateSeed();
    hash = hashSeed(serverSeed);
    crashPoint = crashFromSeed(serverSeed);
    bettingEnd = clock.now() + BETTING_MS;
    emit({
      type: 'round_betting',
      payload: {
        roundId: roundId,
        hash: hash,
        bettingEnd: bettingEnd,
        serverNow: clock.now(),
      }
    })
    phaseTimer = setTimeout(()=>{
      if(crashPoint === 1.00){
        transitionTo(PHASES.CRASHED);
      }
      else{
        transitionTo(PHASES.FLYING);
      }
    }, BETTING_MS);
  }
  function onEnterFlying(){
    startedAt = clock.now();
    crashAt = startedAt + Math.log(crashPoint)/K*1000;
    let flyingDuration = crashAt - startedAt;
    emit({
      type: 'round_start',
      payload: {
        roundId: roundId,
        startedAt: startedAt,
        serverNow: clock.now(),
      }
    })
    tickTimer = setInterval(()=>{
      emit({
        type: 'tick',
        payload: {
          roundId : roundId,
          multiplier : roundedMultiplier(),
          serverNow: clock.now()
        }
      })
    },TICK)
    phaseTimer = setTimeout(()=>{
      transitionTo(PHASES.CRASHED);
    }, flyingDuration)
  }

  function onEnterCrashed(){
    updateHistory();
    crashedEnd = clock.now() + CRASHED_MS;
    emit({
      type: 'round_crash',
      payload:{
        roundId: roundId,
        crashPoint: crashPoint,
        serverSeed: serverSeed,
        history: [...history],
        serverNow: clock.now(),
        crashedEnd: crashedEnd
      }
    })
    phaseTimer = setTimeout(()=>{
      transitionTo(PHASES.BETTING);
    }, CRASHED_MS)
  }


  return {
    start,
    stopTimers,
    getRoundState,
    getHistory
  }

}
