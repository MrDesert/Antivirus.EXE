'use strict';
/* ===== МИНИАТЮРЫ (иконки прокачек и башен) ===== */
function mkIcon(fn){
 const c=document.createElement('canvas');c.width=58;c.height=48;
 const x=c.getContext('2d');
 x.fillStyle='#0a1410';x.fillRect(0,0,58,48);
 x.strokeStyle='#2b4a38';x.strokeRect(0.5,0.5,57,47);
 x.lineWidth=2;x.lineCap='round';x.lineJoin='round';
 fn(x);return c;
}
/* корпус башни: единая рисовка для иконок R&D и панели постройки */
function towerGlyph(x,col,kind){
 x.strokeStyle=col;x.fillStyle='#122432';
 x.beginPath();x.arc(29,26,11,0,6.283);x.fill();x.stroke();
 x.save();x.translate(29,26);x.rotate(-0.6);
 x.fillStyle=col;x.fillRect(4,-2.5,14,5);
 if(kind==='scan'){x.beginPath();x.arc(23,0,3,0,6.283);x.fill()}
 if(kind==='rocket'){x.beginPath();x.moveTo(18,-5);x.lineTo(24,0);x.lineTo(18,5);x.closePath();x.fill()}
 if(kind==='emp'){
  x.strokeStyle=col;x.beginPath();x.arc(0,0,17,0,6.283);x.stroke();
  x.globalAlpha=0.45;x.beginPath();x.arc(0,0,23,0,6.283);x.stroke();x.globalAlpha=1;
 }
 x.restore();
}
function towerIcon(kind){
 return mkIcon(x=>{
  if(kind==='fw'){
   x.strokeStyle=TOWERS.fw.col;x.fillStyle=rgba(TOWERS.fw.col,0.25);
   x.beginPath();x.arc(29,24,15,0,6.283);x.fill();x.stroke();
   x.strokeStyle=rgba(TOWERS.fw.col,0.6);x.beginPath();x.arc(29,24,9,0,6.283);x.stroke();
   return;
  }
  towerGlyph(x,TOWERS[kind].col,kind);
 });
}
/* мини-иконки прокачек: 4 примитива — линия L, полигон P, круг O/F (обводка/заливка) */
function iconFor(key){
 return mkIcon(x=>{
  const L=(col,w,pts)=>{if(pts===undefined){pts=w;w=0}x.strokeStyle=col;if(w)x.lineWidth=w;x.beginPath();x.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.stroke()};
  const P=(col,pts)=>{x.fillStyle=col;x.beginPath();x.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)x.lineTo(pts[i],pts[i+1]);x.closePath();x.fill()};
  const O=(col,r,cx=29,cy=24)=>{x.strokeStyle=col;x.beginPath();x.arc(cx,cy,r,0,6.283);x.stroke()};
  const F=(col,r,cx=29,cy=24)=>{x.fillStyle=col;x.beginPath();x.arc(cx,cy,r,0,6.283);x.fill()};
  const core=r=>{O(C.gr,r);F('#0a2416',r)};
  switch(key){
   case 'cDmg':P(C.cy,[20,8,20,34,26,28,30,37,34,35,30,26,38,26]);L(C.am,[38,10,42,6]);L(C.am,[42,18,47,16]);break;
   case 'cRad':O(C.cy,14);L(C.cy,[29,6,29,12]);L(C.cy,[29,36,29,42]);L(C.cy,[11,24,17,24]);L(C.cy,[41,24,47,24]);break;
   case 'cSpd':P(C.cy,[32,8,22,25,29,25,25,40,37,22,30,22]);break;
   case 'turret':core(12);L(C.cy,3,[29,24,44,14]);break;
   case 'tDmg':core(10);L(C.cy,3,[29,24,42,16]);F(C.am,3.5,47,13);break;
   case 'tRate':core(10);L(C.cy,3,[29,24,42,16]);F(C.cy,2,46,13);F(C.cy,2,40,15);F(C.cy,2,34,17);break;
   case 'tRange':core(8);x.setLineDash([4,4]);O(C.cy,19);x.setLineDash([]);break;
   case 'drones':F(C.gr,4);for(const a of[0.5,3.6]){const dx=29+Math.cos(a)*15,dy=24+Math.sin(a)*15;x.save();x.translate(dx,dy);x.rotate(a);x.beginPath();x.moveTo(5,0);x.lineTo(-4,4);x.lineTo(-4,-4);x.closePath();x.fill();x.restore()};break;
   case 'coreHp':core(13);L('#4ade80',3,[29,16,29,32]);L('#4ade80',3,[21,24,37,24]);break;
   case 'coreRegen':L(C.gr,[10,26,20,26,24,14,30,36,34,26,48,26]);break;
   case 'fragMult':x.fillStyle=C.cy;x.font='bold 20px monospace';x.textAlign='center';x.fillText('{ }',29,30);x.fillStyle=C.gr;x.fillRect(12.5,10.5,3,3);x.fillRect(42.5,12.5,3,3);x.fillRect(38.5,36.5,3,3);break;
   case 'scan':towerGlyph(x,C.cy,'scan');break;
   case 'emp':towerGlyph(x,C.pu,'emp');break;
   case 'rocket':towerGlyph(x,C.am,'rocket');break;
   case 'firewall':case 'fwHp':case 'fwBurn':{const col=TOWERS.fw.col;O(col,15);F(rgba(col,0.25),14);O(col,9);if(key==='fwHp')L(col,2,[23,24,35,24]);if(key==='fwBurn')P(col,[29,9,22,25,29,36,36,25]);break;}
   case 'scanDmg':F(C.cy,3.5,18,19);F(C.cy,3.5,28,29);F(C.cy,3.5,38,19);L(C.cy,[12,10,46,10]);break;
   case 'scanRate':O(C.cy,12,29,26);L(C.cy,[29,26,38,18]);L(C.cy,[24,10,34,10]);break;
   case 'scanRange':x.setLineDash([4,3]);x.strokeStyle=C.cy;x.beginPath();x.arc(29,30,16,Math.PI*1.05,Math.PI*1.95);x.stroke();x.setLineDash([]);F(C.cy,4,29,30);break;
   case 'empDmg':P(C.pu,[32,8,22,25,29,25,25,40,37,22,30,22]);break;
   case 'empSlow':x.strokeStyle=C.pu;for(let i=0;i<3;i++){x.beginPath();x.arc(29,24,4+i*5,i,i+2.2);x.stroke()}break;
   case 'empRange':O(C.pu,7);x.globalAlpha=0.6;O(C.pu,13);x.globalAlpha=0.3;O(C.pu,19);x.globalAlpha=1;break;
   case 'rkDmg':P(C.am,[20,34,29,12,38,34]);x.strokeStyle=C.rd;for(let i=0;i<5;i++){const a=i/5*6.283;x.beginPath();x.moveTo(29+Math.cos(a)*8,20+Math.sin(a)*8);x.lineTo(29+Math.cos(a)*15,20+Math.sin(a)*15);x.stroke()}break;
   case 'rkAoE':O(C.am,4);x.globalAlpha=0.6;O(C.am,10);x.globalAlpha=0.3;O(C.am,16);x.globalAlpha=1;break;
   case 'rkRange':x.strokeStyle=C.am;x.setLineDash([3,4]);x.beginPath();x.moveTo(12,36);x.quadraticCurveTo(29,2,46,36);x.stroke();x.setLineDash([]);F(C.am,4,46,36);break;
   case 'gauss':L(C.wh,2.5,[12,36,46,14]);O(C.wh,6,15,39);L(C.am,0,[40,9,52,6]);L(C.am,0,[42,14,54,12]);break;
   case 'gDmg':P(C.wh,[32,8,22,25,29,25,25,40,37,22,30,22]);break;
   case 'gRate':L(C.wh,3,[22,10,22,38]);L(C.wh,3,[36,10,36,38]);F(C.wh,3,29,24);break;
   case 'gRange':x.setLineDash([4,3]);O(C.wh,16);x.setLineDash([]);L(C.wh,0,[29,10,29,38]);L(C.wh,0,[13,24,45,24]);F(C.wh,3,29,24);break;
   case 'wallHp':x.strokeStyle=C.gr;x.fillStyle=rgba(C.gr,0.2);x.beginPath();x.moveTo(29,8);x.lineTo(44,13);x.lineTo(44,26);x.quadraticCurveTo(44,38,29,42);x.quadraticCurveTo(14,38,14,26);x.lineTo(14,13);x.closePath();x.fill();x.stroke();break;
   case 'serverHp':x.strokeStyle=C.cy;x.lineWidth=2;x.strokeRect(16,10,26,28);x.fillStyle='#0a2a3a';x.fillRect(20,14,18,7);x.fillRect(20,26,18,7);L('#4ade80',2.5,[48,20,48,32]);L('#4ade80',2.5,[42,26,54,26]);break;
   case 'engineers':x.strokeStyle=C.am;x.lineWidth=3;x.beginPath();x.arc(22,18,7,0.7,5.4);x.stroke();L(C.am,3,[27,24,42,38]);break;
   case 'guard':x.strokeStyle=C.cy;x.lineWidth=2;x.strokeRect(21,16,16,18);x.fillStyle=C.gr;x.save();x.translate(44,12);x.rotate(0.6);x.beginPath();x.moveTo(6,0);x.lineTo(-4,4);x.lineTo(-4,-4);x.closePath();x.fill();x.restore();break;
   case 'startBits':P(C.am,[29,8,43,24,29,40,15,24]);break;
   case 'hold':x.strokeStyle=C.cy;x.lineWidth=2;x.strokeRect(14,6,20,30);L(C.cy,[24,6,24,18]);O(C.am,8,41,34);L(C.am,[41,34,41,28]);L(C.am,[41,34,46,34]);break;
   case 'staff':F(C.am,7,29,13);P(C.am,[17,42,29,24,41,42]);break;
   case 'stSpd':F(C.am,6,22,13);P(C.am,[12,40,22,24,32,40]);L(C.cy,2.5,[38,14,48,14]);L(C.cy,2.5,[36,22,46,22]);L(C.cy,2.5,[40,30,50,30]);break;
   case 'stDmg':F(C.am,6,20,13);P(C.am,[10,40,20,24,30,40]);P(C.rd,[32,8,22,25,29,25,25,40,37,22,30,22]);break;
   default:x.fillStyle='#7fae8e';x.font='16px monospace';x.textAlign='center';x.fillText('?',29,30);
  }
 });
}

/* ===== HUD / ДОК ===== */
/* мини-иконки верхней панели: той же рисовкой, что враги и серверы на поле */
const icoVirCtx=$('icoVir').getContext('2d');
const icoServCtx=$('icoServ').getContext('2d');
function drawVirIcon(n){
 const x=icoVirCtx;x.clearRect(0,0,32,32);
 x.save();x.translate(16,16);
 /* тело жучка — тот же шестиугольник из drawEnemyBody */
 x.shadowColor=C.gr;x.shadowBlur=8;x.fillStyle=C.gr;
 x.beginPath();
 for(let i=0;i<6;i++){const a=i/6*6.283+0.5;i?x.lineTo(Math.cos(a)*12,Math.sin(a)*12):x.moveTo(Math.cos(a)*12,Math.sin(a)*12)}
 x.closePath();x.fill();
 x.shadowBlur=0;
 x.fillStyle='#0a2a1a';x.font='bold 12px monospace';x.textAlign='center';x.textBaseline='middle';
 x.fillText(n>999?'999+':String(n),0,0.5); /* вместо лица — число */
 x.restore();
}
function drawServIcon(txt){
 const x=icoServCtx;x.clearRect(0,0,32,32);
 const col=txt.startsWith('0/')?C.rd:C.cy; /* потерян сервер — корпус красный */
 x.strokeStyle=col;x.lineWidth=1.5;
 x.strokeRect(5,3,22,26);
 x.fillStyle='#0a2a3a';x.fillRect(8,5,16,6);x.fillRect(8,21,16,6);
 x.fillStyle=col;x.font='bold 10px monospace';x.textAlign='center';x.textBaseline='middle';
 x.fillText(txt,16,16);
}
const icoWaveCtx=$('icoWave').getContext('2d');
function drawWaveIcon(txt){
 const x=icoWaveCtx;x.clearRect(0,0,32,32);
 /* волна: тройной гребень сигналом, зелёный со свечением */
 x.save();
 x.shadowColor=C.gr;x.shadowBlur=6;
 x.strokeStyle=C.gr;x.lineWidth=2;x.lineCap='round';
 x.beginPath();
 x.moveTo(3,23);
 x.quadraticCurveTo(7,17,11,23);
 x.quadraticCurveTo(15,29,19,23);
 x.quadraticCurveTo(23,17,27,23);
 x.stroke();
 x.restore();
 /* номер волны над гребнем */
 x.fillStyle=C.gr;
 x.font='bold '+(txt.length>3?10:13)+'px monospace';
 x.textAlign='center';x.textBaseline='middle';
 x.fillText(txt,16,11);
}
