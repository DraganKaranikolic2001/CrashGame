import crypto, { randomBytes, createHash } from 'node:crypto'

const HOUSE_EDGE = 0.03

export function generateSeed()
{
    const buf = crypto.randomBytes(32).toString('hex');
    // console.log("Buf: " + buf);
    return buf;
}

export function hashSeed(seed){
    const h = createHash('sha256').update(seed).digest('hex');
    // console.log("H: " + h)
    return h;
}

export function crashFromSeed(seed,houseEdge = HOUSE_EDGE)
{
    const hash = hashSeed(seed);
    const first8 = hash.slice(0,8);
    const r = parseInt(first8,16)/(2**32);
    // console.log("R: " + r);
    const crashPoint = Math.max(1.0,Math.floor(100*(1-houseEdge)/(1-r))/100);
    return crashPoint
}

