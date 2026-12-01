import {describe, it, expect} from 'vitest';
import {GameState} from '../src/GameState.js';

const initBetting = {
  type: 'init',
  payload:{
    playerId: 1,
    balance: 1000,
    history: [2.5,1.1,3.2],
    serverNow: 123456789,
    round: {
      roundId: 1,
      phase: 'betting',
      hash: 'abc',
      bettingEnd: 7000,
    }
  }
}

// describe('GameState init', ()=>{
//   it('upisuje podatke kad igrac udje u BETTING fazu',()=>{
//     const gs = GameState()
//     gs.handleMessage(initBetting)
//     const s = gs.getState()
//     expect(s.playerId).toBe(1)
//     expect(s.balance).toBe(1000)
//     expect(s.history).toEqual([2.5,1.1,3.2])
//     expect(s.phase).toBe('betting')
//     expect(s.roundId).toBe(1)
//     expect(s.hash).toBe('abc')
//     expect(s.bettingEnd).toBe(7000)
//     expect(s.startedAt).toBeNull()
//     expect(s.crashPoint).toBeNull()
//     expect(s.serverSeed).toBeNull()
//     expect(s.crashedEnd).toBeNull()
//   })
// })

// const bettingMessage = {
//   type: 'round_betting',
//   payload:{
//     roundId: 2,
//     hash: 'def',
//     bettingEnd: 8000,
//     serverNow: 123456790,
//   }}

// describe('GameState round_betting', ()=>{
//   it('upisuje podatke kad igrac udje u BETTING fazu',()=>{
//     const gs = GameState()
//     gs.handleMessage(bettingMessage)
//     const s = gs.getState()
//     expect(s.roundId).toBe(2)
//     expect(s.phase).toBe('BETTING')
//     expect(s.hash).toBe('def')
//     expect(s.bettingEnd).toBe(8000)
//   })
// })



// const flyingMessage = {
//   type: 'round_start',
//   payload:{
//     roundId:2,
//     startedAt: 123456791,
//   }}

// describe('GameState round_start',()=>{
//   it('upisuje podatke kada igrac udje u FLYING fazu',()=>{
//     const gs = GameState();
//     gs.handleMessage(flyingMessage);
//     const s = gs.getState();
//     expect(s.roundId).toBe(2);
//     expect(s.phase).toBe('FLYING');
//     expect(s.startedAt).toBe(123456791);
//   })
// })


// const crashedMessage = {
//   type: 'round_crash',
//   payload:{
//     roundId: 2, 
//     crashPoint: 3.2,
//     serverSeed: 'ghi',
//     crashedEnd: 123456792,
//     history: [2.5,1.1,3.2]
//   }
// }

// describe('GameState round_crash',()=>{
//   it('upisuje podatke kada igrac udje u CRASHED fazu',()=>{
//     const gs = GameState();
//     gs.handleMessage(crashedMessage);
//     const s = gs.getState();
//     expect(s.roundId).toBe(2);
//     expect(s.phase).toBe('CRASHED');
//     expect(s.crashPoint).toBe(3.2);
//     expect(s.serverSeed).toBe('ghi');
//     expect(s.crashedEnd).toBe(123456792);
//     expect(s.history).toEqual([2.5,1.1,3.2]);
//   })
// })



// describe('GameState', () => {
//   it('na početku nema fazu', () => {
//     const gs = GameState()
//     expect(gs.getState().phase).toBeNull()
//   })

//   it('getState vraća kopiju', () => {
//     const gs = GameState()
//     const s = gs.getState()
//     s.phase = 'NESTO'
//     expect(gs.getState().phase).toBeNull()
//   })
// })