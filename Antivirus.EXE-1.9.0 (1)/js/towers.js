'use strict';
function throwFw(){
 if(gameBlocked())return;
 const m=G.mouse,cand=[];
 if(G.mode==='surv')cand.push(G.core);
 else{
  for(const s of G.servers)if(s.hp>0)cand.push(s);
  for(const b of G.buildings)cand.push(b);
 }
 let best=null,bd=90;
 for(const t of cand){
  const x=t.x!==undefined?t.x:(t.cx+0.5)*CELL,y=t.y!==undefined?t.y:(t.cy+0.5)*CELL;
  const d=hyp(m.x-x,m.y-y);
  if(d<bd){bd=d;best=t}
 }
 if(!best){toast('Наведись на сервер, ядро или башню');return}
 best.fwN=Number.isFinite(best.fwN)?best.fwN:0;
 best.fwHp=Number.isFinite(best.fwHp)?best.fwHp:0;
 if(best.fwN>=10){toast('Максимум 10 слоёв на одной цели');return}
 if(G.fwCd>0){toast('Перезарядка: '+Math.ceil(G.fwCd)+'с');return}
 if(G.mode==='order'){
  const cost=Math.round(SHIELD_COST*Math.pow(1.15,best.fwN));
  if(G.bits<cost){toast('Не хватает бит: нужно ◆'+cost);return}
  G.bits-=cost;G.spent+=cost;renderBuildbar();
 }
 best.fwN++;best.fwHp=(best.fwHp||0)+wallHpV();
 G.fwCd=2;
 beep(440,0.1,'triangle',0.04);
}
function killBuilding(b){
 const i=G.buildings.indexOf(b);
 if(i<0)return;
 G.lost=true;b.hp=0;G.buildings.splice(i,1);
 renderBuildbar();
 spawnParts(b.x,b.y,C.rd,14);
 computeFlow();
 beep(100,0.25,'sawtooth',0.05);
}
function killServer(s){
 s.hp=0;
 const x=(s.cx+0.5)*CELL,y=(s.cy+0.5)*CELL;
 spawnParts(x,y,C.rd,30);
 toast('Сервер потерян!');
 computeFlow();
 beep(70,0.4,'sawtooth',0.06);
}
function orderTowers(dt){
 for(const b of G.buildings){
  if(b.off>G.t)continue;
  if(b.kind==='fw'){
   const burn=4*SV.rd.fwBurn;
   if(burn>0)for(const e of G.enemies)if(e.hp>0&&dst(e,b)<FW_BURN_RANGE+e.r){hurt(e,burn*dt,'fw')}
   continue;
  }
  const T=TOWERS[b.kind];
  b.cd-=dt*haste();
  if(b.cd<=0){
   const t=nearestEnemy(b.x,b.y,T.range(),b.kind==='emp');
   if(t){
    const want=Math.atan2(t.y-b.y,t.x-b.x);
    let aimed=true;
    if(T.turn){ /* гаусс: ствол доворачивается медленно, стреляет только когда навёлся */
     const diff=angDiff(want,b.ang||0),mx=T.turn()*dt;
     b.ang=(b.ang||0)+clamp(diff,-mx,mx);
     aimed=Math.abs(angDiff(want,b.ang))<0.06;
    }else b.ang=want;
    if(aimed){
     b.cd=1/T.rate();
     if(b.kind==='rocket'){
      G.bullets.push({kind:'rocket',tw:'rocket',x:b.x,y:b.y,tx:t.x,ty:t.y,spd:230,dmg:T.dmg(),aoe:T.aoe(),life:2.5,col:T.col});
     }else if(b.kind==='gauss'){
      G.bullets.push({x:b.x,y:b.y,tgt:t,a:b.ang,spd:520,dmg:T.dmg(),tw:'gauss',life:2.0,col:T.col});
     }else{
      const isEmp=b.kind==='emp';
      G.bullets.push({x:b.x,y:b.y,tgt:t,a:Math.atan2(t.y-b.y,t.x-b.x),spd:360,dmg:T.dmg(),tw:b.kind,
       slow:isEmp,slowDur:isEmp?T.slow():0,life:1.5,col:T.col});
     }
     beep(({gauss:140,rocket:300,emp:620,scan:900})[b.kind],b.kind==='gauss'?0.18:0.05,'square',0.012);
    }else b.cd=0.05; /* ещё доворачиваемся */
   }else b.cd=0.12;
  }
 }
}
function canPlace(mx,my){
 if(!Number.isFinite(mx)||!Number.isFinite(my)||mx<50||mx>W-30||my<30||my>H-30)return false;
 for(const s of G.servers){
  if(s.hp<=0)continue;
  if(hyp(mx-(s.cx+0.5)*CELL,my-(s.cy+0.5)*CELL)<s.hitR+45)return false;
 }
 for(const b of G.buildings)if(hyp(mx-b.x,my-b.y)<48)return false;
 return true;
}
function tryBuild(mx,my){
 if(gameBlocked()||G.mode!=='order')return;
 if(G.order.limit&&G.buildings.length>=G.order.limit){toast("Достигнут лимит построек");return}
 const k=G.sel;if(!k||!UNLOCKED[k]?.())return;
 const T=TOWERS[k],cost=towerCost(k);
 if(G.bits<cost){toast('Не хватает бит: нужно ◆'+cost);return}
 if(!canPlace(mx,my)){toast('Здесь строить нельзя');return}
 G.bits-=cost;G.spent+=cost;
 const hp=k==='fw'?fwHpV():T.hp;
 count("built_"+k);G.buildings.push({kind:k,x:mx,y:my,hp,maxHp:hp,cd:0,ang:0,paid:cost,fwN:0,fwHp:0});
 computeFlow();
 renderBuildbar(); /* цены на панели — по новой */
 beep(520,0.08,'triangle',0.04);
}
function sellAt(mx,my){
 if(gameBlocked()||G.mode!=='order')return;
 let best=null,bd=28;
 for(const b of G.buildings){const d=hyp(mx-b.x,my-b.y);if(d<bd){bd=d;best=b}}
 if(!best)return;
 best.hp=0;G.buildings.splice(G.buildings.indexOf(best),1);
 const back=Math.floor((best.paid||TOWERS[best.kind].cost)*0.5);
 G.bits+=back;
 computeFlow();
 renderBuildbar(); /* цена откатилась — панель показывает актуальную */
 toast('Продано: +◆'+back);
 beep(300,0.1,'triangle',0.03);
}
