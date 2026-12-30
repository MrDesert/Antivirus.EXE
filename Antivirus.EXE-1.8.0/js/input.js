'use strict';
/* ===== ВВОД ===== */
function toGame(e){
 const r=cvs.getBoundingClientRect();
 return{x:(e.clientX-r.left-cvs.clientLeft)*(W/(cvs.clientWidth||r.width)),y:(e.clientY-r.top-cvs.clientTop)*(H/(cvs.clientHeight||r.height))};
}
cvs.addEventListener('mousedown',e=>{
 e.preventDefault();
 if(gameBlocked())return;
 const m=toGame(e);G.mouse.x=m.x;G.mouse.y=m.y;
 if(G.mode==='surv'){
  if(e.button===0){
   if(G.playBtn&&!G.waveGo&&!G.enemies.length&&!G.spawnQ.length&&hyp(m.x-G.playBtn.x,m.y-G.playBtn.y)<G.playBtn.r+12){
    G.waveGo=true;beep(660,0.12,'triangle',0.04);return;
   }
   G.mouse.down=true;if(G.clickT<=0){survClick();G.clickT=clickCd()}G.holdT=holdTime();G.holdLock=false;
  }
 }else{
  if(e.button===0){
   if(G.phase==='build'&&hitServer(m.x,m.y)){igniteFuse();return}
   tryBuild(m.x,m.y);
  }
  else if(e.button===2)sellAt(m.x,m.y);
 }
});
cvs.addEventListener('mousemove',e=>{
 if(!G)return;
 const m=toGame(e);G.mouse.x=m.x;G.mouse.y=m.y;
});
window.addEventListener('mouseup',()=>{if(G)G.mouse.down=false});
window.addEventListener('blur',()=>{if(G)G.mouse.down=false});
cvs.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&modalOpen()){e.preventDefault();closeAllModals();return}
 if(introOpen()||tutorialOpen()||modalOpen()||$('vIntro').classList.contains('open'))return;
 if(e.code==='KeyP'||e.code==='Escape'){e.preventDefault();if(!e.repeat)togglePause();return}
 if(gameBlocked()||e.target?.matches?.('input,textarea,select'))return;
 if(G.mode==='surv'&&(e.code==='Space'||e.code==='Enter')){
  e.preventDefault();if(!e.repeat&&!G.spawnQ.length&&!G.enemies.length)G.waveGo=true;
 }
 if(G.mode==='order'){
  const choice=BAR.find(([k,key])=>key===e.key&&UNLOCKED[k]());
  if(choice&&!e.repeat){G.sel=choice[0];renderBuildbar()}
  if(e.code==='Enter'&&G.phase==='build'){e.preventDefault();if(!e.repeat)igniteFuse()}
 }
 if(e.code==='KeyF'&&!e.repeat){e.preventDefault();throwFw()}
});
/* ===== КНОПКИ ===== */
$('btnPause').onclick=togglePause;
/* две независимые галочки: полигон и заказы */
function syncAutoUI(){
 const isOrder=G&&G.mode==='order';
 $('chkAuto').checked=!!(isOrder?G.autoW:SV.autoPoly);
}
$('chkAuto').onchange=()=>{
 if(G&&G.mode==='order'){G.autoW=$('chkAuto').checked?1:0;toast('Авто-волны: '+(G.autoW?'вкл':'выкл')+' · действует только на этот заказ')}
 else{SV.autoPoly=$('chkAuto').checked?1:0;persist();toast('Авто-волны: '+(SV.autoPoly?'вкл':'выкл')+' · действует на полигоне')}
};
/* справка «?» — как играть в заказ */
$('btnHelp').onclick=()=>{
 if(introOpen()||$('vIntro').classList.contains('open'))return;
 beep(520,0.08,'triangle',0.04);
 drawHelp();
 openModal('helpModal'); /* справка замораживает игру */
};
function drawHelp(){
 const c=$('helpCvs'),x=c.getContext('2d');
 const cw=c.width,ch=c.height;
 x.clearRect(0,0,cw,ch);
 x.fillStyle='#060a0e';x.fillRect(0,0,cw,ch);
 x.strokeStyle=rgba(C.gr,0.08);x.lineWidth=1;
 x.beginPath();
 for(let i=0;i<=cw;i+=20){x.moveTo(i,0);x.lineTo(i,ch)}
 for(let j=0;j<=ch;j+=20){x.moveTo(0,j);x.lineTo(cw,j)}
 x.stroke();
 /* путь вируса: пунктир от края к серверу */
 x.strokeStyle=rgba(C.rd,0.6);x.setLineDash([7,6]);x.lineWidth=2;
 x.beginPath();x.moveTo(40,150);x.quadraticCurveTo(240,60,440,150);x.quadraticCurveTo(560,190,640,165);x.stroke();
 x.setLineDash([]);
 x.fillStyle=C.rd;x.font='bold 12px monospace';x.textAlign='center';
 x.fillText('вирусы',40,130);
 x.beginPath();x.moveTo(36,140);x.lineTo(52,140);x.moveTo(44,132);x.lineTo(52,140);x.lineTo(44,148);x.closePath();x.fill();
 /* башни вдоль пути */
 function miniTower(cx2,cy2,col,label,kind){
  x.save();
  x.shadowColor=col;x.shadowBlur=10;
  x.fillStyle='rgba(18,36,50,0.95)';
  x.beginPath();x.arc(cx2,cy2,14,0,6.283);x.fill();
  x.restore();
  x.strokeStyle=col;x.lineWidth=2;
  x.beginPath();x.arc(cx2,cy2,14,0,6.283);x.stroke();
  x.save();x.translate(cx2,cy2);x.rotate(-0.5);
  x.fillStyle=col;x.fillRect(3,-2,13,4);
  if(kind==='emp'){x.strokeStyle=col;x.beginPath();x.arc(0,0,10,0,6.283);x.stroke()}
  x.restore();
  x.fillStyle=col;x.font='11px monospace';x.textAlign='center';
  x.fillText(label,cx2,cy2+30);
 }
 miniTower(170,96,C.cy,'сканер · 1');
 miniTower(300,72,C.pu,'ЭМИ · замедляет','emp');
 miniTower(430,110,C.am,'ракеты · по площади','rk');
 const sx=660,sy=165;
 /* брандмауэр: щит-кольцо вокруг сервера */
 x.strokeStyle=C.gr;x.lineWidth=3;x.globalAlpha=0.8;
 x.beginPath();x.arc(sx,sy,44,0,6.283);x.stroke();
 x.globalAlpha=1;
 x.fillStyle=C.gr;x.font='11px monospace';x.textAlign='center';
 x.fillText('брандмауэр · F — щит на цель',sx,sy+74);
 /* сервер с мордой */
 x.strokeStyle=C.cy;x.lineWidth=2;
 x.strokeRect(sx-20,sy-34,40,68);
 x.fillStyle='#0a2a3a';
 x.fillRect(sx-16,sy-26,32,10);x.fillRect(sx-16,sy+16,32,10);
 x.beginPath();x.arc(sx-6,sy,3,0,6.283);x.fill();
 x.beginPath();x.arc(sx+6,sy,3,0,6.283);x.fill();
 x.fillText('сервер — защищай',sx,sy+58);
 /* фазы и управление */
 x.textAlign='left';
 x.fillStyle=C.gr;x.font='bold 13px monospace';
 x.fillText('ФАЗА СТРОЙКИ (до 14с): ставь башни на пути — ЛКМ. Продать — ПКМ.',20,246);
 x.fillStyle=C.am;
 x.fillText('ВОЛНА: Enter или клик по пульсирующему серверу — начать сразу. Скорость ▲▼ вверху.',20,264);
 x.fillStyle='#7fae8e';
 x.fillText('Потерял все серверы — заказ провален. 1–5 — постройки, F — брандмауэр, P — пауза.',20,282,720);
 x.fillStyle=C.cy;
 x.fillText('ЦЕНЫ: каждая следующая башня того же типа дороже на 15%. Продал — цена откатилась.',20,300);
 x.fillStyle=C.pu;
 x.fillText('ОСОБЫЕ: троян грызёт башни · руткит скрыт · ЭМИ демаскирует · шифровальщик запирает сервер · майнер крадёт биты.',20,318,720);
}
$('btnResume').onclick=togglePause;
$('btnSnd').onclick=()=>{
 SndOn=!SndOn;
 $('btnSnd').textContent=SndOn?'🔊':'🔇';
 $('btnSnd').classList.toggle('off',!SndOn);
 if(SndOn)beep(520,0.06,'triangle',0.04); /* подтверждение слышно сразу */
};
$('btnMenu2').onclick=returnToPoly;
$('btnMenu3').onclick=returnToPoly;
$('btnRetry').onclick=()=>{
 beep(520,0.08,'triangle',0.04);
 if(retryMode==='next'){
  /* следующий заказ: свежий, уровнем не ниже только что выполненного */
  const next=makeOrder(Math.max(1+SV.ordersDone,lastStart.type==='order'?lastStart.order.tier+1:1));
  newOrder(next,false);
 }else if(lastStart.type==='order')newOrder(lastStart.order,true); /* повтор — оплата ×0.5 */
 else returnToPoly();
};

