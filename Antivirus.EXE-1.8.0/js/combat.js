'use strict';
/* ===== ОБЩЕЕ ===== */
function killEnemy(e){
 if(e.paid)return;e.paid=true;count("kills");count("kill_"+e.type);if(e.boss===5)count("zero");e.hp=-1;G.joyT=1.1;
 if(e.type==='trojan'){ /* люк коня открывается: добыча сыплется */
  addText(e.x,e.y-14,'люк открыт!','#7a2a12');
  spawnParts(e.x,e.y,'#c2542e',10);
 }
 if(G.mode==='surv'){
  const raw=e.frags*fragMult()+(SV.carry||0);const fr=Math.floor(raw);SV.carry=raw-fr;count("frags",fr);
  SV.frags+=fr;
  addText(e.x,e.y,'+'+fr+' {}',C.cy);
  spawnParts(e.x,e.y,e.type==='boss'?C.rd:C.gr,e.type==='boss'?30:8);
 }else{
  const b=Math.round(e.bits*(1+G.tier*0.1));
  G.bits+=b;
  addText(e.x,e.y,'+◆'+b,C.am);
  spawnParts(e.x,e.y,e.type==='boss'?C.rd:C.gr,8);
 }
 beep(150,0.15,'sawtooth',0.04);
}
function updBullets(dt){
 for(const b of G.bullets){
  b.life-=dt;
  if(b.life<=0){b.dead=true;continue}
  if(b.kind==='rocket'){
   const a=Math.atan2(b.ty-b.y,b.tx-b.x);
   const d=hyp(b.tx-b.x,b.ty-b.y),step=b.spd*dt;
   if(d<=step+8){b.x=b.tx;b.y=b.ty;explode(b)}
   else{b.x+=Math.cos(a)*step;b.y+=Math.sin(a)*step}
   continue;
  }
  if(b.tgt&&b.tgt.hp>0){
   b.a=Math.atan2(b.tgt.y-b.y,b.tgt.x-b.x);
   if(dst(b,b.tgt)<=b.spd*dt+b.tgt.r+6){hitTarget(b);continue}
  }
  b.x+=Math.cos(b.a)*b.spd*dt;b.y+=Math.sin(b.a)*b.spd*dt;
 }
 G.bullets=G.bullets.filter(b=>!b.dead);
}
function hitTarget(b){
 b.dead=true;const e=b.tgt;
 if(!e||e.hp<=0)return;
 demask(e); /* пуля по руткиту снимает плащ: у дронов seeAll, остальным он невидим и не стреляет */
 let dmg=b.dmg;
 /* мутант: синяя фаза — сканер бьёт вдвое слабее */
 if(e.type==='poly'&&e.phase===1&&b.tw==='scan')dmg*=0.5;
 hurt(e,dmg,b.tw||"drone");
 if(b.slow){
  /* мутант: фиолетовая фаза — ЭМИ не замедляет */
  if(e.type==='poly'&&e.phase===2)addText(e.x,e.y,'иммунен',C.pu);
  else{
   e.slowT=b.slowDur||1.5;
   demask(e); /* ЭМИ демаскирует руткит */
  }
 }
 spawnParts(e.x,e.y,C.cy,3);
 
}
function explode(b){
 b.dead=true;
 spawnParts(b.x,b.y,C.am,16);
 beep(120,0.2,'sawtooth',0.05);
 for(const e of G.enemies)
  if(e.hp>0&&dst(b,e)<b.aoe+e.r){hurt(e,b.dmg,"rocket")}
}
function separate(){
 if(G.enemies.length<2)return;
 const list=G.enemies,buckets=new Map(),cell=20;
 for(let i=0;i<list.length;i++){
  const a=list[i];if(a.hp<=0)continue;
  const x=Math.floor(a.x/cell),y=Math.floor(a.y/cell),key=x+','+y;
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(i);
 }
 for(let i=0;i<list.length;i++){
  const a=list[i];if(a.hp<=0)continue;
  const x=Math.floor(a.x/cell),y=Math.floor(a.y/cell);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const near=buckets.get((x+dx)+','+(y+dy));if(!near)continue;
   for(const j of near){
    if(j<=i)continue;
    const b=list[j];if(b.hp<=0)continue;
    const vx=b.x-a.x,vy=b.y-a.y,d2=vx*vx+vy*vy;
    if(d2>=400)continue;
    if(d2<0.0001){a.x-=0.5;b.x+=0.5;continue}
    const dd=Math.sqrt(d2),p=(20-dd)/dd*0.5;
    a.x-=vx*p;a.y-=vy*p;b.x+=vx*p;b.y+=vy*p;
   }
  }
 }
}
