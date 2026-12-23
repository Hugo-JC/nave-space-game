const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { Server } = require('socket.io');
const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8080);
const server = http.createServer((req,res)=>{
  const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const allowed = new Set(['/','/index.html','/coop-client.js','/manifest.webmanifest','/sw.js','/assets/icon.svg','/assets/icon-192.png','/assets/icon-512.png']);
  const target = pathname === '/' ? '/index.html' : pathname;
  if (!allowed.has(target)) { res.writeHead(404); return res.end('Not found'); }
  const file = path.join(ROOT,target.replace(/^\//,''));
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404);return res.end('Not found');}
    const ext=path.extname(file); const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png'};
    res.writeHead(200,{'Content-Type':types[ext]||'application/octet-stream','Cache-Control':ext==='.html'||ext==='.js'?'no-cache':'public, max-age=86400'});res.end(data);
  });
});
const io = new Server(server,{maxHttpBufferSize:1e5, pingInterval:15000,pingTimeout:10000});
const rooms = new Map();
const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function makeCode(){let c;do{c='';for(let i=0;i<5;i++)c+=chars[Math.floor(Math.random()*chars.length)];}while(rooms.has(c));return c;}
function makePlayer(id,slot){return {id,slot,x:slot===0?-70:70,y:0,vx:0,vy:0,angle:slot===0?0:Math.PI,hp:100,maxHp:100,alive:true,respawn:0,fireCd:0,dashCd:0,invuln:0,score:0,input:{mx:0,my:0,aim:0,fire:false,dash:false}};}
function createRoom(code,host){return {code,host,players:new Map(),started:false,entities:[],bullets:[],score:0,wave:1,spawn:0,elapsed:0,lastSnapshot:0,seed:Math.random()*10000};}
function roomSnapshot(r){return {code:r.code,started:r.started,score:r.score,wave:r.wave,players:[...r.players.values()].map(p=>({id:p.id,slot:p.slot,x:p.x,y:p.y,angle:p.angle,hp:p.hp,maxHp:p.maxHp,alive:p.alive,respawn:p.respawn})),enemies:r.entities.map(e=>({id:e.id,x:e.x,y:e.y,r:e.r,hp:e.hp,maxHp:e.maxHp,type:e.type,angle:e.angle})),bullets:r.bullets.map(b=>({x:b.x,y:b.y,vx:b.vx,vy:b.vy,life:b.life,owner:b.owner})),serverTime:Date.now()};}
function spawnEnemy(r){if(r.entities.length>=34)return;const a=Math.random()*Math.PI*2,d=520+Math.random()*220;const target=[...r.players.values()].find(p=>p.alive)||{x:0,y:0};const heavy=Math.random()<Math.min(.28,.08+r.wave*.012);const hp=heavy?95+r.wave*8:34+r.wave*3; r.entities.push({id:Math.random().toString(36).slice(2),x:target.x+Math.cos(a)*d,y:target.y+Math.sin(a)*d,r:heavy?19:12,hp,maxHp:hp,speed:heavy?58:86+Math.min(34,r.wave*1.2),type:heavy?'tank':'chaser',angle:0,hitCd:0});}
function tickRoom(r,dt){if(!r.started)return;r.elapsed+=dt;r.spawn-=dt;if(r.spawn<=0){spawnEnemy(r);r.spawn=Math.max(.42,1.15-r.wave*.035);if(r.elapsed>35)r.wave=Math.floor(r.elapsed/35)+1;}
  const players=[...r.players.values()];
  for(const p of players){const i=p.input;if(p.alive){p.invuln=Math.max(0,p.invuln-dt);p.fireCd=Math.max(0,p.fireCd-dt);p.dashCd=Math.max(0,p.dashCd-dt);
    let mx=i.mx||0,my=i.my||0;const len=Math.hypot(mx,my);if(len>1){mx/=len;my/=len;}
    if(i.dash&&p.dashCd<=0){const mag=Math.hypot(mx,my)||1;if(!mx&&!my){mx=Math.cos(p.angle);my=Math.sin(p.angle);}else{mx/=mag;my/=mag;}p.vx=mx*650;p.vy=my*650;p.dashCd=1.2;p.invuln=.22;}
    else {p.vx=mx*245;p.vy=my*245;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle=Number.isFinite(i.aim)?i.aim:p.angle;
    if(i.fire&&p.fireCd<=0&&r.bullets.length<120){const a=p.angle;r.bullets.push({x:p.x+Math.cos(a)*18,y:p.y+Math.sin(a)*18,vx:Math.cos(a)*760,vy:Math.sin(a)*760,life:1.1,owner:p.id,damage:28});p.fireCd=.13;}
  }else{p.respawn-=dt;if(p.respawn<=0){p.alive=true;p.hp=65;p.x=(p.slot===0?-70:70);p.y=0;p.invuln=1.5;}}
  }
  for(let i=r.entities.length-1;i>=0;i--){const e=r.entities[i];let target=null,distBest=Infinity;for(const p of players){if(!p.alive)continue;const d=Math.hypot(p.x-e.x,p.y-e.y);if(d<distBest){distBest=d;target=p;}}if(!target)continue;const dx=target.x-e.x,dy=target.y-e.y,d=Math.hypot(dx,dy)||1;e.angle=Math.atan2(dy,dx);e.x+=dx/d*e.speed*dt;e.y+=dy/d*e.speed*dt;e.hitCd=Math.max(0,e.hitCd-dt);if(d<e.r+14&&e.hitCd<=0&&target.invuln<=0){target.hp-=e.type==='tank'?22:13;e.hitCd=.7;if(target.hp<=0){target.hp=0;target.alive=false;target.respawn=2.2;}}
  }
  for(let i=r.bullets.length-1;i>=0;i--){const b=r.bullets[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0){r.bullets.splice(i,1);continue;}for(let j=r.entities.length-1;j>=0;j--){const e=r.entities[j];if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+4){e.hp-=b.damage;r.bullets.splice(i,1);if(e.hp<=0){r.entities.splice(j,1);r.score+=e.type==='tank'?35:15;}break;}}}
}
function emitRoom(r){io.to(r.code).emit('snapshot',roomSnapshot(r));}
io.on('connection',socket=>{
  socket.on('createRoom',(data,ack)=>{if(typeof data==='function')ack=data;if(typeof ack!=='function')ack=undefined;if(socket.data.room){ack?.({ok:false,error:'Já estás numa sala.'});return;}if(rooms.size>=10){ack?.({ok:false,error:'O servidor atingiu o limite de salas. Tenta novamente mais tarde.'});return;}const code=makeCode(),r=createRoom(code,socket.id);r.players.set(socket.id,makePlayer(socket.id,0));rooms.set(code,r);socket.join(code);socket.data.room=code;socket.data.host=true;ack?.({ok:true,code,slot:0});emitRoom(r);});
  socket.on('joinRoom',(raw,ack)=>{if(typeof raw==='function')ack=raw;if(typeof ack!=='function')ack=undefined;if(socket.data.room){ack?.({ok:false,error:'Já estás ligado a uma sala.'});return;}const code=String(raw||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5),r=rooms.get(code);if(!r){ack?.({ok:false,error:'Sala não encontrada. Confirma o código e o IP do anfitrião.'});return;}if(r.players.size>=2){ack?.({ok:false,error:'Esta sala já tem 2 pilotos.'});return;}if(r.started){ack?.({ok:false,error:'A missão já começou.'});return;}r.players.set(socket.id,makePlayer(socket.id,1));socket.join(code);socket.data.room=code;socket.data.host=false;ack?.({ok:true,code,slot:1});emitRoom(r);io.to(code).emit('notice','Segundo piloto ligado. O anfitrião já pode iniciar a missão.');});
  socket.on('startGame',(data,ack)=>{if(typeof data==='function')ack=data;if(typeof ack!=='function')ack=undefined;const r=rooms.get(socket.data.room);if(!r||socket.data.host!==true){ack?.({ok:false,error:'Só o anfitrião pode iniciar.'});return;}if(r.players.size!==2){ack?.({ok:false,error:'É preciso ter 2 pilotos na sala.'});return;}r.started=true;r.spawn=.25;ack?.({ok:true});io.to(r.code).emit('gameStarted');emitRoom(r);});
  socket.on('input',data=>{const r=rooms.get(socket.data.room);const p=r&&r.players.get(socket.id);if(!p||!r.started||!data||typeof data!=='object')return;p.input={mx:Math.max(-1,Math.min(1,Number(data.mx)||0)),my:Math.max(-1,Math.min(1,Number(data.my)||0)),aim:Number.isFinite(data.aim)?data.aim:0,fire:!!data.fire,dash:!!data.dash};});
  socket.on('leaveRoom',()=>leave(socket));socket.on('disconnect',()=>leave(socket));
});
function leave(socket){const code=socket.data.room;if(!code)return;const r=rooms.get(code);if(r){r.players.delete(socket.id);socket.to(code).emit('notice','O outro piloto saiu da sala.');if(r.players.size===0)rooms.delete(code);else{r.started=false;r.entities=[];r.bullets=[];emitRoom(r);}}socket.data.room=null;socket.data.host=false;}
let snapshotClock=0;
setInterval(()=>{for(const r of rooms.values()){if(r.started)tickRoom(r,1/30);snapshotClock+=1/30;if(snapshotClock>=1/20){emitRoom(r);snapshotClock=0;}}},1000/30).unref();
server.listen(PORT,'0.0.0.0',()=>{console.log('\n  CORE BREACH // SERVIDOR LAN');console.log(`  Neste PC: http://localhost:${PORT}`);for(const [name,items] of Object.entries(os.networkInterfaces()))for(const n of items||[])if(n.family==='IPv4'&&!n.internal)console.log(`  Rede local (${name}): http://${n.address}:${PORT}`);console.log('\n  Mantém esta janela aberta enquanto jogam.\n');});
