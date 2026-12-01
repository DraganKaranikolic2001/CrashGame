// test/GameLoop.test.js
import {describe, it, expect} from 'vitest';
import {GameLoop} from '../src/GameLoop.js';

describe ('GameLoop', () => {
  it ('emituje round_betting pri startu', () => {
    const messages = [];

    const loop = new GameLoop ({
      clock: {now: () => 0},
      emit: m => messages.push (m),
    });

    loop.start ();
    loop.stop ();
    console.log(messages[0]);
    expect (messages.map (m => m.type)).toEqual (['round_betting']);
    const msg = messages[0];
    expect (msg.payload.hash).toBeDefined ();
    expect (msg.payload).not.toHaveProperty ('serverSeed');
    expect (msg.payload).not.toHaveProperty ('crashPoint');
    expect (msg.payload).not.toHaveProperty ('crashAt');
  });
});
