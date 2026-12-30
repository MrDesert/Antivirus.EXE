'use strict';
let vIntroRun=false,pendingIntros=[];
function maybeIntro(type){
 if(VIRS[type]&&!SV.seen[type]&&!pendingIntros.includes(type))pendingIntros.push(type);
}
function showNextIntro(){
 if(!G||G.over||gameBlocked()||!pendingIntros.length)return;
 const type=pendingIntros.shift();
 if(SV.seen[type])return;
 SV.seen[type]=1;persist();G.mouse.down=false;
 $('vIntroName').textContent='НОВЫЙ ВРАГ: '+VIRS[type].n;
 $('vIntroText').textContent=VIRS[type].d;
 $('vIntro').classList.add('open');
 vIntroAnim(type);
 beep(300,0.3,'triangle',0.05);
}
function vIntroAnim(type){
 vIntroRun=true;
 const c=$('vIntroCvs'),x=c.getContext('2d');
 const e={type,r:type==='boss'?24:14,wob:0,hp:1,maxHp:1,cloak:type==='rootkit',
  phase:0,slowT:0,face:1,x:0,y:0};
 function frame(){
  if(!vIntroRun)return;
  e.wob+=0.06;
  x.fillStyle='#060a0e';x.fillRect(0,0,c.width,c.height);
  x.save();x.translate(c.width/2,c.height/2+20);x.scale(2.6,2.6);
  drawEnemyBody(e,x);
  x.restore();
  requestAnimationFrame(frame);
 }
 frame();
}
$('btnVIntro').onclick=()=>{
 vIntroRun=false;$('vIntro').classList.remove('open');
 beep(520,0.08,'triangle',0.04);
};

/* ===== ОБЩЕЕ ДЛЯ ВРАГОВ: цели, валюта, спецповедение ===== */
/* единый спавн: без координат — случайная точка за краем (полигон); hp — готовый запас (для детёнышей) */
function spawnEnemy(type,x,y,hpMul,leader,hp){
 const T=VIRS[type],surv=G.mode==='surv';
 if(x===undefined){
  const side=(Math.random()*4)|0;
  if(side===0){x=rnd(0,W);y=-14}else if(side===1){x=rnd(0,W);y=H+14}
  else if(side===2){x=-14;y=rnd(0,H)}else{x=W+14;y=rnd(0,H)}
 }
 const mh=hp||Math.round(surv?(7+Math.max(1,G.wave-1)*2.2)*T.hp*(hpMul||1)
  :(8+G.tier*6)*(1+Math.max(0,G.waveNum-1)*0.25)*T.hp*(hpMul||1));
 const en={type,x,y,r:T.r,hp:mh,maxHp:mh,
  spd:Math.min(surv?95:85,surv?30+Math.max(1,G.wave-1)*1.1:28+G.tier*2.5)*(T.spdK||1)*rnd(0.9,1.1),
  dmg:surv?T.dmg+Math.ceil(Math.max(1,G.wave-1)*0.6):T.dmg+G.tier*2,
  frags:T.frags,bits:T.bits,slowT:0,atkT:0,wob:rnd(0,6.28),tgt:null,
  introPending:true,cloak:type==='rootkit',phase:0,phaseT:4,mineT:1,face:1};
 if(leader)en.leader=leader;
 en.born=G.t;
 if(type==='boss'){en.boss=surv?Math.floor((G.wave-1)/7)%6:(Math.max(3,G.tier)-3)%6;beep(85,.6,'sawtooth')}
 G.enemies.push(en);
 return en;
}
/* обёртка для полигона: координаты не заданы — спавн за краем */
const spawnEdge=(type,hpMul,leader)=>spawnEnemy(type,undefined,undefined,hpMul,leader);
/* цель привязки: сервер в заказе (cx/cy/hitR) или ядро на полигоне (x/y/r) */
const tX=t=>t.cx!==undefined?(t.cx+0.5)*CELL:t.x;
const tY=t=>t.cy!==undefined?(t.cy+0.5)*CELL:t.y;
const tHitR=t=>t.hitR!==undefined?t.hitR*0.8:t.r;
const eTarget=e=>e.attach||(e.attachCore?G.core:null);
function tDamage(t,dmg){
 /* брандмауэр-щит: слои прогрызаются первыми, цель не получает ничего, пока щит жив */
 if(t.fwN>0&&t.fwHp>0){
  t.fwHp-=dmg;
  if(t.fwHp<=0){t.fwHp=0;t.fwN=0;toast('Брандмауэр пробит!');beep(120,0.25,'sawtooth',0.05)}
  return;
 }
 if(t.cx!==undefined)G.damaged=true;t.hp-=dmg;
 if(t.hitT!==undefined)t.hitT=0.5;
 if(t.hp<=0){if(t.cx!==undefined)killServer(t);else if(t.kind)killBuilding(t)}; /* сервер умирает с эффектом, ядро — через откат */
}
/* украсть единицу валюты: фрагмент {} на полигоне, бит ◆ в заказе */
function curTake(e,label){
 if(G.mode==='surv'){
  if(SV.frags>0){SV.frags--;addText(e.x,e.y,label,C.rd);beep(120,0.08,'sawtooth',0.03)}
 }else if(G.bits>0){
  G.bits--;addText(e.x,e.y,label,C.rd);beep(120,0.08,'sawtooth',0.03)
 }
}
/* мутант: смена фазы каждые 4с */
function polyPhase(e,dt){
 if(e.type!=='poly')return;
 e.phaseT-=dt;
 if(e.phaseT<=0){e.phaseT=4;e.phase=((e.phase||0)+1)%3;addText(e.x,e.y,'мутация',C.pu)}
}
/* руткит демаскируется: снимаем плащ и пишем надпись */
function demask(e){if(e.cloak){e.cloak=false;e.visibleUntil=G.t+5;addText(e.x,e.y,'демаскирован!',C.pu)}}
/* шпион и шифровальщик прицепились: кружат вокруг цели и вредят */
function attachedStep(e,dt,sp){
 const t=eTarget(e);
 if(!t)return false;
 if(t.hp<=0){e.attach=null;e.attachCore=false;return true}
 const tx=tX(t),ty=tY(t);
 const oa=Math.atan2(e.y-ty,e.x-tx)+dt*1.6;
 const R=tHitR(t)+e.r+8;
 const px=tx+Math.cos(oa)*R,py=ty+Math.sin(oa)*R;
 const dd=hyp(px-e.x,py-e.y)||1,step=Math.min(dd,sp*dt);
 e.x+=(px-e.x)/dd*step;e.y+=(py-e.y)/dd*step;
 if(e.type==='spy'){
  e.stealT=(e.stealT||2)-dt;
  if(e.stealT<=0){e.stealT=2;e.stolen=(e.stolen||0)+1;
   curTake(e,G.mode==='surv'?'−1 {}':'−◆1');
   if(e.stolen>=6){ /* наелся — бьёт цель и сдувается */
    tDamage(t,e.dmg*(t.locked?1.5:1));
    spawnParts(e.x,e.y,C.cy,8);
    e.hp=-1;return true;
   }
  }
 }
 if(e.type==='ransom'){
  e.lockT=(e.lockT||12)-dt;
  if(e.lockT<=0){ /* замок сорвался сам: удар по цели и сдувается */
   tDamage(t,e.dmg*(G.mode==='surv'?3:1));
   spawnParts(e.x,e.y,C.am,G.mode==='surv'?10:8);
   e.hp=-1;return true;
  }
 }
 return true;
}
/* майнер: встаёт возле цели и качает броню, высасывая валюту */
function minerStep(e,dt){
 if(e.type!=='miner')return false; /* копает только майнер */
 const surv=G.mode==='surv';
 let t=surv?G.core:null;
 if(!surv){
  let nd=110;
  for(const s of G.servers){if(s.hp<=0)continue;
   const d=hyp(tX(s)-e.x,tY(s)-e.y);
   if(d<nd){nd=d;t=s}}
 }
 if(t&&hyp(tX(t)-e.x,tY(t)-e.y)<(surv?G.core.r+90:110)){
  e.mineT=(e.mineT||1)-dt;
  if(e.mineT<=0){e.mineT=1;
   e.mined=(e.mined||0)+1;
   if(e.mined>15){e.hp=-1;addText(e.x,e.y,'Ушёл',C.am);return true}
   curTake(e,surv?'−1 {}':'−◆1');
   e.maxHp+=surv?4:2;e.hp+=surv?4:2;
   spawnParts(e.x,e.y,'#9dff5c',3);
   beep(70,0.1,'sawtooth',0.02);
  }
  return true;
 }
 return false;
}
/* ботнет: держится цепочкой за вожака */
function botnetChain(e,dt,sp){
 if(e.type!=='botnet'||!e.leader)return false;
 if(e.leader.hp<=0){e.leader=null;return false}
 const d=dst(e,e.leader)||1;
 if(d>16){const step=Math.min(d-16,sp*dt),mvx=(e.leader.x-e.x)/d*step;e.x+=mvx;e.y+=(e.leader.y-e.y)/d*step;
  if(Math.abs(mvx)>0.05)e.face=mvx>0?1:-1}
 return true;
}
/* ботнет: трое и больше вокруг цели ломают её в 2.5 раза быстрее (t — сервер или брандмауэр/башня) */
function botnetDmg(e,t){
 if(e.type!=='botnet')return e.dmg*(e.buff?1.25:1);
 let n=0;
 const tx=t.x!==undefined?t.x:(t.cx+0.5)*CELL,ty=t.y!==undefined?t.y:(t.cy+0.5)*CELL;
 for(const o of G.enemies)if(o.type==='botnet'&&o.hp>0&&hyp(o.x-tx,o.y-ty)<60)n++;
 if(n>=3){addText(tx,ty,'ботнет ломает!',C.rd);return e.dmg*2.5}
 return e.dmg;
}
/* контакт с целью: спецтипы и обычный урон. true — враг сработал и ход потрачен */
function contactHit(e,t){
 if(e.type==='miner')return false; /* майнер не камикадзе — копает */
 const surv=G.mode==='surv';
 if(e.type==='spy'){if(surv)e.attachCore=true;else e.attach=t;e.stealT=2;addText(e.x,e.y,'взлом!',C.cy);return true}
 if(e.type==='ransom'){if(surv)e.attachCore=true;else e.attach=t;addText(e.x,e.y,surv?'ЯДРО ЗАШИФРОВАНО!':'ЗАШИФРОВАН!',C.am);return true}
 if(e.type==='phish'){ /* двойной урон */
  tDamage(t,e.dmg*2*(t.locked?1.5:1));e.hp=-1;G.shake=8;
  spawnParts(tX(t),tY(t),'#ff8a5c',10);beep(90,0.2,'sawtooth',0.06);
  return true;
 }
 demask(e); /* руткит демаскируется в момент атаки */
 tDamage(t,botnetDmg(e,t)*(t.locked?1.5:1)); /* замок открывает двери вирусам (в заказах) */
 e.hp=-1;G.shake=8;
 spawnParts(tX(t),tY(t),C.rd,surv?10:8);
 beep(90,0.2,'sawtooth',0.06);
 return true;
}
/* замок шифровальщика держится, пока он жив */
function lockPass(){
 if(G.mode==='surv')G.core.locked=false;
 else for(const s of G.servers)s.locked=false;
 for(const e of G.enemies){
  if(e.type!=='ransom'||e.hp<=0)continue;
  const t=eTarget(e);
  if(t&&t.hp>0)t.locked=true;
 }
}
/* знакомство с новым врагом — после смерти первого представителя */
function introPass(){
 for(const e of G.enemies)if(e.hp<=0&&e.introPending){e.introPending=false;maybeIntro(e.type)}
}
/* общий каркас движения врага: замедление, мутация, присоска, майнер — затем режимная логика */
function enemyStep(e,dt,logic){
 if(e.hp<=0)return;
 if(e.slowT>0)e.slowT-=dt;
 const sp=e.spd*(active(3)?.4:1)*(e.buff?1.18:1)*(e.slowT>0?0.5:1);
 e.wob+=dt*3;
 polyPhase(e,dt);
 if(attachedStep(e,dt,sp))return;
 if(minerStep(e,dt))return;
 logic(e,dt,sp);
}
/* разветвитель: на половине HP распадается на двух детёнышей */
function splitPass(){
 const splits=[];
 for(const e of G.enemies)
  if(e.type==='splitter'&&!e.split&&e.hp>0&&e.hp<=e.maxHp*0.5){e.split=true;killEnemy(e);splits.push(e)}
 for(const p of splits){
  for(let i=0;i<2;i++)
   spawnEnemy('mini',p.x+rnd(-10,10),p.y+rnd(-10,10),1,null,Math.max(1,Math.round(p.maxHp*0.2)));
  addText(p.x,p.y,'разделился!',C.gr);
  spawnParts(p.x,p.y,C.gr,12);
  beep(160,0.2,'square',0.04);
 }
}

function survEnemyStep(e,dt){
 enemyStep(e,dt,(e,dt,sp)=>{
  if(dst(e,G.core)<G.core.r+e.r&&contactHit(e,G.core))return;
  if(botnetChain(e,dt,sp))return;
  const dx=G.core.x-e.x,dy=G.core.y-e.y,d=hyp(dx,dy)||1;
  const step=Math.min(d,sp*dt),mvx=dx/d*step;
  e.x+=mvx;e.y+=dy/d*step;
  if(Math.abs(mvx)>0.05)e.face=mvx>0?1:-1;
 });
}
function attackBuilding(e,b,dt,sp){
 demask(e); /* руткит демаскируется при атаке */
 const d=dst(e,b)||1;
 if(d>28){const step=Math.min(d-28,sp*dt),mvx=(b.x-e.x)/d*step;e.x+=mvx;e.y+=(b.y-e.y)/d*step;
  if(Math.abs(mvx)>0.05)e.face=mvx>0?1:-1}
 else{
  e.atkT+=dt;
  if(e.atkT>0.6){e.atkT=0;
   tDamage(b,botnetDmg(e,b));
   spawnParts(b.x,b.y,C.rd,4);}
 }
}

function orderEnemyStep(e,dt){
 enemyStep(e,dt,(e,dt,sp)=>{
 /* контакт с живым сервером */
 for(const s of G.servers){
  if(s.hp<=0)continue;
  if(hyp(tX(s)-e.x,tY(s)-e.y)<tHitR(s)+e.r&&contactHit(e,s))return;
 }
 /* ботнет: держится цепочкой за вожаком */
 if(botnetChain(e,dt,sp))return;
 if(e.type==='trojan'){
  if(!e.tgt||e.tgt.hp<=0||!G.buildings.includes(e.tgt)){
   let best=null,bd=120;
   for(const b of G.buildings){const d=dst(e,b);if(d<bd){bd=d;best=b}}
   e.tgt=best;
  }
  if(e.tgt){attackBuilding(e,e.tgt,dt,sp);return}
 }
 const cx=clamp((e.x/CELL)|0,0,GW-1),cy=clamp((e.y/CELL)|0,0,GH-1);
 const cur=G.flow[cy*GW+cx];
  if(cur<=0){
  let best=null,bd=1e9;
  if(cur<0)for(const b of G.buildings){const d=dst(e,b);if(d<bd){bd=d;best=b}}
  if(best)attackBuilding(e,best,dt,sp);
  else{
   let ns=null,nb2=1e9;
   for(const s of G.servers){if(s.hp<=0)continue;
    const d=hyp((s.cx+0.5)*CELL-e.x,(s.cy+0.5)*CELL-e.y);if(d<nb2){nb2=d;ns=s}}
   if(ns){
    const sx=(ns.cx+0.5)*CELL,sy=(ns.cy+0.5)*CELL;
    const d=hyp(sx-e.x,sy-e.y)||1;
    e.x+=(sx-e.x)/d*sp*dt;e.y+=(sy-e.y)/d*sp*dt;
   }
  }
  return;
 }
 let bx=cx,by=cy,bd=cur;
 const nb=[[1,0],[-1,0],[0,1],[0,-1]];
 for(const p of nb){
  const nx=cx+p[0],ny=cy+p[1];
  if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
  const dd=G.flow[ny*GW+nx];
  if(dd>=0&&dd<bd){bd=dd;bx=nx;by=ny}
 }
 const tx=(bx+0.5)*CELL,ty=(by+0.5)*CELL;
 const d=hyp(tx-e.x,ty-e.y),step=sp*dt;
 let mvx=0;
 if(d<=step){e.x=tx;e.y=ty}
 else{const a=Math.atan2(ty-e.y,tx-e.x);mvx=Math.cos(a)*step;e.x+=mvx;e.y+=Math.sin(a)*step}
  if(Math.abs(mvx)>0.05)e.face=mvx>0?1:-1; /* конь разворачивается по ходу */
 });
}

