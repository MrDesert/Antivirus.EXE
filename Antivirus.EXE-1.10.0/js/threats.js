'use strict';
const bosses=['OVERLOAD','HYDRA','GHOST','HIVE','MUTATOR','ZERO DAY'];
const powers=['Отключает башни','Делится при 50% HP','Уходит в тень','Вызывает свиту','Сопротивляется повторным ударам','Адаптация, свита и перегрузка'];
function jam(e){
 const b=G.buildings.filter(b=>b.kind!=='fw'&&!(b.off>G.t)).sort((a,b)=>dst(a,e)-dst(b,e))[0];
 if(b){b.off=G.t+3;addText(b.x,b.y,'БЛОК',C.rd)}
}
function tickThreats(dt){
 const radar=level('radar');
 const pulseNow=radar&&G.t>=(G.radarAt||0);
 if(pulseNow)G.radarAt=G.t+15-3*radar;
 const bots=G.enemies.filter(e=>e.hp>0&&e.type==='botnet');
 for(const e of G.enemies.slice()){
  if(e.hp<=0)continue;e.born??=G.t;
  e.buff=e.type!=='botnet'&&bots.some(b=>dst(b,e)<85);
  if(e.type==='rootkit'||e.boss===2){
   if(active(0)||pulseNow)reveal(e);
   else if(!e.cloak&&G.t>=(e.visibleUntil??=G.t+5))e.cloak=true;
  }
  if(e.type==='worm'&&!e.child&&!e.copied&&G.t-e.born>=5&&G.enemies.length<180){
   e.copied=true;offspring(e,'worm',.45);
  }
  if(e.type==='ransom'&&G.buildings.some(b=>dst(b,e)<100)&&G.t>=(e.nextJam||0)){
   jam(e);e.nextJam=G.t+10;
  }
  if(e.type!=='boss')continue;
  e.boss??=0;
  if(e.boss===1&&!e.divided&&e.hp<=e.maxHp/2){
   e.divided=true;for(let j=0;j<3;j++)offspring(e,'mini',.16);
  }
  if(![0,3,5].includes(e.boss))continue;
  e.action??=G.t+6;
  if(G.t>=e.action-1&&!e.warn){e.warn=true;addText(e.x,e.y,'⚠ '+bosses[e.boss],C.am);beep(110,.4)}
  if(G.t>=e.action){
   if(e.boss!==3)jam(e);
   if(e.boss!==0&&G.enemies.length<180)for(let j=0;j<2;j++)offspring(e,'botnet',.04);
   e.action=G.t+7;e.warn=false;
  }
 }
 if(G.core&&level('auto')&&G.t>=(G.autoAt||0)){
  const e=nearestEnemy(G.core.x,G.core.y,1000,true);
  if(e){hurt(e,clickDmg(),'auto');G.autoAt=G.t+2/level('auto')}
 }
}
function offspring(e,type,f){
 const c=spawnEnemy(type,e.x+rnd(-14,14),e.y+rnd(-14,14),1,null,Math.ceil(e.maxHp*f));
 c.child=true;c.bits=c.frags=0;
}
function drawStatus(){
 const boss=G.enemies.find(e=>e.type==='boss'&&e.hp>0);
 ctx.save();ctx.textAlign='center';ctx.font='bold 14px monospace';
 if(boss){
  ctx.fillStyle=C.am;ctx.fillText(bosses[boss.boss||0]+' · '+powers[boss.boss||0],500,24);
  hpBar(325,32,350,6,boss.hp/boss.maxHp,C.rd);
  ring(boss.x,boss.y,32+Math.sin(G.t*6)*3,[C.rd,C.gr,C.wh,C.am,C.pu,C.cy][boss.boss||0]);
 }
 for(const b of G.buildings)if(b.off>G.t){ctx.fillStyle=C.rd;ctx.fillText('× '+Math.ceil(b.off-G.t),b.x,b.y-30)}
 for(const e of G.enemies)if(e.buff)ring(e.x,e.y,e.r+3,rgba(C.am,.55));
 if(G.flash>G.t&&SV.options.fx!==0)ring(500,320,Math.max(1,600-(G.flash-G.t)*1080),C.cy,ctx,4);
 ctx.restore();
}
