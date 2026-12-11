import { WebSocketServer } from "ws";
import {GameLoop} from './GameLoop.js'
const PORT = 8080

const wss = new WebSocketServer({port: PORT})
const clock = {now:()=>Date.now()}
const loop = GameLoop({
    clock: clock,
    emit: (msg)=> broadcast(msg)
})

wss.on('connection',(ws)=>{
    console.log("Klijent ulogovan");

    const playerId = crypto.randomUUID();
    ws.playerId=playerId;

    ws.send(JSON.stringify({
        type: 'init',
        payload: {
             playerId,
            "balance": 1000,
            "history" : loop.getHistory(),
            "serverNow": clock.now(),
            "round" : loop.getRoundState()
        }
    }))

    ws.on('close',(code) => console.log('Klijent otisao',code))
})

function broadcast(msg){
    const data = JSON.stringify(msg);
    for(const client of wss.clients)
    {
        if(client.readyState === 1) client.send(data)
    }
}

loop.start();