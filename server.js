import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {WebSocketServer,WebSocket} from 'ws';
import {randomUUID} from 'node:crypto';
const PORT=Number(process.env.PORT)||3000, ROOT=resolve('public'), rooms=['plaza','cafe','beach'];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
const clients=new Map(), colors=['#49b6f5','#f575a6','#73c96d','#ffd45e','#a389fa','#f59a56'];
const clean=(s,n)=>typeof s==='string'?s.trim().slice(0,n):'';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number(x)||0));
function send(ws,msg){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(msg))}
function broadcast(room,msg,except){for(const [ws,p] of clients)if(ws!==except&&p.room===room&&p.joined)send(ws,msg)}
function snapshot(room){return [...clients.values()].filter(x=>x.room===room&&x.joined).map(({id,name,color,x,y,room})=>({id,name,color,x,y,room}))}
const server=http.createServer(async(req,res)=>{const path=new URL(req.url||'/', 'http://localhost').pathname;if(path==='/health'){res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify({ok:true,players:[...clients.values()].filter(p=>p.joined).length}))}try{const file=resolve(ROOT,'.'+decodeURIComponent(path==='/'?'/index.html':path));if(file!==ROOT&&!file.startsWith(ROOT+sep)){res.writeHead(403);return res.end()}const data=await readFile(file);res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(data)}catch{res.writeHead(404);res.end('No encontrado')}});
const wss=new WebSocketServer({server,path:'/ws',maxPayload:4096});
wss.on('connection',ws=>{const p={id:randomUUID(),name:'Visitante',color:colors[0],x:480,y:350,room:'plaza',joined:false};clients.set(ws,p);send(ws,{type:'welcome',id:p.id,rooms});let started=Date.now(),requests=0;
ws.on('message',bytes=>{if(Date.now()-started>1000){started=Date.now();requests=0}if(++requests>18)return;let m;try{m=JSON.parse(bytes.toString())}catch{return}if(!m||typeof m!=='object')return;
if(m.type==='join'&&!p.joined){const name=clean(m.name,18).replace(/[^\p{L}\p{N}_ -]/gu,'');p.name=name.length>=2?name:'Pingüino';p.color=colors.includes(m.color)?m.color:colors[0];p.joined=true;send(ws,{type:'snapshot',room:p.room,players:snapshot(p.room)});broadcast(p.room,{type:'player-joined',player:p},ws)}
else if(!p.joined)return;
else if(m.type==='move'){p.x=clamp(m.x,45,915);p.y=clamp(m.y,160,500);broadcast(p.room,{type:'move',id:p.id,x:p.x,y:p.y},ws)}
else if(m.type==='room'&&rooms.includes(m.room)&&m.room!==p.room){broadcast(p.room,{type:'player-left',id:p.id},ws);p.room=m.room;p.x=480;p.y=350;send(ws,{type:'snapshot',room:p.room,players:snapshot(p.room)});broadcast(p.room,{type:'player-joined',player:p},ws)}
else if(m.type==='chat'){const message=clean(m.message,100).replace(/[<>]/g,'');if(message)broadcast(p.room,{type:'chat',id:p.id,name:p.name,message})}});
ws.on('close',()=>{clients.delete(ws);if(p.joined)broadcast(p.room,{type:'player-left',id:p.id},ws)})});
server.listen(PORT,'0.0.0.0',()=>console.log('Club Penguin New http://localhost:'+PORT));
