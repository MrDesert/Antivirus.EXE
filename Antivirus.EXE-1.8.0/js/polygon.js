'use strict';
/* ===== ПОЛИГОН ===== */
function newSurvival(){
 G=baseGame();G.mode='surv';
 G.core={x:W/2,y:H/2,r:26,hp:coreMax(),maxHp:coreMax(),cd:0,ang:0,hitT:0,lookX:0,lookY:0,fwN:0,fwHp:0};
 for(let i=0;i<droneCount();i++)G.drones.push({a:i*1.57,cd:0});
 if(staffHired())G.staff={x:W/2+90,y:H/2-90,cd:0,tgt:null};
 lastStart={type:'surv'};
 hideOverlays();
 $('buildbar').classList.add('hidden');
 $('speedbox').classList.remove('hidden');renderSpeedbar();
 $('btnHelp').style.display='';
 $('hBitsWrap').classList.add('hidden');
 $('hint').textContent='ЛКМ — удар'+(SV.co.hold>0?' · удержание — '+holdTime().toFixed(1)+'с урона':' · удержание — в магазине ПОЛИГОН')+' · F — брандмауэр · Пробел — запустить волну (или чекбокс «авто-волны» вверху) · P — пауза · вирусы дают фрагменты {}';
 banner('ПОЛИГОН ГОТОВ · ПРОБЕЛ — ВОЛНА 1');
}
function survWave(dt){
 if(G.spawnQ.length===0&&G.enemies.length===0){
  if(G.waveActive){
   G.waveActive=false;if(!G.manual)count("idle");
   banner('ВОЛНА ОТБИТА');
   SV.bestWave=Math.max(SV.bestWave,G.wave-1);SV.stats.best=SV.bestWave;SV.total.best=Math.max(SV.total.best||0,SV.bestWave);persist();
   /* добор фрагментов до цены сканера, чтобы обучение не застряло */
   const scanU=RDUP.find(u=>u.k==='scan'),need=costOf(scanU,0);
   if(SV.tut<=1&&SV.rd.scan===0&&SV.frags<need){
    const add=need-SV.frags;SV.frags+=add;persist();
    toast('Обучение: добор {} +'+add+' — хватит на Сканер-пулемёт');
   }
   if(SV.tut===0){SV.tut=1;savePoly();tutStep();return}
  }
  if(!G.waveGo){
   /* авто-волны: следующая стартует сразу, без паузы */
   if(SV.autoPoly&&SV.tut>0)G.waveGo=true;
   return; /* иначе волна ждёт нажатия игрока */
  }
 G.manual=false;G.waveGo=false;G.waveActive=true;G.playBtn=null;
  const w=G.wave;
  banner('ВОЛНА '+w+(w%7===0?' · БОСС!':''));
  beep(220,0.3,'sawtooth',0.05);
  /* на полигоне спавнятся только те враги, которых уже встретил в заказах */
  const polyAllowed=['test'];
  for(const tp of ['bug','worm','spy','trojan','phish','botnet','poly','rootkit','ransom','miner','splitter'])
   if(SV.seen[tp])polyAllowed.push(tp);
  const hpMul=1+w*0.22;
  if(w===1){
   for(let i=0;i<6;i++)G.spawnQ.push({type:'test',hpMul});
  }else{
   const cnt=4+Math.ceil(w*1.5);
   for(let i=0;i<cnt;i++){
    const tp=polyAllowed[(Math.random()*polyAllowed.length)|0];
    G.spawnQ.push({type:tp,hpMul,pack:tp==='botnet'?irnd(3,5):0});
   }
  }
  if(w%7===0)G.spawnQ.push({type:'boss',hpMul:hpMul*(1+w*0.08)});
  G.wave++;
 }else{
  G.spawnT-=dt;
  if(G.spawnT<=0){
   G.spawnT=Math.max(0.25,1.0-G.wave*0.02);
   const s=G.spawnQ.shift();
   if(s){
    if(s.pack){ /* ботнет: стая цепочкой за вожаком */
     let prev=null;
     for(let i=0;i<s.pack;i++)prev=spawnEdge('botnet',s.hpMul,prev);
    }else spawnEdge(s.type,s.hpMul);
   }
  }
 }
}
function survClick(){
 const m=G.mouse;let hit=false;
 for(const e of G.enemies){
  if(e.hp<=0)continue;
  if(dst(m,e)<clickRad()+e.r){
   let dmg=clickDmg();
   if(e.type==='poly'&&e.phase===1)dmg*=0.5; /* синяя фаза: клик вдвое слабее */
   G.manual=true;hurt(e,dmg,'click');hit=true;
  }
 }
 if(hit){spawnParts(m.x,m.y,C.cy,3);beep(600+Math.random()*200,0.05,'square',0.015)}
}
function updStaff(dt){
 const s=G.staff;
 s.cd-=dt*haste()*(1+.3*level("admin"));
 let t=(s.tgt&&s.tgt.hp>0)?s.tgt:nearestEnemy(s.x,s.y,1e5,true);
 s.tgt=t;
 if(t){
  const d=dst(s,t)||1;
  if(d>16){const step=Math.min(d-16,stSpdV()*dt);s.x+=(t.x-s.x)/d*step;s.y+=(t.y-s.y)/d*step}
  else if(s.cd<=0){
   s.cd=1.1;demask(t);hurt(t,stDmgV()*(t.type==='poly'&&t.phase===1?0.5:1),'staff');
   spawnParts(t.x,t.y,C.am,3);
   
  }
 }else{
  const hx=G.core.x+Math.cos(G.t*0.7)*110,hy=G.core.y+Math.sin(G.t*0.7)*110;
  s.x+=(hx-s.x)*Math.min(1,dt*2);s.y+=(hy-s.y)*Math.min(1,dt*2);
 }
}
/* накинуть брандмауэр на ближайшую к курсору цель: ядро / сервер / башню */
function nearestEnemy(x,y,r,seeAll){
 let best=null,bd=r*r;
 for(const e of G.enemies){
  if(e.hp<=0)continue;
  if(e.cloak&&!seeAll)continue; /* руткит невидим для башен */
  const dx=e.x-x,dy=e.y-y,d=dx*dx+dy*dy;
  if(d<bd){bd=d;best=e}
 }
 return best;
}
function survUpdate(dt){
 survWave(dt);
 if(gameBlocked())return;
 lockPass();
 for(const e of G.enemies)survEnemyStep(e,dt);
 if(G.core.hitT>0)G.core.hitT-=dt;
 G.clickT=Math.max(0,G.clickT-dt);
 if(G.mouse.down&&!G.holdLock&&G.holdT>0){
  G.holdT-=dt;
  if(G.clickT<=0&&G.holdT>=-dt){G.clickT=clickCd();survClick()}
  if(G.holdT<=0)G.holdLock=true;
 }else if(!G.mouse.down)G.holdLock=false;
 if(SV.co.turret>0){
  G.core.cd-=dt*haste()*(1+.3*level("admin"));
  if(G.core.cd<=0){
   const t=nearestEnemy(G.core.x,G.core.y,turretRange());
   if(t){G.core.cd=1/turretRate();G.core.ang=Math.atan2(t.y-G.core.y,t.x-G.core.x);
    G.bullets.push({x:G.core.x,y:G.core.y,tgt:t,tw:"turret",a:G.core.ang,spd:380,dmg:turretDmg(),life:1.5,col:C.cy});
    beep(880,0.04,'square',0.012);
   }else G.core.cd=0.1;
  }
 }
 for(const d of G.drones){
  d.a+=dt*1.4;d.cd-=dt;
  d.x=G.core.x+Math.cos(d.a)*62;d.y=G.core.y+Math.sin(d.a)*62;
  if(d.cd<=0){const t=nearestEnemy(d.x,d.y,140,true);
   if(t){d.cd=0.7;G.bullets.push({x:d.x,y:d.y,tgt:t,a:Math.atan2(t.y-d.y,t.x-d.x),spd:340,dmg:8,life:1.4,col:C.gr})}}
 }
 if(G.staff)updStaff(dt);
 updBullets(dt);
 if(G.core.hp>0)G.core.hp=Math.min(G.core.maxHp,G.core.hp+coreRegen()*dt*(G.core.locked?0.2:1));
 if(G.core.hp<=0){
  G.wave=Math.max(1,G.wave-(G.waveActive?1:0)-3);
  G.core.hp=G.core.maxHp;
 G.spawnQ=[];G.waveGo=false;G.waveActive=false;G.playBtn=null;
  G.enemies=[];G.bullets=[];
  G.core.fwN=0;G.core.fwHp=0;G.core.locked=false;
  if(G.staff)G.staff.tgt=null;
  savePoly();
  G.shake=12;
  banner('АВАРИЙНЫЙ ОТКАТ · -3 ВОЛНЫ');
  beep(70,0.5,'sawtooth',0.07);
 }
}

/* ===== СОХРАНЕНИЕ И ВОЗВРАТ НА ПОЛИГОН ===== */
function capturePoly(){
 if(G&&G.mode==='surv'){G.mouse.down=false;SURV_STATE=G;savePoly()}
}
function enterPolyUI(){
 hideOverlays();
 $('dock').style.display='flex';
 $('buildbar').classList.add('hidden');
 $('speedbox').classList.remove('hidden');renderSpeedbar();
 $('hBitsWrap').classList.add('hidden');
 $('btnHelp').style.display='';
 syncAutoUI();
 $('hint').textContent='ЛКМ — удар · Пробел — запустить волну (или галочка «авто-волны» вверху) · F — брандмауэр · P — пауза. Внизу — заказы и магазины.';
 closeShopModal();
 updDockStats();
}
function restorePoly(snap){
 if(!snap)return false;
 G=Object.assign(baseGame(),snap);G.paused=false;G.over=false;G.saveT=1;
 G.core.hp=clamp(G.core.hp+coreMax()-G.core.maxHp,1,coreMax());G.core.maxHp=coreMax();
 G.core.fwN=clamp(Number.isFinite(G.core.fwN)?G.core.fwN:0,0,10);
 G.core.fwHp=clamp(Number.isFinite(G.core.fwHp)?G.core.fwHp:0,0,G.core.fwN*wallHpV());
 G.drones.length=Math.min(G.drones.length,droneCount());
 while(G.drones.length<droneCount())G.drones.push({a:rnd(0,6.28),cd:0});
 for(const d of G.drones)if(!Number.isFinite(d.x)||!Number.isFinite(d.y)){d.x=G.core.x;d.y=G.core.y}
 if(staffHired()&&!G.staff)G.staff={x:G.core.x+90,y:G.core.y-90,cd:0,tgt:null};
 if(!staffHired())G.staff=null;
 return true;
}
function returnToPoly(){
 closeAllModals();tutHide();
 if(SURV_STATE&&SURV_STATE.mode==='surv'){
  G=SURV_STATE;G.paused=false;G.over=false;G.mouse.down=false;
 }else if(!G||G.mode!=='surv'){
  if(!restorePoly(loadPolySnap()))newSurvival();
 }else G.paused=false;
 SURV_STATE=null;enterPolyUI();
 if(SV.tut===3){SV.tut=2;persist()}
 if(SV.tut>0&&SV.tut<5)tutStep();
}
