import {describe, it, expect, vi} from 'vitest';
import {GameState} from '../src/GameState.js';

describe ('subscribe i notify', () => {
//   it ('poziv listenera kad stigne handle', () => {
//     const gs = GameState ();
//     const fn = vi.fn ();
//     gs.subscribe (fn);

//     gs.handleMessage ({
//       type: 'round_betting',
//       payload: {
//         roundId: 1,
//         hash: 'abc',
//         bettingEnd: 1000,
//       },
//     });

//     expect (fn).toHaveBeenCalledTimes (1);
//   });
//   it('ne poziva listener za poruku bez handlera',()=>{
//     const gs = GameState();
//     const fn = vi.fn();
//     gs.subscribe(fn);
//     gs.handleMessage({type:'tick',payload:{}})

//     expect(fn).toHaveBeenCalledTimes(0);
//   })
  it('ne poziva listener posle unsubcribe',()=>{
    const gs = GameState();
    const fn = vi.fn();
    console.dir(gs.subscribe);
    const unsubscribe = gs.subscribe(fn);

    unsubscribe();
    gs.handleMessage({type:'round_betting',payload:{
        roundId: 1,
        hash: 'abc',
        bettingEnd: 1000
    }})
    expect(fn).toHaveBeenCalledTimes(0);
  })
});
