import { crashFromSeed,generateSeed } from "../src/CrashGenerator.js";

const N = 100000;
let preko2 = 0;
let preko10 = 0;

for(let i =0 ;i<N;i++)
{
    const crashPoint = crashFromSeed(generateSeed());
    if(crashPoint>=2) preko2++;
    if(crashPoint>=10) preko10++;
    
}


console.log('preko 2x: ' , (preko2/N*100).toFixed(2), '%')
console.log('preko 10x: ' , (preko10/N*100).toFixed(2), '%')