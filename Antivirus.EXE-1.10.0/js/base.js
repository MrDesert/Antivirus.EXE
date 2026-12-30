'use strict';
/* палитра: те же цвета, что в :root в style.css; wh — белёсый, отдельной CSS-переменной нет */
const C={gr:'#6dff7c',cy:'#53e0ff',rd:'#ff5b6e',am:'#ffc24f',pu:'#b07cff',wh:'#dfe8ff'};
/* hex + альфа → строка rgba: rgba(C.gr,0.5) вместо 'rgba(109,255,124,0.5)' */
const rgba=(h,a)=>'rgba('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+','+a+')';
/* ===== БАЗА ===== */
const W=1000,H=640,CELL=20,GW=W/CELL,GH=H/CELL;
const cvs=document.getElementById('cvs'),ctx=cvs.getContext('2d');
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a);
const irnd=(a,b)=>Math.floor(rnd(a,b+1));
const hyp=(dx,dy)=>Math.sqrt(dx*dx+dy*dy);
const dst=(a,b)=>hyp(a.x-b.x,a.y-b.y);
const clamp=(v,a,b)=>v<a?a:(v>b?b:v);
const fmt=n=>Math.floor(n).toLocaleString('ru-RU');
function angDiff(a,b){let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d}

/* масштаб под экран */
function fit(){
 const s=Math.max(0.18,Math.min((innerWidth-24)/1000,(innerHeight-220)/640,1.6));
 cvs.style.width=(1000*s)+'px';cvs.style.height=(640*s)+'px';
 if(tutTargetEl&&!$('tutVeil').classList.contains('hidden'))
  tutShow(tutTargetEl,tutMsgText,tutNextCb);
}

