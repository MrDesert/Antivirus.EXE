'use strict';
/* ===== ОТРИСОВКА ===== */
const STARS=Array.from({length:70},()=>({x:rnd(0,W),y:rnd(0,H),s:rnd(0.4,1.4),tw:rnd(0,6.28)}));
function drawBG(){
 ctx.fillStyle='#080d1b';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.strokeStyle='#15334b';ctx.lineWidth=1;ctx.beginPath();for(let x=20;x<W;x+=100){ctx.moveTo(x,0);ctx.lineTo(x,65);ctx.lineTo(x+25,90);ctx.lineTo(x+25,150);ctx.moveTo(x,H);ctx.lineTo(x,H-55);ctx.lineTo(x+25,H-80);ctx.lineTo(x+25,H-125)}ctx.stroke();ctx.fillStyle='#22505c';for(let x=45;x<W;x+=100){ctx.fillRect(x-2,148,5,5);ctx.fillRect(x-2,H-127,5,5)}ctx.restore();
 for(const s of STARS){
  ctx.globalAlpha=0.10+0.08*Math.sin(G&&G.t?s.tw+G.t*1.5:s.tw);
  ctx.fillStyle=C.gr;
  ctx.fillRect(s.x,s.y,s.s,s.s);
 }
 ctx.globalAlpha=1;
}
function glowCircle(x,y,r,col,lw,blur){
 ctx.save();
 ctx.shadowColor=col;ctx.shadowBlur=blur||12;
 ctx.strokeStyle=col;ctx.lineWidth=lw||2;
 ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.stroke();
 ctx.restore();
}
/* залить кружок / обвести кольцо; X — контекст (по умолчанию основной канвас) */
const dot=(x,y,r,col,X)=>{X=X||ctx;X.fillStyle=col;X.beginPath();X.arc(x,y,r,0,6.283);X.fill()};
const ring=(x,y,r,col,X,w)=>{X=X||ctx;X.strokeStyle=col;X.lineWidth=w||2;X.beginPath();X.arc(x,y,r,0,6.283);X.stroke()};
/* залитый круг со свечением: alpha — прозрачность заливки, fill — цвет заливки, если он отличается от цвета свечения */
function glow(x,y,r,col,alpha,fill){
 ctx.save();
 ctx.shadowColor=col;ctx.shadowBlur=12;
 if(alpha!==undefined)ctx.globalAlpha=alpha;
 ctx.fillStyle=fill||col;
 ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();
 ctx.restore();
}
/* то же для прямоугольника */
function glowRect(x,y,w,h,col,alpha,blur){
 ctx.save();
 ctx.shadowColor=col;ctx.shadowBlur=blur||10;
 ctx.globalAlpha=alpha;
 ctx.fillStyle=col;
 ctx.fillRect(x,y,w,h);
 ctx.restore();
}
/* «дыхание» размеров: плавный пульс ±5% */
const pulse=()=>1+Math.sin(G.t*4)*0.05;
/* полоска HP: тёмная подложка + цветной остаток, f — доля от максимума */
function hpBar(x,y,w,h,f,col){
 if(f>=1)return;
 ctx.fillStyle='#401018';ctx.fillRect(x,y,w,h);
 ctx.fillStyle=col;ctx.fillRect(x,y,w*clamp(f,0,1),h);
}
/* Лицо: mood 'joy'|'happy'|'ok'|'sad'|'hurt'; цвет черт = цвет сущности */
function drawFace(x,y,mood,lx,ly,pulse,col,sc){
 sc=sc||1;col=col||C.cy;
 ctx.save();
 ctx.translate(x,y);ctx.scale(sc,sc);
 ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2/sc;
 const blink=(mood!=='joy'&&mood!=='hurt'&&Math.sin(pulse*0.9)>0.985)?0.2:1;
 const px=clamp(lx,-2.5,2.5),py=clamp(ly,-1.5,1.5);
 function brow(bx,tilt,dy){dy=dy||0;
  ctx.beginPath();
  ctx.moveTo(bx-5,-13+(dy+tilt));
  ctx.lineTo(bx+5,-13+(dy-tilt));
  ctx.stroke();
 }
 if(mood==='hurt'){
  for(const ex of[-6,6]){
   ctx.beginPath();
   ctx.moveTo(ex-3,-7);ctx.lineTo(ex+3,-1);
   ctx.moveTo(ex+3,-7);ctx.lineTo(ex-3,-1);
   ctx.stroke();
  }
  brow(-6,-3);brow(6,3);
  ctx.beginPath();ctx.arc(0,5,2.5,0,6.283);ctx.stroke();
  ctx.restore();return;
 }
 if(mood==='joy'){
  for(const ex of[-6,6]){ctx.beginPath();ctx.arc(ex,-2,4,Math.PI*1.15,Math.PI*1.85);ctx.stroke()}
  brow(-6,0,-3);brow(6,0,-3);
  ctx.beginPath();ctx.arc(0,2,6,Math.PI*0.1,Math.PI*0.9);ctx.stroke();
  ctx.restore();return;
 }
 const eh=7*blink;
 ctx.fillStyle='#06202b';
 ctx.fillRect(-9,-eh/2-4,7,eh);
 ctx.fillRect(2,-eh/2-4,7,eh);
 ctx.fillStyle=col;
 ctx.fillRect(-9+1.5+px,-eh/2-4+1.5+py,4,Math.max(2,eh-3));
 ctx.fillRect(2+1.5+px,-eh/2-4+1.5+py,4,Math.max(2,eh-3));
 if(mood==='happy'){
  brow(-6,1);brow(6,-1);
  ctx.beginPath();ctx.arc(0,-1,7,Math.PI*0.15,Math.PI*0.85);ctx.stroke();
 }else if(mood==='sad'){
  brow(-6,3.5);brow(6,-3.5);
  ctx.beginPath();ctx.arc(0,10,7,Math.PI*1.15,Math.PI*1.85);ctx.stroke();
 }else{
  brow(-6,0.5);brow(6,-0.5);
  ctx.beginPath();ctx.moveTo(-5,3);ctx.lineTo(5,3);ctx.stroke();
 }
 ctx.restore();
}
/* глаза смотрят на ближайшего врага, если он есть — иначе блуждают */
function eyeLook(o,x,y){
 const tgt=nearestEnemy(x,y,1e5);
 let px=0,py=0;
 if(tgt){const d=hyp(tgt.x-x,tgt.y-y)||1;px=(tgt.x-x)/d*3;py=(tgt.y-y)/d*3}
 else{px=Math.sin(G.t*1.2)*3;py=Math.cos(G.t*0.8)*1.5}
 o.lookX+=(px-o.lookX)*0.12;o.lookY+=(py-o.lookY)*0.12;
}
function draw(){
 drawBG();
 if(!G)return;
 ctx.save();
 if(G.shake>0.3){ctx.translate(rnd(-G.shake,G.shake),rnd(-G.shake,G.shake));G.shake*=0.88}else G.shake=0;
 if(G.mode==='order'){
  drawGrid();drawServers();drawBuildings();drawGhost();
 }else{
  drawCore();
 }
 drawDrones();
 drawEnemies();
 drawBullets();
 drawParts();
 drawTexts();
 if(G.mode==='surv'){drawCursor();drawStaff()}
 drawBanner();
 ctx.restore();
}
function drawGrid(){
 ctx.strokeStyle=rgba(C.gr,0.06);ctx.lineWidth=1;
 ctx.beginPath();
 for(let x=0;x<=GW;x++){ctx.moveTo(x*CELL,0);ctx.lineTo(x*CELL,H)}
 for(let y=0;y<=GH;y++){ctx.moveTo(0,y*CELL);ctx.lineTo(W,y*CELL)}
 ctx.stroke();
 /* точки входа не рисуем — где враги появятся, тайна */
 if(G.phase==='build'&&!G.over&&G.bannerT<=0){
  /* макс длительность стройки: 14с до первой волны, 10с между волнами */
  const maxT=G.waveNum===0?14:10;
  const f=clamp(G.phaseT/maxT,0,1); /* 1 — только начали, 0 — время вышло */
  const hue=120*f; /* 120 = зелёный, 0 = красный */
  const size=16+(1-f)*10; /* шрифт растёт плавно, без округления */
  ctx.font='bold '+size.toFixed(2)+'px monospace';ctx.textAlign='center';
  ctx.fillStyle='hsl('+hue.toFixed(1)+',90%,60%)';
  if(G.fuse)ctx.globalAlpha=0.8+0.2*Math.sin(G.t*40); /* фитиль: текст дрожит */
  ctx.fillText('СТРОЙКА · '+Math.ceil(G.phaseT)+'с',W/2,H/2-160);
  ctx.globalAlpha=1;
 }
 if(G.blastT>0){ /* ударная волна от взорвавшегося таймера */
  const p=1-G.blastT/0.6; /* 0 → 1 за время взрыва */
  ctx.save();
  ctx.globalAlpha=(1-p)*0.9;
  ctx.strokeStyle=C.wh;ctx.lineWidth=6*(1-p)+2;
  ctx.beginPath();ctx.arc(G.blastX,G.blastY,20+p*280,0,6.283);ctx.stroke();
  ctx.strokeStyle=C.am;ctx.lineWidth=3*(1-p)+1;
  ctx.beginPath();ctx.arc(G.blastX,G.blastY,10+p*200,0,6.283);ctx.stroke();
  ctx.strokeStyle=C.rd;ctx.lineWidth=2*(1-p)+1;
  ctx.beginPath();ctx.arc(G.blastX,G.blastY,5+p*130,0,6.283);ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha=(1-p)*0.22; /* белая вспышка на весь экран */
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
  ctx.restore();
 }
}

function drawServers(){
 for(const s of G.servers){
  if(s.hp<=0)continue;
  const x=(s.cx+0.5)*CELL,y=(s.cy+0.5)*CELL,sc=s.sc;
  const pul=pulse();
  glowRect(x-26*sc*pul,y-44*sc*pul,52*sc*pul,88*sc*pul,C.cy,0.1,18);
  if(s.hitT>0){
   ctx.save();ctx.globalAlpha=clamp(s.hitT*1.6,0,0.5);
   ctx.fillStyle=C.rd;ctx.fillRect(x-26*sc,y-44*sc,52*sc,88*sc);ctx.restore();
  }
  ctx.strokeStyle=s.hitT>0?C.rd:C.cy;ctx.lineWidth=2;
  ctx.strokeRect(x-22*sc,y-38*sc,44*sc,76*sc);
  ctx.fillStyle='#0a2a3a';
  ctx.fillRect(x-18*sc,y-30*sc,36*sc,12*sc);
  ctx.fillRect(x-18*sc,y+18*sc,36*sc,12*sc);
  serverArt(ctx,x,y,sc,s.hitT>0?C.rd:C.cy);
  eyeLook(s,x,y);
  const hpF=s.hp/s.maxHp;
  const mood=s.hitT>0?'hurt':G.joyT>0?'joy':hpF>0.66?'happy':hpF>0.33?'ok':'sad';
  drawFace(x,y,mood,s.lookX,s.lookY,G.t,C.cy,1.35*sc);
  hpBar(x-24*sc,y-46*sc,48*sc,5,hpF,s.hitT>0?C.rd:C.cy);
    drawShield(x,y,30*sc,s);
  if(s.locked){ /* замок шифровальщика над сервером */
   ctx.save();
   ctx.strokeStyle=C.am;ctx.fillStyle='rgba(255,194,79,0.2)';ctx.lineWidth=2;
   ctx.fillRect(x-8*sc,y-62*sc,16*sc,12*sc);
   ctx.strokeRect(x-8*sc,y-62*sc,16*sc,12*sc);
   ctx.beginPath();ctx.arc(x,y-62*sc,5*sc,Math.PI,0);ctx.stroke();
   ctx.restore();
  }
  if(G.phase==='build'&&!G.over&&G.bannerT<=0){
   ctx.save();
   ctx.globalAlpha=0.45+0.35*Math.sin(G.t*4);
   dot(x,y,16,C.gr);
   ctx.globalAlpha=1;
   ctx.beginPath();
   ctx.moveTo(x-4,y+7);ctx.lineTo(x+9,y);ctx.lineTo(x-4,y-7);
   ctx.closePath();ctx.fill();
   ctx.restore();
  }
 }
}

function drawBuildings(){
 for(const b of G.buildings){
  const T=TOWERS[b.kind];
  if(b.kind==='fw'){
   glow(b.x,b.y,22,T.col,0.18);
   glowCircle(b.x,b.y,22,T.col,2,8);
   ring(b.x,b.y,15,rgba(T.col,0.5));
   if(SV.rd.fwBurn>0)ring(b.x,b.y,FW_BURN_RANGE,rgba(T.col,0.25));
  }else{
   glow(b.x,b.y,16,T.col,0.95,'#122432');
   ring(b.x,b.y,16,T.col);
   ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.ang||0);
   ctx.fillStyle=T.col;ctx.fillRect(4,-2.5,18,5);
   ctx.restore();
  }
  ctx.save();ctx.translate(b.x,b.y);turretArt(ctx,b.kind,b.ang||0);ctx.restore();
  if(b.off>G.t){ctx.fillStyle=C.am;ctx.font="bold 10px monospace";ctx.textAlign="center";ctx.fillText("БЛОК "+Math.ceil(b.off-G.t),b.x,b.y+30)}
  hpBar(b.x-16,b.y-26,32,3,b.hp/b.maxHp,C.am);
drawShield(b.x,b.y,24,b);
 }
}
function drawGhost(){
 if(!G.sel||gameBlocked()||!UNLOCKED[G.sel]?.())return;
 const T=TOWERS[G.sel];
 const ok=canPlace(G.mouse.x,G.mouse.y)&&G.bits>=towerCost(G.sel);
 const R=G.sel==='fw'?22:16;
 ctx.globalAlpha=0.5;
 dot(G.mouse.x,G.mouse.y,R,ok?T.col:C.rd);
 ctx.globalAlpha=1;
 if(T.range){
  ctx.setLineDash([6,6]);
  ring(G.mouse.x,G.mouse.y,T.range(),ok?rgba(C.cy,0.35):rgba(C.rd,0.35));
  ctx.setLineDash([]);
 }
}
function drawCore(){
 const c=G.core,pul=pulse();
 const hpF=c.hp/c.maxHp;
 glow(c.x,c.y,c.r*2*pul,C.gr,0.08);
 if(c.hitT>0){
  ctx.save();
  ctx.globalAlpha=clamp(c.hitT*1.6,0,0.5);
  dot(c.x,c.y,c.r,C.rd);
  ctx.restore();
 }
 ring(c.x,c.y,c.r,c.hitT>0?C.rd:C.gr,null,3);
 ctx.save();ctx.translate(c.x,c.y);armor(ctx,c.r,C.gr);ctx.restore();
 dot(c.x,c.y,c.r*0.75,'#0a2416');
 if(SV.co.turret>0){
  const t=nearestEnemy(c.x,c.y,turretRange());
  const a=t?Math.atan2(t.y-c.y,t.x-c.x):G.t*0.7;
  ctx.strokeStyle=C.cy;ctx.lineWidth=4;
  ctx.beginPath();
  ctx.moveTo(c.x+Math.cos(a)*c.r*0.8,c.y+Math.sin(a)*c.r*0.8);
  ctx.lineTo(c.x+Math.cos(a)*(c.r+14),c.y+Math.sin(a)*(c.r+14));
  ctx.stroke();
 }
 const idle=!G.waveGo&&G.spawnQ.length===0&&G.enemies.length===0;
 if(idle){
  /* вместо лица — кнопка «плей» с подписью */
  const p=1+Math.sin(G.t*3)*0.06;
  G.playBtn={x:c.x,y:c.y,r:36};
  ctx.save();
  ctx.shadowColor=C.gr;ctx.shadowBlur=20;
  dot(c.x,c.y,34*p,rgba(C.gr,0.15));
  ring(c.x,c.y,34*p,C.gr,null,3);
  ctx.fillStyle=C.gr;
  ctx.beginPath();
  ctx.moveTo(c.x-9,c.y-15);ctx.lineTo(c.x+16,c.y);ctx.lineTo(c.x-9,c.y+15);
  ctx.closePath();ctx.fill();
  ctx.restore();
  ctx.globalAlpha=0.7+0.3*Math.sin(G.t*3);
  ctx.font='bold 16px monospace';ctx.textAlign='center';
  ctx.fillStyle=C.gr;
  ctx.fillText('СЛЕДУЮЩАЯ ВОЛНА '+G.wave,c.x,c.y-55);
  ctx.globalAlpha=1;
 }else{
  G.playBtn=null;
  eyeLook(c,c.x,c.y);
  const near=G.enemies.filter(e=>e.hp>0&&dst(e,c)<150).length;
  const mood=c.hitT>0?'hurt':G.joyT>0?'joy':near>=3?'sad':hpF>0.66?'happy':hpF>0.33?'ok':'sad';
  drawFace(c.x,c.y,mood,c.lookX,c.lookY,G.t,C.gr,1);
 }
 hpBar(c.x-20,c.y-c.r-12,40,4,hpF,C.gr);
  drawShield(c.x,c.y,c.r+10,c);
}
/* щит-кольцо брандмауэра вокруг цели: бледное кольцо = слои, яркая дуга = остаток HP */
function drawShield(x,y,r,t){
 if(!t.fwN||t.fwHp<=0)return;
 const f=clamp(t.fwHp/(t.fwN*wallHpV()),0,1);
 ctx.save();
 ctx.strokeStyle=C.gr;
 ctx.globalAlpha=0.3;ctx.lineWidth=2;
 ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.stroke();
 ctx.globalAlpha=0.9;ctx.lineWidth=4;
 ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+6.283*f);ctx.stroke();
 ctx.globalAlpha=1;
 ctx.font='bold 9px monospace';ctx.textAlign='center';
 ctx.fillStyle=C.gr;ctx.fillText('×'+t.fwN,x,y-r-5);
 ctx.restore();
}
/* Лицо вируса — у каждого типа свой характер, цвет черт тёмный на теле */
function vFace(e,X){
 X=X||ctx;
 const col='#0a2a1a';
 X.strokeStyle=col;X.fillStyle=col;X.lineWidth=1.6;
 const low=e.hp<e.maxHp*0.35;
 if(e.slowT>0){
  for(const ex of[-e.r*0.35,e.r*0.35]){
   X.beginPath();
   X.moveTo(ex-3,-3);X.lineTo(ex+3,3);
   X.moveTo(ex+3,-3);X.lineTo(ex-3,3);
   X.stroke();
  }
  X.beginPath();X.arc(0,e.r*0.35,2.5,0,6.283);X.stroke();
  return;
 }
 if(e.type==='bug'||e.type==='boss'){
  X.fillStyle=col;
  X.beginPath();X.arc(-e.r*0.35,-e.r*0.15,2.6,0,6.283);X.fill();
  X.beginPath();X.arc(e.r*0.35,-e.r*0.15,2.6,0,6.283);X.fill();
  X.lineWidth=1.8;
  if(e.type==='boss'){
   X.beginPath();
   X.moveTo(-e.r*0.6,-e.r*0.55);X.lineTo(-e.r*0.15,-e.r*0.35);
   X.moveTo(e.r*0.6,-e.r*0.55);X.lineTo(e.r*0.15,-e.r*0.35);
   X.stroke();
  }
  X.beginPath();
  if(low)X.arc(0,e.r*0.55,3.5,Math.PI*1.15,Math.PI*1.85);
  else X.arc(0,e.r*0.1,4,Math.PI*0.15,Math.PI*0.85);
  X.stroke();
 }else if(e.type==='worm'){
  X.fillStyle=col;
  X.beginPath();X.arc(-e.r*0.3,-e.r*0.2,3,0,6.283);X.fill();
  X.beginPath();X.arc(e.r*0.3,-e.r*0.2,3,0,6.283);X.fill();
  X.lineWidth=1.8;
  X.beginPath();
  if(low)X.arc(0,e.r*0.4,3,Math.PI*1.15,Math.PI*1.85);
  else X.arc(0,e.r*0.05,3.2,0,Math.PI);
  X.stroke();
 }else{
  const wide=(e.type==='test'&&e.r<=8)?1.4:1; /* в игре глаза тестового шире, в модалке — как было */
  X.fillStyle=col;
  X.beginPath();X.arc(-e.r*0.32*wide,-e.r*0.15,2.4,0,6.283);X.fill();
  X.beginPath();X.arc(e.r*0.32*wide,-e.r*0.15,2.4,0,6.283);X.fill();
  X.lineWidth=1.8;
  X.beginPath();
  if(low)X.arc(0,e.r*0.45,3,Math.PI*1.15,Math.PI*1.85);
  else X.arc(0,e.r*0.1,3.2,Math.PI*0.15,Math.PI*0.85);
  X.stroke();
 }
}

function drawEnemies(){
 for(const e of G.enemies){
  ctx.save();ctx.translate(e.x,e.y);
  if(e.buff)ring(0,0,e.r+4,C.am);
  drawEnemyBody(e);
  ctx.restore();
  if(e.hp<e.maxHp&&!(e.type==='rootkit'&&e.cloak))hpBar(e.x-12,e.y-e.r-7,24,3,e.hp/e.maxHp,C.rd);
 }
}
function drawEnemyBody(e,X){
 X=X||ctx;
 if(e.type==='boss'){bossArt(e,X);return}
 X.save();
 if(e.cloak)X.globalAlpha=0.35; /* руткит под маскировкой — полупрозрачный */
 X.shadowBlur=8;
 if(e.type==='bug'){
  X.shadowColor=C.gr;X.fillStyle=C.gr;X.beginPath();
  for(let i=0;i<6;i++){const a=i/6*6.283+e.wob;i?X.lineTo(Math.cos(a)*e.r,Math.sin(a)*e.r):X.moveTo(Math.cos(a)*e.r,Math.sin(a)*e.r)}
  X.closePath();X.fill();
 }else if(e.type==='worm'){
  X.shadowColor='#9dff5c';X.fillStyle='#9dff5c';
  for(let s2=2;s2>=0;s2--){X.beginPath();X.arc(Math.cos(e.wob*2+s2)*5,(s2-1)*6,e.r-s2*2.4,0,6.283);X.fill()}
 }else if(e.type==='trojan'){
  /* === ТРОЯН-КОНЬ: копытный шаг === */
  const ph=e.wob*2.4,bob=Math.abs(Math.sin(ph))*2;
  X.translate(0,-bob*0.4);
  X.scale(e.face||1,1);
  X.shadowColor='#ff8a5c';
  X.strokeStyle='#c2542e';X.lineWidth=3;X.lineCap='round';
  X.fillStyle='#7a2a12';
  for(let i=0;i<4;i++){
   const lx=e.r*0.55-(i%2)*e.r*0.55,front=i<2?0:1;
   const sw=Math.sin(ph+(i%2?Math.PI:0)+front*Math.PI*0.35)*e.r*0.3;
   X.beginPath();
   X.moveTo(lx,e.r*0.3);
   X.lineTo(lx+sw,e.r*0.95+front*1.5);
   X.stroke();
   X.fillRect(lx+sw-2.5,e.r*0.95+front*1.5-2,5,4.5);
  }
  X.fillStyle='#ff8a5c';
  X.beginPath();X.ellipse(0,0,e.r,e.r*0.55,0,0,6.283);X.fill();
  X.beginPath();
  X.moveTo(e.r*0.5,-e.r*0.3);
  X.quadraticCurveTo(e.r*1.1,-e.r*0.7,e.r*1.0,-e.r*1.2);
  X.quadraticCurveTo(e.r*1.3,-e.r*1.05,e.r*1.1,-e.r*0.35);
  X.quadraticCurveTo(e.r*0.85,-e.r*0.1,e.r*0.5,-e.r*0.05);
  X.closePath();X.fill();
  X.beginPath();
  X.moveTo(e.r*0.88,-e.r*1.15);X.lineTo(e.r*0.98,-e.r*1.55);X.lineTo(e.r*1.08,-e.r*1.1);X.closePath();X.fill();
  X.shadowBlur=0;X.strokeStyle='#7a2a12';X.lineWidth=2.5;
  X.beginPath();X.moveTo(e.r*0.45,-e.r*0.5);X.quadraticCurveTo(e.r*0.8,-e.r*0.65,e.r*0.95,-e.r*1.1);X.stroke();
  X.beginPath();X.moveTo(-e.r*0.9,-e.r*0.15);X.quadraticCurveTo(-e.r*1.45,e.r*0.15,-e.r*1.15,e.r*0.6);X.stroke();
  X.fillStyle='#7a2a12';
  X.fillRect(-e.r*0.38,-e.r*0.18,e.r*0.72,e.r*0.42);
  X.strokeStyle='#5a1c0a';X.lineWidth=1.5;
  X.strokeRect(-e.r*0.38,-e.r*0.18,e.r*0.72,e.r*0.42);
  X.fillStyle='#3a1408';
  X.beginPath();X.arc(e.r*0.92,-e.r*1.0,1.8,0,6.283);X.fill();
  X.beginPath();X.arc(e.r*1.1,-e.r*0.92,1.6,0,6.283);X.fill();
  X.strokeStyle='#3a1408';X.lineWidth=1.5;
  X.beginPath();X.moveTo(e.r*0.85,-e.r*1.2);X.lineTo(e.r*0.98,-e.r*1.1);X.stroke();
  X.beginPath();X.arc(e.r*1.2,-e.r*0.85,1.2,0,6.283);X.fill();
 }else if(e.type==='spy'){
  X.shadowColor='#4a6cff';X.fillStyle='#3a4a8f';
  X.translate(0,Math.sin(e.wob*1.5)*2);
  X.beginPath();X.ellipse(0,0,e.r,e.r*0.8,0,0,6.283);X.fill();
  X.shadowBlur=0;
  X.fillStyle='#0a1230';
  X.beginPath();X.arc(0,-1,e.r*0.5,0,6.283);X.fill();
  X.fillStyle='#ffd24f';
  X.fillRect(-2,-3,4,5);
  X.strokeStyle='rgba(74,108,255,0.5)';X.lineWidth=2;
  X.beginPath();X.moveTo(-e.r,-2);X.quadraticCurveTo(-e.r*1.8,Math.sin(e.wob*3)*4,-e.r*2.4,2);X.stroke();
 }else if(e.type==='ransom'){
  const rr=e.r;
  X.shadowColor=C.am;X.fillStyle='#c88f1e';
  X.fillRect(-rr*0.8,-rr*0.1,rr*1.6,rr*1.1);
  X.strokeStyle=C.am;X.lineWidth=3.5;
  X.beginPath();X.arc(0,-rr*0.1,rr*0.5,Math.PI,0);X.stroke();
  X.shadowBlur=0;
  X.fillStyle='#3a2808';
  X.beginPath();X.arc(0,rr*0.35,2.5,0,6.283);X.fill();
  X.fillRect(-1.5,rr*0.35,3,rr*0.4);
  X.fillRect(rr*0.35,-rr*0.4,rr*0.5,rr*0.35);
  X.fillStyle=rgba(C.am,0.7);X.font='8px monospace';X.textAlign='center';
  for(let i=0;i<3;i++){
   const a2=e.wob+i*2.1;
   X.fillText('01',Math.cos(a2)*rr*1.5,Math.sin(a2)*rr*1.1);
  }
 }else if(e.type==='botnet'){
  const lead=!e.leader;
  X.shadowColor=lead?C.gr:'#4a7a58';X.fillStyle=lead?'#8dff9a':'#5a7a64';
  X.fillRect(-e.r,-e.r,e.r*2,e.r*2);
  X.shadowBlur=0;
  X.strokeStyle=lead?C.gr:'#4a7a58';X.lineWidth=1.5;
  X.beginPath();X.moveTo(0,-e.r);X.lineTo(Math.sin(e.wob*4)*3,-e.r-6);X.stroke();
  if(lead){
   X.globalAlpha=0.4+0.3*Math.sin(e.wob*6);
   X.strokeStyle=C.gr;X.lineWidth=2;
   X.strokeRect(-e.r-3,-e.r-3,e.r*2+6,e.r*2+6);
   X.globalAlpha=1;
  }
 }else if(e.type==='rootkit'){
  if(e.cloak){
   X.shadowColor='#666';
   X.setLineDash([4,4]);
   ring(0,0,e.r,rgba('#a0aaaf',0.7),X,1.5);
   X.setLineDash([]);
   X.fillStyle=rgba('#a0aaaf',0.7);
   X.fillRect(-4,-4,3,3);X.fillRect(2,-4,3,3);
  }else{
   X.shadowColor=C.pu;X.fillStyle=C.pu;
   X.beginPath();X.arc(0,0,e.r,0,6.283);X.fill();
   X.shadowBlur=0;
   X.fillStyle='#3a1a5a';
   X.fillRect(-e.r*0.4,-e.r*0.3,4,4);X.fillRect(e.r*0.15,-e.r*0.3,4,4);
   X.strokeStyle='#3a1a5a';X.lineWidth=1.8;
   X.beginPath();X.arc(0,e.r*0.2,3.5,Math.PI*0.15,Math.PI*0.85);X.stroke();
  }
 }else if(e.type==='miner'){
  X.shadowColor='#9dff5c';X.fillStyle='#6f8f3a';
  const puls=1+Math.sin(e.wob*3)*0.06;
  X.beginPath();X.ellipse(0,e.r*0.15,e.r*puls,e.r*0.85,0,0,6.283);X.fill();
  X.shadowBlur=0;
  X.save();X.translate(0,-e.r*0.8);X.rotate(Math.sin(e.wob*3)*0.5);
  X.strokeStyle='#8a6a3a';X.lineWidth=2.5;
  X.beginPath();X.moveTo(-7,4);X.lineTo(7,-4);X.stroke();
  X.strokeStyle='#ffd24f';
  X.beginPath();X.moveTo(-3,-6);X.quadraticCurveTo(2,-9,7,-1);X.stroke();
  X.restore();
  X.strokeStyle='#2a3a10';X.lineWidth=2;
  X.beginPath();X.moveTo(-6,-e.r*0.2);X.lineTo(-2,-e.r*0.1);X.moveTo(2,-e.r*0.1);X.lineTo(6,-e.r*0.2);X.stroke();
 }else if(e.type==='phish'){
  const fl=Math.sin(e.wob*6)*4;
  X.shadowColor='#ff8a5c';
  X.fillStyle='rgba(240,168,143,0.8)';
  X.beginPath();X.moveTo(-e.r*0.5,0);X.quadraticCurveTo(-e.r*1.6,-fl-4,-e.r*1.9,2-fl);X.quadraticCurveTo(-e.r*1.2,2,-e.r*0.5,4);X.closePath();X.fill();
  X.beginPath();X.moveTo(e.r*0.5,0);X.quadraticCurveTo(e.r*1.6,-fl-4,e.r*1.9,2-fl);X.quadraticCurveTo(e.r*1.2,2,e.r*0.5,4);X.closePath();X.fill();
  X.shadowBlur=0;X.fillStyle='#f0a88f';
  X.fillRect(-e.r,-e.r*0.7,e.r*2,e.r*1.4);
  X.strokeStyle='#7a2a12';X.lineWidth=1.5;
  X.strokeRect(-e.r,-e.r*0.7,e.r*2,e.r*1.4);
  X.beginPath();X.moveTo(-e.r,-e.r*0.7);X.lineTo(0,0);X.lineTo(e.r,-e.r*0.7);X.stroke();
  X.fillStyle='#5a1c0a';
  X.beginPath();X.arc(0,e.r*0.25,2.5,0,6.283);X.fill();
  X.fillStyle=C.am;X.font='bold 9px monospace';X.textAlign='center';
  X.fillText('◆◆',0,-e.r-4);
 }else if(e.type==='poly'){
  const cols=[C.gr,C.cy,C.pu];
  const col=cols[e.phase||0];
  X.shadowColor=col;X.fillStyle=col;
  const wob1=Math.sin(e.wob*2)*e.r*0.15;
  X.beginPath();
  X.moveTo(0,-e.r-wob1);
  X.quadraticCurveTo(e.r+wob1,-e.r*0.4,e.r*0.8,e.r*0.6);
  X.quadraticCurveTo(0,e.r+Math.abs(wob1),-e.r*0.8,e.r*0.6);
  X.quadraticCurveTo(-e.r-wob1,-e.r*0.4,0,-e.r-wob1);
  X.closePath();X.fill();
  X.shadowBlur=0;
  X.strokeStyle=col;X.lineWidth=2;X.globalAlpha=0.5;
  X.beginPath();X.arc(0,0,e.r+4,0,6.283);X.stroke();
  X.globalAlpha=1;
 }else if(e.type==='splitter'){
  X.shadowColor=C.gr;X.fillStyle=C.gr;
  const wob2=Math.sin(e.wob*2)*3;
  X.beginPath();X.ellipse(0,2,e.r,e.r*0.75,0,0,6.283);X.fill();
  X.beginPath();X.arc(-e.r*0.5,-e.r*0.6-wob2*0.3,e.r*0.45,0,6.283);X.fill();
  X.beginPath();X.arc(e.r*0.5,-e.r*0.6+wob2*0.3,e.r*0.45,0,6.283);X.fill();
  X.strokeStyle='#4a8f52';X.lineWidth=3;
  X.beginPath();X.moveTo(-e.r*0.4,-e.r*0.5);X.lineTo(e.r*0.4,-e.r*0.5);X.stroke();
  X.shadowBlur=0;X.fillStyle='#0a2a1a';
  X.beginPath();X.arc(-e.r*0.5,-e.r*0.65-wob2*0.3,2,0,6.283);X.fill();
  X.beginPath();X.arc(e.r*0.5,-e.r*0.65+wob2*0.3,2,0,6.283);X.fill();
 }else if(e.type==='test'){
  const tp=1+Math.sin(e.wob*3)*0.08;
  X.shadowColor=C.wh;X.shadowBlur=12;
  X.strokeStyle=C.wh;X.lineWidth=1.5;
  X.globalAlpha=0.4;
  X.beginPath();X.arc(0,0,e.r*1.5*tp,0,6.283);X.stroke();
  X.globalAlpha=1;
  X.fillStyle=C.wh;
  X.beginPath();X.arc(0,0,e.r*1.5,0,6.283);X.fill();
 }else{
  X.shadowColor=C.gr;X.fillStyle='#a8ffc0';
  X.beginPath();X.arc(0,0,e.r,0,6.283);X.fill();
 }
 X.shadowBlur=0;
 if(e.type==='test'){X.save();X.scale(1.2,1.2);vFace(e,X);X.restore()}
 else if(['bug','worm','boss','botnet','poly','mini'].includes(e.type))vFace(e,X);
 X.restore();
}

function drawDrones(){
 for(const d of G.drones){
  if(d.x===undefined)continue;
  ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);
  ctx.shadowColor=C.gr;ctx.shadowBlur=8;
  ctx.fillStyle=C.gr;
  ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-5,5);ctx.lineTo(-5,-5);ctx.closePath();ctx.fill();
  ctx.restore();
 }
}
function drawBullets(){
 for(const b of G.bullets)
  glow(b.x,b.y,(b.kind==='rocket'||b.tw==='gauss')?4.5:2.5,b.col||C.cy);
}
function drawParts(){
 for(const p of G.parts){
  ctx.globalAlpha=clamp(p.life*2,0,1);
  ctx.fillStyle=p.col;
  ctx.fillRect(p.x-1.5,p.y-1.5,3,3);
 }
 ctx.globalAlpha=1;
}
function drawTexts(){
 ctx.font='12px monospace';ctx.textAlign='center';
 for(const t of G.texts){
  ctx.globalAlpha=clamp(t.life*1.5,0,1);
  ctx.fillStyle=t.col;
  ctx.fillText(t.txt,t.x,t.y);
 }
 ctx.globalAlpha=1;
}
function drawCursor(){
 ctx.strokeStyle='rgba(83,224,255,0.45)';ctx.lineWidth=1;
 ctx.beginPath();ctx.arc(G.mouse.x,G.mouse.y,clickRad(),0,6.283);ctx.stroke();
 ctx.beginPath();
 ctx.moveTo(G.mouse.x-8,G.mouse.y);ctx.lineTo(G.mouse.x+8,G.mouse.y);
 ctx.moveTo(G.mouse.x,G.mouse.y-8);ctx.lineTo(G.mouse.x,G.mouse.y+8);
 ctx.stroke();
}
function drawStaff(){
 const s=G.staff;if(!s)return;
 ctx.save();
 ctx.strokeStyle=C.am;ctx.fillStyle=C.am;ctx.lineWidth=2;
 ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.PI/4);
 ctx.fillStyle='#3a2a08';ctx.fillRect(-7,-7,14,14);
 ctx.strokeRect(-7,-7,14,14);
 ctx.restore();
 ctx.beginPath();ctx.arc(s.x,s.y,2.5,0,6.283);ctx.fill();
 if(s.tgt&&s.tgt.hp>0){
  ctx.globalAlpha=0.5+0.3*Math.sin(G.t*6);
  ctx.beginPath();ctx.arc(s.x,s.y,14,0,6.283);ctx.stroke();
  ctx.globalAlpha=1;
 }
 ctx.font='bold 9px monospace';ctx.textAlign='center';
 ctx.fillText('ИИ',s.x,s.y+22);
 ctx.restore();
}
function drawBanner(){
 if(G.bannerT<=0||!G.banner)return;
 const age=G.bannerDur-G.bannerT;
 /* мягкое появление/уход + выезд масштабом */
 const a=clamp(age/0.25,0,1)*clamp(G.bannerT/0.5,0,1);
 const sc=0.85+0.15*clamp(age/0.35,0,1);
 const parts=G.banner.split(' · '); /* длинный текст — в строки по разделителю */
 const fs=parts.length>1?24:34;
 ctx.save();
 ctx.globalAlpha=clamp(a,0,1);
 ctx.textAlign='center';
 ctx.translate(W/2,H/2-160);
 ctx.scale(sc,sc);
 ctx.shadowColor=C.gr;ctx.shadowBlur=18;
 ctx.fillStyle=C.gr;
 ctx.font='bold '+fs+'px monospace';
 if(parts.length===1)ctx.fillText(parts[0],0,0);
 else{
  ctx.fillText(parts[0],0,-fs*0.65);
  ctx.font='bold '+(fs-4)+'px monospace';
  ctx.fillText(parts.slice(1).join(' · '),0,fs*0.45);
 }
 ctx.restore();
}

