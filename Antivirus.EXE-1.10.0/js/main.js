'use strict';
/* ===== ЦИКЛ ===== */
let last=0;
function updateGame(dt){
 G.t+=dt;tickThreats(dt);
 if(G.bannerT>0)G.bannerT-=dt;
 if(G.fwCd>0)G.fwCd-=dt;
 if(G.joyT>0)G.joyT-=dt;
 updParts(dt);updTexts(dt);
 if(G.mode==='surv')survUpdate(dt);else orderUpdate(dt);
 if(!G.over)splitPass();introPass();G.enemies=G.enemies.filter(e=>e.hp>0);
 separate();
}
function loop(ts){
 const dt=Math.min(0.033,(ts-last)/1000||0);
 last=ts;
 if(!gameBlocked()){
  const gdt=dt*(G.speed||1);
  const steps=Math.max(1,Math.ceil(gdt/0.0167));
  count("seconds",dt);if(G.mode==='order')G.realT+=dt;
  for(let i=0;i<steps&&!gameBlocked();i++)updateGame(gdt/steps);
  if(G.mode==='surv'){
   G.saveT-=dt;if(G.saveT<=0){G.saveT=5;savePoly()}
  }else if(!G.over)refreshBuildbar();
 }
 showNextIntro();
 updHud();draw();drawStatus();refreshConsole();
 requestAnimationFrame(loop);
}

/* ===== СТАРТ: восстановление полигона ===== */
addEventListener('resize',fit);fit();
(function(){
 if(!restorePoly(loadPolySnap()))newSurvival();
 enterPolyUI();
 // Если заказ прерван перезагрузкой, разрешить его взять заново.
 if(SV.tut===3){SV.tut=2;persist()}
 if(SV.tut===1&&SV.rd.scan)SV.tut=2;
 if(SV.tut===4&&staffHired())SV.tut=5;
 // В старых сохранениях возможна незавершённая покупка обучения.
 if(SV.tut===1&&!SV.rd.scan)SV.frags=Math.max(SV.frags,costOf(RDUP.find(u=>u.k==='scan'),0));
 if(SV.tut===4&&!staffHired())SV.money=Math.max(SV.money,staffCost());
 persist();
 showIntro();
 requestAnimationFrame(loop);
})();
