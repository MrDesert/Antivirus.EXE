'use strict';
for(const [group,upgrades] of [[SV.co,COUP],[SV.rd,RDUP]])for(const u of upgrades)group[u.k]=clamp(group[u.k]||0,0,u.max);
const costOf=(u,l)=>Math.round(u.base*Math.pow(u.m,l));
const clickDmg=()=>6+4*SV.co.cDmg;
const clickRad=()=>7*SV.co.cRad;
const holdTime=()=>0.6*SV.co.hold;
const staffHired=()=>SV.co.staff>0;
const stSpdV=()=>70+25*SV.co.stSpd;
const stDmgV=()=>5+3*SV.co.stDmg;
const clickCd=()=>Math.max(0.08,0.30-0.025*SV.co.cSpd);
const turretDmg=()=>8+5*SV.co.tDmg;
const turretRate=()=>1.2+0.3*SV.co.tRate;
const turretRange=()=>150+25*SV.co.tRange;
const droneCount=()=>SV.co.drones;
const coreMax=()=>120+50*SV.co.coreHp;
const coreRegen=()=>1.5*SV.co.coreRegen+2*level("engineer");
const fragMult=()=>1+0.15*SV.co.fragMult+.2*level("analyst")+.05*SV.stars;
const wallHpV=()=>150+50*SV.rd.wallHp;
const fwHpV=()=>150+50*SV.rd.fwHp;
const serverMax=()=>150+60*SV.rd.serverHp;
const repairV=()=>1.5*SV.rd.engineers;
const guardCount=()=>SV.rd.guard;
const startBitsV=()=>60+40*SV.rd.startBits;
const staffCost=()=>COUP.find(u=>u.k==='staff').base; /* 120 — цель добора */

/* ===== БАШНИ ===== */
const UNLOCKED={scan:()=>SV.rd.scan>0,emp:()=>SV.rd.emp>0,rocket:()=>SV.rd.rocket>0,gauss:()=>SV.rd.gauss>0,fw:()=>SV.rd.firewall>0};
for(const k in UNLOCKED){const unlocked=UNLOCKED[k];UNLOCKED[k]=()=>unlocked()&&G?.order?.ban!==k}
const BAR=[['scan','1'],['emp','2'],['rocket','3'],['fw','4'],['gauss','5']];
/* цена башни растёт на 15% за каждую живую башню того же типа на поле */
const towerCost=k=>Math.round(TOWERS[k].cost*Math.pow(1.15,G.buildings.filter(b=>b.kind===k).length));

