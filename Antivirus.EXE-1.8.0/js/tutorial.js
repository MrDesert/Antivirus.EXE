'use strict';
/* ===== ОБУЧЕНИЕ: световое пятно ===== */
let tutAllowRect=null,tutNextCb=null,tutTargetEl=null,tutMsgText='';
function tutShow(target,msgText,cb){
 const el=typeof target==='string'?$(target):target;
 if(!el)return;
 el.scrollIntoView({block:'nearest',inline:'nearest'});
 if(G)G.mouse.down=false;
 tutTargetEl=el;tutMsgText=msgText;
 const r=el.getBoundingClientRect();
 const pad=14,hole=$('tutHole');
 hole.style.left=(r.left-pad)+'px';hole.style.top=(r.top-pad)+'px';
 hole.style.width=(r.width+pad*2)+'px';hole.style.height=(r.height+pad*2)+'px';
 $('tutVeil').classList.remove('hidden');
 const m=$('tutMsg');
 m.textContent=msgText;
 const mw=m.offsetWidth||300,mh=m.offsetHeight||60;
 let mx=clamp(r.left+r.width/2-mw/2,8,innerWidth-mw-8);
 let my=r.bottom+18;
 if(my+mh>innerHeight-8)my=r.top-mh-18;
 m.style.left=mx+'px';m.style.top=my+'px';
 tutAllowRect=r;tutNextCb=cb||null;
}
function tutHide(){$('tutVeil').classList.add('hidden');tutAllowRect=null;tutNextCb=null;tutTargetEl=null;tutMsgText=''}
function tutHit(x,y){
 const r=tutAllowRect;
 return r&&x>=r.left-10&&x<=r.right+10&&y>=r.top-10&&y<=r.bottom+10;
}
/* перехват ЛЮБОГО клика: вне пятна — глушим, внутри — снимаем занавес и выполняем шаг */
document.addEventListener('mousedown',e=>{
 if($('tutVeil').classList.contains('hidden'))return;
 const ok=tutHit(e.clientX,e.clientY);
 if(ok){const cb=tutNextCb;tutHide();if(cb)cb()}
 suppressTutorialClick=true;setTimeout(()=>{suppressTutorialClick=false},500);
 e.preventDefault();e.stopPropagation();
},true);
/* Не пропускаем завершающий click после перехваченного mousedown. */
let suppressTutorialClick=false;
document.addEventListener('click',e=>{if(suppressTutorialClick&&e.isTrusted){suppressTutorialClick=false;e.preventDefault();e.stopImmediatePropagation()}},true);
/* клавиатура под занавесом мертва */
document.addEventListener('keydown',e=>{
 if($('tutVeil').classList.contains('hidden'))return;
 e.preventDefault();e.stopPropagation();
},true);
function tutStep(){
 if(SV.tut===0){
  $('hint').textContent='▶ ПРОБЕЛ — запусти первую волну на полигоне. Кликай по вирусам!';
  if(!G.waveActive)banner('ОБУЧЕНИЕ · ПРОБЕЛ — ВОЛНА 1');
 }else if(SV.tut===1){
  const btn=document.querySelector('#dockTabs button[data-t="res"]');
  if(!btn)return;
  tutShow(btn,'Первая волна отбита — фрагменты {} уже в кармане! Открой R&D. Кликни!',()=>{
   btn.click();
   if(SV.rd.scan>0){closeShopModal();SV.tut=2;persist();tutStep();return}
   const ib=$('mShopBody').querySelector('.sitem[data-k="scan"] button');
   if(ib)tutShow(ib,'Сканер-пулемёт — базовая башня для заказов. Покупай!',()=>ib.click());
  });
 }else if(SV.tut===2){
  const btn=document.querySelector('#dockTabs button[data-t="orders"]');
  if(!btn)return;
  tutShow(btn,'Со сканером пора в дело! Кнопка ЗАКАЗЫ — тут берут работу. Кликни!',()=>{
   openOrderModal();
   const take=$('modalOrderRow').querySelector('button');
   if(take)tutShow(take,'Первый заказ. Жми «Взять заказ» — отправляемся!',()=>take.click());
  });
 }else if(SV.tut===4){
  const btn=document.querySelector('#dockTabs button[data-t="corp"]');
  if(!btn)return;
  tutShow(btn,'Заказ завершён! Деньги тратим в магазине ПОЛИГОН. Кликни!',()=>{
   btn.click();
   if(SV.co.staff>0){SV.tut=5;persist();closeShopModal();toast('Обучение пройдено!');return}
   const ib=$('mShopBody').querySelector('.sitem[data-k="staff"] button');
   if(ib)tutShow(ib,'Сотрудник-курсор: сам находит вирусы и лупит их. Найми его!',()=>ib.click());
  });
 }
}
function tutOrderStep(){
 if(SV.tut!==3||!G||G.mode!=='order')return;
 const btn=$('buildbar').querySelector('button');
 if(!btn)return;
 tutShow(btn,'Фаза стройки: это панель постройки. Выбери Сканер-пулемёт — кликни по карточке!',()=>{
  G.sel='scan';renderBuildbar();$('hint').textContent='Теперь ЛКМ на поле — поставь башню на пути вирусов, между краем и сервером.';
 });
}

