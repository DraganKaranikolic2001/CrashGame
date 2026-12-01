import { GameLoop } from "../src/GameLoop.js";


const loop = new GameLoop({
    clock : {now:()=>Date.now()},
    emit :  (msg) =>{
        console.log(msg)
    }
});


loop.start();

