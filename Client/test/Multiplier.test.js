import {describe, expect, it} from 'vitest';
import {Multiplier} from '../src/Multiplicator.js';


describe('Multiplier', () => {
    // it('should return 1 if startedAt is not provided',()=>{
    //     expect(Multiplier(1000,null)).toBe(1);
    // })
    // it('should return 1 if serverTime is less than startedAt',()=>{
    //     expect(Multiplier(1000,2000)).toBe(1);
    // })
    it('should return 1 if serverTime is equal to startedAt',()=>{
        expect(Multiplier(1000,1000)).toBe(1);
    })
})

