const OPEN = 1;

export const NetworkService = ({
  url,
  clock,
  gameState,
  WebSocketImp = WebSocket,
}) => {
  let ws = null;

  function connect () {
    ws = new WebSocketImp (url);
    ws.onopen = () => {
      console.log ('Connected to server');
    };
    ws.onmessage = e => {
      let data;
      try {
        data = JSON.parse (e.data);

        if (data.type != 'tick') {
         console.log('Received:', data.type, data.payload)
        }
      } catch (error) {
        console.error ('Error parsing WebSocket message: ', error);
        return;
      }
      // Handle incoming messages
      if (typeof data.payload?.serverNow === 'number')
        clock.updateOffset (data.payload.serverNow);
      gameState.handleMessage (data);
    };
    ws.onerror = e => {
      console.error ('WebSocket error: ', e);
    };
    ws.onclose = e => {
      console.log ('WebSocket closed: ', e.code, e.reason);
      gameState.handleMessage({type:'disconnected',payload:{}})
    };
  }

  function send (type, payload) {
    if (ws && ws.readyState === OPEN) {
      ws.send (JSON.stringify ({type, payload}));
    }
  }
  function close () {
    if (ws) {
      ws.close ();
    }
  }

  return {
    connect,
    send,
    close,
  };
};
