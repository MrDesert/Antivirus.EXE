'use strict';
/* ===== ЗАКАЗЫ ===== */
function makeOrder(tier){
 const rules=terms(tier);return {...rules,name:ONAMES[(Math.random()*ONAMES.length)|0],tier,
  waves:tier===1?3:Math.min(12,3+Math.ceil(tier/2)),basePay:Math.round((50+tier*35)*(1+.12*rules.weight+.06*rules.client+.15*level("manager"))),adv:40+tier*15+20*level("advance")};
}
function genOrders(){return Array.from({length:3+level("market")},(_,i)=>makeOrder(Math.max(1,1+SV.ordersDone+i)))}
function serverCount(tier){return 1+Math.min(3,((tier-1)/3)|0)}
function layoutServers(tier){
 const count=serverCount(tier);
 const placed=[];let guard=0;
 while(placed.length<count&&guard++<400){
  const cx=irnd(4,GW-5),cy=irnd(4,GH-5);
  const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2;
  if(placed.some(p=>hyp((p.cx+0.5)*CELL-x,(p.cy+0.5)*CELL-y)<170))continue;
  placed.push({cx,cy});
 }
 if(placed.length<count){placed.length=0;for(const [cx,cy] of [[10,8],[39,23],[10,23],[39,8]].slice(0,count))placed.push({cx,cy})}
 const sc=Math.max(0.5,1/Math.sqrt(count));
 const hpEach=Math.round(serverMax()/Math.sqrt(count));
 G.servers=placed.map(p=>({cx:p.cx,cy:p.cy,hp:hpEach,maxHp:hpEach,
  sc,hitR:40*sc+4,hitT:0,lookX:0,lookY:0,fwN:0,fwHp:0}));
}
function newOrder(od,isRetry){
 offers=null;capturePoly(); /* фиксируем живое состояние полигона ДО его замены */
 closeAllModals();tutHide();
 G=baseGame();G.mode='order';G.order=od;G.tier=od.tier;G.waves=od.waves;G.waveNum=0;G.isRetry=!!isRetry;
 lastStart={type:'order',order:od};
 layoutServers(od.tier);
 const pts=[];let guard=0;
 const n=2+Math.min(3,(od.tier/2)|0);
 while(pts.length<n&&guard++<200){
  const side=irnd(0,3);let x,y;
  if(side===0){x=rnd(60,W-60);y=18}
  else if(side===1){x=rnd(60,W-60);y=H-18}
  else if(side===2){x=18;y=rnd(60,H-60)}
  else{x=W-18;y=rnd(60,H-60)}
  if(pts.every(p=>hyp(p.x-x,p.y-y)>130)&&G.servers.every(s=>hyp((s.cx+0.5)*CELL-x,(s.cy+0.5)*CELL-y)>s.hitR+70))pts.push({x,y});
 }
 if(!pts.length)pts.push({x:18,y:H/2});
 G.spawns=od.sides?[{x:18,y:320},{x:982,y:320}]:pts;
 if(od.damage)for(const server of G.servers)server.hp*=.65;
 G.spent=0;G.budget=startBitsV()+od.adv;
 G.bits=startBitsV()+od.adv;
 G.autoW=0; /* авто-волны — настройка только этого заказа, каждый раз выключена */
 G.phase='build';G.phaseT=14;
 G.sel=SV.rd.scan>0?'scan':null;
 for(let i=0;i<guardCount();i++)G.drones.push({a:i*1.57,cd:0});
 computeFlow();
 hideOverlays();
 $('dock').style.display='none';
 $('buildbar').classList.remove('hidden');
 $('speedbox').classList.remove('hidden');renderSpeedbar();
 syncAutoUI();
 $('hBitsWrap').classList.remove('hidden');
 $('btnHelp').style.display='';
 $('hint').textContent=''; /* правила переехали в модалку «?» — кнопка вверху */
 renderBuildbar();
 banner('ЗАКАЗ: '+od.name+' · ур.'+od.tier+' · серверов: '+G.servers.length+' · аванс ◆'+od.adv);
}
function computeFlow(){
 const f=new Int16Array(GW*GH).fill(-1);
 const blocked=new Uint8Array(GW*GH);
 for(const b of G.buildings){
  const R=26;
  const c0=Math.max(0,((b.x-R)/CELL)|0),c1=Math.min(GW-1,((b.x+R)/CELL)|0);
  const r0=Math.max(0,((b.y-R)/CELL)|0),r1=Math.min(GH-1,((b.y+R)/CELL)|0);
  for(let ry=r0;ry<=r1;ry++)for(let cx2=c0;cx2<=c1;cx2++){
   const bx=cx2*CELL+CELL/2,by=ry*CELL+CELL/2;
   if(hyp(bx-b.x,by-b.y)<R)blocked[ry*GW+cx2]=1;
  }
 }
 const q=[];
 for(const s of G.servers){
  if(s.hp<=0)continue;
  const scx=(s.cx+0.5)*CELL,scy=(s.cy+0.5)*CELL;
  const c0=Math.max(0,Math.floor((scx-s.hitR)/CELL)),c1=Math.min(GW-1,Math.floor((scx+s.hitR)/CELL));
  const r0=Math.max(0,Math.floor((scy-s.hitR)/CELL)),r1=Math.min(GH-1,Math.floor((scy+s.hitR)/CELL));
  for(let ry=r0;ry<=r1;ry++)for(let cx2=c0;cx2<=c1;cx2++){
   const i=ry*GW+cx2;
   if(!blocked[i]&&f[i]<0){f[i]=0;q.push(i)}
  }
 }
 let h=0;
 while(h<q.length){
  const i=q[h++],cx=i%GW,cy=(i/GW)|0,d=f[i];
  const nb=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const p of nb){
   const nx=cx+p[0],ny=cy+p[1];
   if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
   const j=ny*GW+nx;
   if(!blocked[j]&&f[j]<0){f[j]=d+1;q.push(j)}
  }
 }
 G.flow=f;
}
/* постепенное появление: уровень заказа открывает тип */
/* единый спавн врага в заказе: тип, точка, масштаб HP, вожак для ботнета */
function orderWaveQueue(wv){
 const q=[],tier=G.tier;
 const budget=Math.min(110,Math.floor((7+tier*2.6)*(1+wv*0.26)));
 const pool=['bug'];
 for(const tp in ENEMY_TIER)if(tier>=ENEMY_TIER[tp])pool.push(tp);
 for(let i=0;i<budget;i++)q.push({type:pool[(Math.random()*pool.length)|0]});
 if(wv===G.waves&&tier>=3)q.push({type:'boss'});
 return q;
}
function startOrderWave(){
 G.fuse=false;
 /* таймер взорвался — эпичный взрыв в точке таймера, дальше волна */
 G.blastT=0.6;G.blastX=W/2;G.blastY=H/2-160;
 G.shake=14;
 for(let i=0;i<60;i++)
  spawnParts(W/2+rnd(-50,50),H/2-160+rnd(-12,12),SALUT[i%4],1);
 beep(60,0.5,'sawtooth',0.09); /* низкий гул */
 beep(200,0.25,'square',0.05); /* треск */
 G.waveNum++;
 G.spawnQ=orderWaveQueue(G.waveNum);
 if(G.order.sides)for(let i=0;i<G.spawnQ.length;i++)G.spawnQ[i].side=i%2;
 G.phase='run';G.spawnT=0.4;
 banner('ВОЛНА '+G.waveNum+'/'+G.waves+(G.waveNum===G.waves&&G.tier>=3?' · '+bosses[(G.tier-3)%6]:''));
 beep(220,0.25,'sawtooth',0.05);
}
function igniteFuse(){
 if(G.phase!=='build'||G.fuse)return;
 if(G.bannerT>0)return; /* пока на экране надпись — фитиль не поджечь */
 G.fuse=true;
 G.fuseRate=Math.max(0.001,G.phaseT); /* сколько секунд таймера сжигать за 1 реальную секунду */
}
function orderUpdate(dt){
 if(G.blastT>0)G.blastT-=dt;
 if(G.phase==='build'){
  if(G.bannerT>0){ /* на экране надпись («отбита» или старт заказа) — таймер ждёт её ухода */
  }else if(G.fuse){ /* фитиль: остаток таймера сгорает за 1 секунду */
   G.phaseT-=dt*G.fuseRate/(G.speed||1);
   if(G.phaseT<=0){G.fuse=false;startOrderWave()}
  }else if(G.autoW)igniteFuse();
  else{G.phaseT-=dt;if(G.phaseT<=0)startOrderWave()}
 }else{
  G.spawnT-=dt;
  if(G.spawnT<=0&&G.spawnQ.length){
   G.spawnT=Math.max(0.3,0.9-G.tier*0.02);
   const it=G.spawnQ.shift();
   const sp=G.spawns[it.side??irnd(0,G.spawns.length-1)];
   if(it.side===0&&G.spawnQ[0]?.side===1)G.spawnT=0;
   if(it.type==='botnet'){ /* стая: 3–5 ботов цепочкой за вожаком */
    let prev=null;
    for(let i=0,n=irnd(3,5);i<n;i++)prev=spawnEnemy('botnet',sp.x+rnd(-14,14),sp.y+rnd(-14,14),1,i===0?null:prev);
   }else spawnEnemy(it.type,sp.x+rnd(-6,6),sp.y+rnd(-6,6),1);
  }
  if(!G.spawnQ.length&&G.enemies.length===0){
   if(G.waveNum>=G.waves){finishOrder(true);return}
   G.phase='build';G.phaseT=10;persist();
   /* салют: волна отбита — баннер вырастает из центра вспышки */
   G.blastT=0.5;G.blastX=W/2;G.blastY=H/2-160;
   G.shake=8;
   for(let i=0;i<40;i++)
    spawnParts(W/2+rnd(-40,40),H/2-160+rnd(-10,10),SALUT[i%3],1);
   beep(520,0.2,'triangle',0.05);
   banner('ВОЛНА '+G.waveNum+' ОТБИТА');
  }
 }
 for(const s of G.servers)if(s.hitT>0)s.hitT-=dt;
 lockPass();
 if(repairV()>0){
  for(const s of G.servers)if(s.hp>0)s.hp=Math.min(s.maxHp,s.hp+repairV()*dt*0.4*(s.locked?0.2:1));
  for(const b of G.buildings)b.hp=Math.min(b.maxHp,b.hp+repairV()*dt*0.4);
 }
 for(const e of G.enemies)orderEnemyStep(e,dt);
 orderTowers(dt);
 /* дроны кружат вокруг живых серверов */
 if(G.drones.length){
  let gx=0,gy=0,n=0;
  for(const s of G.servers)if(s.hp>0){gx+=(s.cx+0.5)*CELL;gy+=(s.cy+0.5)*CELL;n++}
  if(n){
   gx/=n;gy/=n;
   for(const d of G.drones){
    d.a+=dt*1.4;d.cd-=dt;
    d.x=gx+Math.cos(d.a)*55;d.y=gy+Math.sin(d.a)*55;
    if(d.cd<=0){const t=nearestEnemy(d.x,d.y,150,true);
     if(t){d.cd=0.8;G.bullets.push({x:d.x,y:d.y,tgt:t,a:Math.atan2(t.y-d.y,t.x-d.x),spd:380,dmg:10,life:1.4,col:C.gr})}}
   }
  }
 }
 updBullets(dt);
 if(!G.servers.some(s=>s.hp>0)&&!G.over)finishOrder(false);
}
function finishOrder(win){
 if(G.over)return;
 G.over=true;
 const tier=G.tier,base=G.order.basePay;
 let hpF=0;
 for(const s of G.servers)hpF+=clamp(s.hp/s.maxHp,0,1);
 hpF/=G.servers.length;
 let pay,fr,basePay=0,hpPay=0,spdPay=0,par=0;
 if(win){
  basePay=Math.round(base*0.4);
  hpPay=Math.round(base*0.6*hpF);
  par=G.waves*40;
  spdPay=G.realT<par?Math.round(base*0.3*(1-G.realT/par)):0;
  pay=basePay+hpPay+spdPay;
  fr=(2+tier)+Math.round(tier*hpF);
 }else{
  pay=Math.round(base*0.2*hpF);fr=1;
 }
 /* конверсия остатка бит — считается до добора поддержки */
 const bitPay=win?bitsToRub(G.bits):0;
 /* повтор заказа — оплата вдвое меньше (анти-фарм) */
 const extra=reward(win,hpF,par);pay+=extra;const grossPay=pay;
 let repCut=0;
 if(G.isRetry){repCut=Math.round(pay*0.5);pay-=repCut}
 /* добор до цены сотрудника: конверсия уже в котлете, докидываем только недостающее */
 let supPay=0;
 if(SV.tut===3&&SV.co.staff===0&&SV.money+pay+bitPay<staffCost()){
  supPay=staffCost()-(SV.money+pay+bitPay);pay+=supPay;
 }
 const rows=[];
 if(extra)rows.push(['Задание клиента','+₽ '+extra]);
 if(win){const repGain=10+tier*2;SV.rep+=repGain;rows.push(['Репутация','+'+repGain]);if(!G.damaged)count('perfect')}
 count(win?'wins':'losses');count('money',pay+bitPay);count('frags',fr);
 if(win){
  rows.push(
   ['База заказа','&#8381; '+fmt(basePay)],
   ['Сохранность серверов ('+G.servers.filter(s=>s.hp>0).length+'/'+G.servers.length+' · '+Math.round(hpF*100)+'%)','&#8381; '+fmt(hpPay)],
   ['Скорость ('+Math.round(G.realT)+'с из ~'+par+'с)','&#8381; '+fmt(spdPay)],
   ['Образцы вирусов','{} '+fr]);
 }else{
  rows.push(
   ['Серверы потеряны — частичная оплата','&#8381; '+fmt(grossPay)],
   ['Образцы с поля','{} '+fr]);
 }
 if(repCut>0)rows.push(['Повтор заказа — оплата ×0.5','&#8381; −'+fmt(repCut)]);
 if(bitPay>0)rows.push(['Конверсия остатка бит: '+fmt(G.bits)+' ◆','&#8381; +'+fmt(bitPay)]);
 if(supPay>0)rows.push(['Премия поддержки · добор до &#8381;'+fmt(staffCost())+' на сотрудника','&#8381; +'+fmt(supPay)]);
 rows.push(['Итого','&#8381; '+fmt(pay+bitPay)+' &middot; {} '+fr]);
 const rep=rows.map((r,i)=>'<div class="rrow'+(i===rows.length-1?' tot':'')+'"><span>'+r[0]+'</span><span>'+r[1]+'</span></div>').join('');
 SV.money+=pay+bitPay;SV.frags+=fr;
 if(win)SV.ordersDone++;
 if(SV.tut===3){SV.tut=4;persist()}
 persist();
 $('buildbar').classList.add('hidden');
 $('hint').textContent='';
 $('overTitle').textContent=win?'ЗАКАЗ ВЫПОЛНЕН':'СЕРВЕРЫ УНИЧТОЖЕНЫ';
 $('overTitle').style.color=win?'var(--gr)':'var(--rd)';
 $('report').innerHTML=rep;
 $('btnRetry').style.display=SV.tut>=5?'':'none';
 $('btnRetry').textContent=win?'Следующий заказ':'Ещё раз (оплата ×0.5)';
 retryMode=win?'next':'same';
 $('speedbox').classList.add('hidden');
 $('over').classList.remove('hidden');
}

