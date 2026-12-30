'use strict';
function spawnParts(x,y,col,n){
 n=Math.round(n*(SV.options.fx??1));for(let i=0;i<n;i++){
  if(G.parts.length>220)G.parts.shift();
  const a=rnd(0,6.28),s=rnd(20,90);
  G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(0.3,0.7),col});
 }
}
function updParts(dt){
 for(const p of G.parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=0.94;p.vy*=0.94}
 G.parts=G.parts.filter(p=>p.life>0);
}
function addText(x,y,txt,col){
 if(G.texts.length>30)G.texts.shift();
 G.texts.push({x,y,txt,col,life:0.9});
}
function updTexts(dt){
 for(const t of G.texts){t.life-=dt;t.y-=28*dt}
 G.texts=G.texts.filter(t=>t.life>0);
}

