// Lokale MQTT-broker (websocket) om het spel zonder internet te testen.
import { createServer } from 'node:http';
import { WebSocketServer, createWebSocketStream } from 'ws';
import Aedes from 'aedes';
const port = Number(process.argv[2] || 8883);
const aedes = await (Aedes.createBroker ? Aedes.createBroker() : new Aedes());
const server = createServer();
const wss = new WebSocketServer({ server, path: '/mqtt' });
wss.on('connection', (ws) => aedes.handle(createWebSocketStream(ws)));
server.listen(port, () => console.log('broker op ws://localhost:' + port + '/mqtt'));
