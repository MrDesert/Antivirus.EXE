'use strict';
/* ===== СОСТОЯНИЕ ===== */
let G=null,SURV_STATE=null,lastStart={type:'surv'},retryMode='same';
const MODALS=['office','orderModal','shopModal','helpModal'];
const modalOpen=()=>MODALS.some(id=>$(id).classList.contains('open'));
const introOpen=()=>!$('intro').classList.contains('hidden');
const tutorialOpen=()=>!$('tutVeil').classList.contains('hidden');
const gameBlocked=()=>!G||G.paused||G.over||introOpen()||modalOpen()||tutorialOpen()||$('vIntro').classList.contains('open');
function baseGame(){return{mode:'',paused:false,over:false,t:0,
 enemies:[],bullets:[],parts:[],texts:[],buildings:[],servers:[],
 mouse:{x:W/2,y:H/2,down:false},clickT:0,holdT:0,holdLock:false,staff:null,speed:1,realT:0,autoW:0,
 banner:'',bannerT:0,shake:0,sel:null,joyT:0,saveT:3,
 core:null,spawns:[],flow:null,
 bits:0,wave:1,spawnQ:[],spawnT:0,waveGo:false,waveActive:false,
 order:null,tier:1,waves:0,waveNum:0,phase:'build',phaseT:0,
 drones:[],fwCd:0}}
function hideOverlays(){['pause','over'].forEach(id=>$(id).classList.add('hidden'))}
function banner(txt){if(G){G.banner=txt;G.bannerT=2.2;G.bannerDur=2.2}}

