  import {GameState} from './GameState.js';
  import {Multiplier} from './Multiplicator.js';
  import {NetworkService} from './NetworkService.js';
  import {Clock} from './Clock.js';

  function start () {
    const clock = Clock ({now: () => Date.now ()});
    const gameState = GameState ();
    const networkService = NetworkService ({
      url: 'ws://localhost:8080',
      gameState,
      clock: clock,
    });

    networkService.connect();
    // setInterval (() => {
    //   const s = gameState.getState ();
    //   if (s.phase === 'FLYING')
    //     console.log (Multiplier (clock.getServerTime (), s.startedAt));
    // }, 100);
  }

  start ();
