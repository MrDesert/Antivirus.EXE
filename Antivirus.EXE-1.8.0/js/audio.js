'use strict';
/* ===== ЗВУК / ТОСТ ===== */
let AC=null,SndOn=true;
function beep(f,d,type,vol){
 if(!SndOn||SV.options.sound===0)return;
 try{
  if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();
  if(AC.state==='suspended')AC.resume().catch(()=>{});
  const o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'square';o.frequency.value=f;g.gain.value=(vol||0.04)*(SV.options.sound??.7);
  o.connect(g);g.connect(AC.destination);
  o.start();g.gain.exponentialRampToValueAtTime(0.0001,AC.currentTime+d);
  o.stop(AC.currentTime+d);
 }catch(e){}
}
let toastT=null;
function toast(msg){
 const t=$('toast');t.textContent=msg;t.style.opacity=1;
 clearTimeout(toastT);toastT=setTimeout(()=>{t.style.opacity=0},1600);
}
/* цвета салюта: взрыв таймера и салют за отбитую волну */
const SALUT=[C.gr,C.am,C.rd,C.wh];

