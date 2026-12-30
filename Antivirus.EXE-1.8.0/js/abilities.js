'use strict';
const skills=[
 ['Сканирование',30,10,'Снимает маскировку'],['Очистка',60,0,'Урон всем врагам'],['Разгон',45,10,'Темп стрельбы +50%'],
 ['Изоляция',40,8,'Скорость врагов −60%'],['Копия',90,0,'Лечит живые серверы или ядро'],['Обновление',75,15,'Урон +40%']
];
const hotkeys=['Q','W','E','R','T','Y'];
const active=i=>G.t<(G.until?.[i]||0);
const haste=()=>active(2)?1.5:1;
function reveal(e){demask(e);e.visibleUntil=G.t+5}
function cast(i){
 const l=SV.skills[i]||0;
 if(gameBlocked()||!l||G.t<(G.ready?.[i]||0))return;
 const [name,cd,dur]=skills[i];
 G.ready??={};G.until??={};
 G.ready[i]=G.t+cd*(1-.025*(l-1));G.until[i]=G.t+dur+l-1;
 G.casts=(G.casts||0)+1;count('casts');
 if(i===0)G.enemies.forEach(reveal);
 if(i===1)for(const e of G.enemies)hurt(e,30+10*l,'wipe');
 if(i===4)for(const s of G.core?[G.core]:G.servers)if(s.hp>0)s.hp=Math.min(s.maxHp,s.hp+s.maxHp*(.25+.02*(l-1)));
 banner(name);beep(350+100*i,.28,'triangle',.05);G.flash=G.t+.55;
}
function hurt(e,d,k){
 if(e.hp<=0)return;
 if(e.type==='poly'&&e.phase===2&&k==='rocket')d*=.5;
 if(e.boss===4||e.boss===5){if(e.lastHit===k)d*=.65;e.lastHit=k}
 d*= (active(5)?1.4:1)*(1+.05*SV.stars);
 if(k==='turret'||k==='staff')d*=1+.12*level('hardware');
 const amount=Math.min(e.hp,d);
 count('dmg_'+k,amount);e.hp-=d;
 if(e.hp<=0)killEnemy(e);
}
window.addEventListener('keydown',e=>{const i=hotkeys.indexOf(e.code.slice(3));if(i>=0&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)cast(i)});
