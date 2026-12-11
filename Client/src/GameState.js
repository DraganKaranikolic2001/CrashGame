export const GameState =()=>{
    const state = {
        playerId: null,
        roundId: 0,
        balance: 0,
        hash: null,
        bettingEnd: null,
        startedAt: null,
        crashedEnd: null,
        phase: null,
        crashPoint: null,
        serverSeed: null,
        history: []
    }

    const listeners = new Set();

    const handlers = {
        'init':(p) =>{
            state.playerId = p.playerId;
            state.balance = p.balance;
            state.history = [...p.history];
            //moze se zameniti petljom 
            state.roundId = p.round.roundId;
            state.phase = p.round.phase;
            state.hash = p.round.hash ?? null;
            state.bettingEnd = p.round.bettingEnd ?? null;
            state.startedAt = p.round.startedAt ?? null;
            state.crashPoint = p.round.crashPoint ?? null;
            state.serverSeed = p.round.serverSeed ?? null;
            state.crashedEnd = p.round.crashedEnd ?? null;
        },
        'round_betting':(p) =>{
            state.roundId = p.roundId;
            state.hash = p.hash;
            state.bettingEnd = p.bettingEnd;
            state.phase = 'BETTING';
            state.serverSeed = null;
            state.crashPoint = null;
            state.startedAt = null;
            state.crashedEnd = null;
        },
        'round_start':(p) =>{
            state.roundId = p.roundId;
            state.startedAt = p.startedAt;
            state.phase = 'FLYING';
        },
        'round_crash':(p) =>{
            state.roundId = p.roundId;
            state.crashPoint = p.crashPoint;
            state.serverSeed = p.serverSeed;
            state.crashedEnd = p.crashedEnd;
            state.history = [...p.history];
            state.phase = 'CRASHED';
        },
        'disconnected':()=>{
            state.phase = 'DISCONNECTED'
        }
    }

    function handleMessage(msg){
        const handler = handlers[msg.type];
        if(!handler) return;
        handler(msg.payload);
        notify();
    }

    function subscribe(fn){
        listeners.add(fn);
        return()=> listeners.delete(fn);
    }
    
    function notify(){
        for(const fn of listeners) fn(getState())
    }

    function getState(){
        return {...state, history: [...state.history]}
    }

    return{getState, handleMessage,subscribe}   
}