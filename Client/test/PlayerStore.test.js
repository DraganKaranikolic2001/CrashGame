import {describe, it, vi, expect} from 'vitest';
import {PlayerStore,STATES} from '../src/PlayerStore.js';

describe ('Test za add i get Player', () => {
  it ('provera add i get za STATE=IDLE', () => {
    const pStore = PlayerStore();
    pStore.addPlayer(12, 200);
    const p = pStore.getPlayer (12);
    expect (p.balance).toBe (200);
    expect (p.state).toBe (STATES.IDLE);
    expect (p.amount).toBe (0);
  });
  it('nepoznati igrac',()=>{
    const pStore = PlayerStore();
    pStore.addPlayer(1,1000);
    expect(()=>pStore.getPlayer(2)).toThrow('Nepostoji taj igrac');
  })
  it('igrac vec postoji kad se doda',()=>{
    const pStore = PlayerStore();
    pStore.addPlayer(1,1000);
    expect(()=>pStore.addPlayer(1,1000)).toThrow('Igrac vec postoji')
  })
});
