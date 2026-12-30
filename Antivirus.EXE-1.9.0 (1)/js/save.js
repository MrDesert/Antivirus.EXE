'use strict';
/* ===== СОХРАНЕНИЕ ===== */
const SKEY='antivirus_studio_v2';
const DEF={
 money:0,frags:0,ordersDone:0,bestWave:0,tut:0,autoPoly:0,seen:{},
 co:{cDmg:0,cRad:0,cSpd:0,hold:0,staff:0,stSpd:0,stDmg:0,turret:0,tDmg:0,tRate:0,tRange:0,drones:0,coreHp:0,coreRegen:0,fragMult:0},
 rd:{scan:0,emp:0,rocket:0,scanDmg:0,scanRate:0,scanRange:0,empDmg:0,empSlow:0,empRange:0,rkDmg:0,rkAoE:0,rkRange:0,firewall:0,fwHp:0,fwBurn:0,gauss:0,gDmg:0,gRate:0,gRange:0,wallHp:0,serverHp:0,engineers:0,guard:0,startBits:0}
};
function loadSave(){
 const o=JSON.parse(JSON.stringify(DEF));
 try{
  const s=JSON.parse(localStorage.getItem(SKEY));
  if(!s||typeof s!=='object')return o;
  for(const k of ['money','frags','ordersDone','bestWave','tut','autoPoly'])
   if(Number.isFinite(s[k]))o[k]=Math.max(0,Math.floor(s[k]));
  o.tut=Math.min(5,o.tut);o.autoPoly=o.autoPoly?1:0;
  if(s.seen&&typeof s.seen==='object')o.seen={...s.seen};
  for(const group of ['co','rd'])for(const k of Object.keys(o[group])){
   const v=s[group]?.[k];if(Number.isFinite(v))o[group][k]=Math.max(0,Math.floor(v));
  }
 }catch(e){}
 return o;
}
let SV=loadSave();
function persist(){try{localStorage.setItem(SKEY,JSON.stringify(SV))}catch(e){}}

/* Снимок полигона: ссылки на врагов сохраняются индексами, не копиями объектов. */
function savePoly(){
 if(!G||G.mode!=='surv')return;
 const ids=new Map(G.enemies.map((e,i)=>[e,i]));
 const idx=e=>ids.get(e)??null;
 const c={...G,snapshotVersion:2,flow:null,parts:[],texts:[],saveT:0,paused:false,playBtn:null,speed:1,
  mouse:{...G.mouse,down:false},holdT:0,holdLock:false,
  enemies:G.enemies.map(e=>({...e,tgt:null,attach:null,leader:null,leaderIndex:idx(e.leader)})),
  bullets:G.bullets.filter(b=>!b.dead).map(b=>({...b,tgt:null,targetIndex:idx(b.tgt)})),
  staff:G.staff?{...G.staff,tgt:null,targetIndex:idx(G.staff.tgt)}:null};
 try{localStorage.setItem('avx_poly',JSON.stringify(c))}catch(e){}
 persist();
}
function loadPolySnap(){
 try{
  const c=JSON.parse(localStorage.getItem('avx_poly'));
  if(!c||c.mode!=='surv'||!c.core||!Number.isFinite(c.core.hp)||!Number.isFinite(c.core.maxHp)||c.core.maxHp<=0||
   !Number.isInteger(c.wave)||c.wave<1||!Array.isArray(c.enemies)||!Array.isArray(c.spawnQ))return null;
  if(c.enemies.some(e=>!e||!VIRS[e.type]||![e.x,e.y,e.hp,e.maxHp,e.spd,e.r].every(Number.isFinite))||
   c.spawnQ.some(e=>!e||!VIRS[e.type]))return null;
  const enemyAt=i=>Number.isInteger(i)?c.enemies[i]||null:null;
  for(const e of c.enemies){e.tgt=null;e.attach=null;e.leader=enemyAt(e.leaderIndex);delete e.leaderIndex}
  c.bullets=(Array.isArray(c.bullets)?c.bullets:[]).filter(b=>b&&[b.x,b.y,b.a,b.spd,b.life,b.dmg].every(Number.isFinite));
  for(const b of c.bullets){b.tgt=enemyAt(b.targetIndex);delete b.targetIndex}
  if(c.staff){c.staff.tgt=enemyAt(c.staff.targetIndex);delete c.staff.targetIndex}
  delete c.fw;delete c.waveT;delete c.guardCd;delete c.kills;delete c.earned;
  c.parts=[];c.texts=[];c.flow=null;c.buildings=[];c.servers=[];
  c.drones=Array.isArray(c.drones)?c.drones.filter(d=>d&&Number.isFinite(d.a)&&Number.isFinite(d.cd)):[];
  c.mouse={x:W/2,y:H/2,down:false};c.holdT=0;c.holdLock=false;c.playBtn=null;
  return c;
 }catch(e){}
 return null;
}
addEventListener('beforeunload',()=>{if(G&&G.mode==='surv')savePoly();else persist()});
