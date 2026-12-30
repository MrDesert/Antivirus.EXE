'use strict';
/* ===== ПРИВЕТСТВИЕ ===== */
function showIntro(){
 $('intro').classList.remove('hidden');
 if(!introAmbRun)introAmbStart(); /* вирусы бегут, пока открыт стартовый экран */
}
$('btnIntroGo').onclick=()=>{
 $('intro').classList.add('hidden');
 if(SV.tut<5)tutStep();
};
/* ===== ФОН ИНТРО: дрейфующие вирусы ===== */
const icoIntroCtx=$('introCvs').getContext('2d');
let introAmbRun=false,introAmb=[];
function introAmbStart(){
 introAmbRun=true;
 if(!introAmb.length){
  /* рисуем только тех, кого уже встретил: test живёт на полигоне всегда, остальные — по базе seen */
  const types=['test',...['bug','worm','spy','trojan','phish','botnet','poly','rootkit','ransom','miner','splitter'].filter(t=>SV.seen[t])];
  for(let i=0;i<14;i++){
   const tp=types[(Math.random()*types.length)|0];
   introAmb.push({type:tp,r:VIRS[tp].r*1.6,x:rnd(0,W),y:rnd(0,H),
    vx:rnd(5,16)*(Math.random()<0.5?-1:1),vy:rnd(3,9)*(Math.random()<0.5?-1:1),
    wob:rnd(0,6.28),face:Math.random()<0.5?1:-1,cloak:false,phase:irnd(0,2),
    slowT:0,hp:1,maxHp:1});
  }
 }
 requestAnimationFrame(introAmbFrame);
}
function introAmbFrame(){
 /* живёт, пока интро видно; закрыли экран — цикл сам гаснет */
 if(!introAmbRun||!$('intro')||$('intro').classList.contains('hidden')){introAmbRun=false;return}
 const x=icoIntroCtx;
 x.clearRect(0,0,W,H);
 /* редкие звёзды, как на поле */
 x.globalAlpha=0.25;
 x.fillStyle=C.gr;
 for(let i=0;i<24;i++){
  const sx=(i*173.3)%W,sy=(i*97.7+performance.now()*0.008)%H;
  x.fillRect(sx,sy,1.4,1.4);
 }
 x.globalAlpha=1;
 for(const e of introAmb){
  e.x+=e.vx*0.016;e.y+=e.vy*0.016;e.wob+=0.022;
  if(e.x<-30)e.x=W+30;if(e.x>W+30)e.x=-30;
  if(e.y<-30)e.y=H+30;if(e.y>H+30)e.y=-30;
  x.save();x.translate(e.x,e.y);x.globalAlpha=0.45;
  drawEnemyBody(e,x); /* та же рисовка, что в игре */
  x.restore();
 }
 requestAnimationFrame(introAmbFrame);
}
function updHud(){
 $('hMoney').textContent=fmt(SV.money);
 $('hFrag').textContent=fmt(SV.frags);
 if(!G){$('icoWave').style.display=$('icoVir').style.display=$('icoServ').style.display='none';$('hBarFill').style.width='0%';return}
 $('hBits').textContent=fmt(G.bits);
 if(G.mode==='surv'){
  drawVirIcon(G.enemies.length+G.spawnQ.length); /* живые + ещё не вышедшие из спавна */
  $('icoServ').style.display='none'; /* на полигоне серверов нет — иконка не мозолит глаза */
  $('icoWave').style.display='';
  drawWaveIcon(String(G.waveActive?Math.max(1,G.wave-1):G.wave)); /* текущая или следующая волна */
  $('hBarFill').style.width=clamp(G.core.hp/G.core.maxHp,0,1)*100+'%';
  G.statsT=(G.statsT||0)-1;
  if(G.statsT<=0){G.statsT=30;updDockStats()} /* ~раз в полсекунды */
 }else{
  let hpS=0;
  for(const s of G.servers)hpS+=clamp(s.hp/s.maxHp,0,1);
  hpS=G.servers.length?hpS/G.servers.length:0;
  $('icoWave').style.display='';
  drawWaveIcon(G.waveNum+'/'+G.waves); /* номер волны из общего числа */
  $('hBarFill').style.width=clamp(hpS,0,1)*100+'%';
  drawVirIcon(G.enemies.length+G.spawnQ.length); /* живые + ещё не вышедшие из спавна */
  $('icoServ').style.display='';
  const alive=G.servers.filter(s=>s.hp>0).length;
  drawServIcon(alive+'/'+G.servers.length); /* цифра внутри корпуса */
 }
}
function updDockStats(){
 const el=$('dockStats');
 if(el)el.innerHTML='&#8381; '+fmt(SV.money)+' &middot; {} '+fmt(SV.frags)+' &middot; заказов: '+SV.ordersDone+' &middot; рекорд: волна '+SV.bestWave;
}
function fillOrderList(rowEl){
 rowEl.innerHTML='';
 const list=offers??=genOrders();
 for(const od of list){
  const div=document.createElement('div');div.className='ocard';
  div.innerHTML='<h3>'+od.name+'</h3>Угроза: <span class="diff">ур.'+od.tier+'</span><br>'+
   'Серверов: '+serverCount(od.tier)+'<br>Волн: '+od.waves+'<br>Аванс: ◆ '+od.adv+' бит<br>'+
   'База оплаты: &#8381; '+od.basePay+' <span class="diff">+ премия</span><br>'+
   '<span style="color:#7fae8e;font-size:11px">премия за целость серверов и скорость · остаток бит конвертируется: 100 ◆ = 1 &#8381;</span>';
  const desc=document.createElement('div');desc.textContent=contract(od);div.appendChild(desc);const btn=document.createElement('button');btn.textContent='Взять заказ';
  if(!SV.rd.scan||SV.tut<2||SV.tut===4)btn.disabled=true;
  btn.onclick=()=>{beep(520,0.08,'triangle',0.04);closeOrderModal();
   if(SV.tut===2){SV.tut=3;persist()}
   newOrder(od);if(SV.tut===3)tutOrderStep()};
  orderArt(div,od);div.appendChild(btn);
  rowEl.appendChild(div);
 }
}
function renderOrders(){
 fillOrderList($('modalOrderRow'));
 $('reroll').style.display=level('market')?'':'none';
}
$('reroll').onclick=()=>{if(level('market')&&SV.money>=10){SV.money-=10;offers=null;savePoly();renderOrders()}};
let offers=null;
/* Модальные окна блокируют симуляцию независимо от ручной паузы. */
function openModal(id){
 closeAllModals();$(id).classList.add('open');if(G)G.mouse.down=false;
}
function closeModal(id){$(id).classList.remove('open')}
function closeAllModals(){MODALS.forEach(closeModal)}
function openOrderModal(){renderOrders();openModal('orderModal')}
function closeOrderModal(){closeModal('orderModal')}
function renderShop(boxEl,UP,store,wallet,curPrefix){
 boxEl.innerHTML='';
 for(const u of UP){
  const locked=u.req&&!(store[u.req]>0);
  const lvl=store[u.k]||0,maxed=lvl>=u.max;
  const cost=Math.ceil(costOf(u,lvl)*(wallet==="frags"?1-.1*level("coder"):1));
  const div=document.createElement('div');div.className='sitem'+(locked?' locked':'');
  div.dataset.cur=wallet;div.dataset.k=u.k;
  const info=document.createElement('div');info.className='info';
  const reqItem=locked?UP.find(q=>q.k===u.req):null;
  const reqName=reqItem?reqItem.n:'';
  info.innerHTML='<span class="sname">'+u.n+'</span><span class="lvl">'+
   (locked?'🔒 требуется: '+reqName:(maxed?'МАКС · ':'ур.'+lvl+'/'+u.max+' · ')+u.d)+'</span>';
  try{div.appendChild(iconFor(u.k))}catch(e){} /* иконка не критична для текста */
  div.appendChild(info);
  const btn=document.createElement('button');
  btn.textContent=locked?'—':(maxed?'МАКС':curPrefix+' '+fmt(cost));
  btn.disabled=locked||maxed||SV[wallet]<cost;
  btn.onclick=()=>{
   if(store[u.k]!==lvl||lvl>=u.max||(u.req&&!(store[u.req]>0))||SV[wallet]<cost)return;
   offers=null;SV[wallet]-=cost;store[u.k]=lvl+1;persist();
   beep(660,0.1,'triangle',0.04);
   /* применение покупки к живому полигону */
   if(G&&G.mode==='surv'){
    if(u.k==='drones')G.drones.push({a:rnd(0,6.28),cd:0});
    if(u.k==='coreHp'){G.core.maxHp+=50;G.core.hp+=50}
    if(u.k==='staff'&&!G.staff)G.staff={x:G.core.x+90,y:G.core.y-90,cd:0,tgt:null};
   }
   if(G&&G.mode==='surv')savePoly();
   if(SV.tut===1&&u.k==='scan'){SV.tut=2;persist();closeShopModal();tutStep()}
   if(SV.tut===4&&u.k==='staff'){SV.tut=5;persist();closeShopModal();tutStep();toast('Обучение пройдено! Прокачивай сотрудника, радиус и удержание — в магазине ПОЛИГОН')}
   renderCurrentShop();
   updDockStats();
   if(G&&G.mode==='order')renderBuildbar();
  };
  div.appendChild(btn);
  boxEl.appendChild(div);
 }
}

function renderBuildbar(){
 if(!G||G.mode!=='order')return;
 const bar=$('buildbar');bar.innerHTML='';
 for(const[k,key]of BAR){
  const T=TOWERS[k],unlocked=UNLOCKED[k]();
  if(!unlocked)continue; /* закрытое башни не мозолит глаза */
  const sub='◆'+towerCost(k)+' · '+(k==='fw'?fwHpV():T.hp)+' HP'+(T.range?' · '+T.range()+'px':' · стена'+(SV.rd.fwBurn?' · '+(4*SV.rd.fwBurn)+' урона/с':''));
  const b=document.createElement('button');
  b.dataset.kind=k;b.className=(G.sel===k?'sel':'')+(G.bits<towerCost(k)?' poor':'');
  b.appendChild(towerIcon(k));
  const sp=document.createElement('span');
  sp.innerHTML=key+' · '+T.n+'<br><small>'+sub+'</small>';
  b.appendChild(sp);
  b.onclick=()=>{
   if(gameBlocked())return;
   G.sel=G.sel===k?null:k;renderBuildbar();
  };
  bar.appendChild(b);
 }
}

function refreshBuildbar(){
 for(const b of $('buildbar').querySelectorAll('button[data-kind]'))b.classList.toggle('poor',G.bits<towerCost(b.dataset.kind));
}
function hitServer(x,y){
 for(const s of G.servers){if(s.hp>0&&hyp(x-(s.cx+0.5)*CELL,y-(s.cy+0.5)*CELL)<s.hitR+10)return true}
 return false;
}
const SPEEDS=[1,1.5,2,3,4];
let spdIdx=0;
function renderSpeedbar(){ /* теперь только синхронизирует кнопку с G.speed */
 spdIdx=Math.max(0,SPEEDS.indexOf(G?G.speed:1));
 $('spdVal').textContent='×'+SPEEDS[spdIdx];
}
function applySpeed(){
 if(G)G.speed=SPEEDS[spdIdx];
 $('spdVal').textContent='×'+SPEEDS[spdIdx];
}
$('spdUp').onclick=()=>{spdIdx=Math.min(SPEEDS.length-1,spdIdx+1);applySpeed();beep(700,0.05,'square',0.02)};
$('spdDn').onclick=()=>{spdIdx=Math.max(0,spdIdx-1);applySpeed();beep(400,0.05,'square',0.02)};

let shopTab='res';
/* перерисовать магазин на активной вкладке */
function renderCurrentShop(){
 renderShop($('mShopBody'),shopTab==='res'?RDUP:COUP,shopTab==='res'?SV.rd:SV.co,shopTab==='res'?'frags':'money',shopTab==='res'?'{}':'₽');
}
function openShopModal(t){
 shopTab=t;
 $('shopTitle').innerHTML=t==='res'?'R&D &middot; фрагменты {}':'ПОЛИГОН &middot; рубли &#8381;';
 renderCurrentShop();
 openModal('shopModal');
}
function closeShopModal(){closeModal('shopModal')}
/* крестик «✕ закрыть» у всех трёх модалок: кнопка → её модалка */
[['btnModalClose','orderModal'],['btnShopClose','shopModal'],['btnHelpClose','helpModal']]
 .forEach(([b,m])=>$(b).onclick=()=>{beep(300,0.05,'square',0.02);closeModal(m)});
/* клик вне модала закрывает его (кнопки дока не считаются «мимо») */
document.addEventListener('mousedown',e=>{
 if(tutorialOpen())return;
 for(const[id,guard]of[['orderModal','#dockTabs'],['shopModal','#dockTabs'],['helpModal','#btnHelp']])
  if($(id).classList.contains('open')&&!$(id).contains(e.target)&&!e.target.closest(guard)){closeModal(id);e.preventDefault();e.stopPropagation();}
},true);
document.querySelectorAll('#dockTabs button[data-t]').forEach(b=>{
 b.onclick=()=>{
  if(introOpen()||$('vIntro').classList.contains('open')||G.mode!=='surv')return;
  const t=b.dataset.t;
  if(t==='orders'){openOrderModal();return}
  openShopModal(t);
 };
});

/* ===== ПАУЗА ===== */
function togglePause(){
 if(!G||G.over)return;
 if(introOpen()||tutorialOpen()||modalOpen()||$('vIntro').classList.contains('open'))return; /* идёт обучение — пауза недоступна */
 G.paused=!G.paused;G.mouse.down=false;
 if(G.paused){
  $('btnMenu2').style.display=G.mode==='surv'?'none':'';
  $('pauseInfo').textContent=G.mode==='surv'
   ?'Полигон на паузе. Магазины R&D и ПОЛИГОН — кнопками внизу, покупки применяются сразу.'
   :'Заказ ур.'+G.tier+' · кнопка «На полигон» прервёт заказ без оплаты';
  $('pause').classList.remove('hidden');
 }else $('pause').classList.add('hidden');
}

