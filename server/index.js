'use strict';
const http = require('http');
const WebSocket = require('ws');
const PORT = Number(process.env.PORT || 8080);
const SIZE = 2600, TICK = 50;
const COLORS = ['#55e6a5','#ffbd4a','#65b8ff','#fa7eae','#b18cff','#f47752','#e6ed67'];
const rand = (a,b) => a + Math.random()*(b-a);
const foods = Array.from({length:420},()=>({x:rand(30,SIZE-30),y:rand(30,SIZE-30),r:rand(3,7),c:COLORS[Math.floor(rand(0,COLORS.length))]}));
const players = new Map();
const server = http.createServer((req,res)=>{res.writeHead(200,{'content-type':'application/json','access-control-allow-origin':'*'});res.end(JSON.stringify({game:'Super Worms Evolution',status:'online',players:players.size}));});
const wss = new WebSocket.Server({server});
function newPlayer(ws,name,color){const id='p'+Math.random().toString(36).slice(2,10);const x=rand(150,SIZE-150),y=rand(150,SIZE-150);const p={id,name:String(name||'Jogador').replace(/[<>]/g,'').slice(0,16)||'Jogador',color:COLORS.includes(color)?color:COLORS[Math.floor(rand(0,COLORS.length))],x,y,angle:rand(0,Math.PI*2),speed:2.2,size:18,score:0,body:Array.from({length:18},(_,i)=>({x:x-i*9,y})),ws,inputAngle:0,boost:false};players.set(id,p);ws.playerId=id;return p;}
wss.on('connection',ws=>{ws.on('message',raw=>{let m;try{m=JSON.parse(raw.toString())}catch(_){return}if(m.type==='join'&&!ws.playerId){const p=newPlayer(ws,m.name,m.color);ws.send(JSON.stringify({type:'welcome',id:p.id}));}else if(m.type==='input'&&ws.playerId){const p=players.get(ws.playerId);if(p){const a=Number(m.angle);if(Number.isFinite(a))p.inputAngle=a;p.boost=!!m.boost;}}});ws.on('close',()=>{if(ws.playerId)players.delete(ws.playerId)});});
function tick(){for(const p of players.values()){let d=Math.atan2(Math.sin(p.inputAngle-p.angle),Math.cos(p.inputAngle-p.angle));p.angle+=Math.max(-.12,Math.min(.12,d));const speed=p.boost&&p.score>3?3.3:2.25;p.x=Math.max(18,Math.min(SIZE-18,p.x+Math.cos(p.angle)*speed));p.y=Math.max(18,Math.min(SIZE-18,p.y+Math.sin(p.angle)*speed));p.body.unshift({x:p.x,y:p.y});while(p.body.length<Math.min(18+p.score*.45,110))p.body.push({...p.body[p.body.length-1]});while(p.body.length>Math.min(18+p.score*.45,110))p.body.pop();for(let i=foods.length-1;i>=0;i--){const f=foods[i];if(Math.hypot(p.x-f.x,p.y-f.y)<p.size+f.r+3){p.score++;p.size=Math.min(30,18+p.score*.025);foods.splice(i,1);foods.push({x:rand(30,SIZE-30),y:rand(30,SIZE-30),r:rand(3,7),c:COLORS[Math.floor(rand(0,COLORS.length))]});}}
// Self/body and head-to-head collisions: eliminate the player that hits another body.
let dead=false;for(const q of players.values()){if(q.id===p.id)continue;for(let i=5;i<q.body.length;i+=2){if(Math.hypot(p.x-q.body[i].x,p.y-q.body[i].y)<p.size*.72){dead=true;break;}}if(dead)break;}if(dead){p.score=0;p.x=rand(120,SIZE-120);p.y=rand(120,SIZE-120);p.body=Array.from({length:18},(_,i)=>({x:p.x-i*8,y:p.y}));}}
const list=[...players.values()];const snapshot={type:'state',players:list.map(({ws,inputAngle,boost,...p})=>p),foods,leaderboard:list.slice().sort((a,b)=>b.score-a.score).slice(0,5).map(p=>({name:p.name,score:p.score}))};const data=JSON.stringify(snapshot);for(const p of list)if(p.ws.readyState===WebSocket.OPEN)p.ws.send(data);}
setInterval(tick,TICK);server.listen(PORT,'0.0.0.0',()=>console.log(`Super Worms Evolution server listening on ${PORT}`));
