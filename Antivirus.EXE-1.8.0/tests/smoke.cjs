const fs=require('fs'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas');
const html=fs.readFileSync('index.html','utf8'),ids={},storage=new Map();
class El{
 constructor(){this.width=1000;this.height=640;this.style={};this.dataset={};this.children=[];const s=new Set();this.classList={add:k=>s.add(k),remove:k=>s.delete(k),contains:k=>s.has(k),toggle:(k,v)=>v?s.add(k):s.delete(k)}}
 getContext(){return (this.can??=createCanvas(1000,640)).getContext('2d')}
 addEventListener(){} click(){if(!this.disabled)this.onclick?.()} appendChild(e){this.children.push(e)} set innerHTML(t){this.children=[]}
 querySelectorAll(){return this.children} querySelector(){return this.children[0]}scrollIntoView(){}getBoundingClientRect(){return {top:10,left:10,width:100,height:40,bottom:50,right:110}}
}
for(const [,id,attr] of html.matchAll(/id="([^"]+)"([^>]*)>/g)){ids[id]=new El();if(attr.includes('hidden'))ids[id].classList.add('hidden')}
let env={document:{getElementById:k=>ids[k],createElement:()=>new El(),addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},innerWidth:1280,innerHeight:900,requestAnimationFrame(){},addEventListener(){},performance,EventTarget,CustomEvent,console,structuredClone,confirm:()=>true,Audio:class{pause(){}},setTimeout(){},clearTimeout(){},assert:require('node:assert/strict')};
env.window=env;vm.createContext(env);
storage.set('antivirus_studio_v2',JSON.stringify({money:129,rd:{scan:1},tut:5}));
for(const [,f]of html.matchAll(/src="(js\/[^"]+)"/g))vm.runInContext(fs.readFileSync(f,'utf8'),env,{filename:f});
vm.runInContext(`
loop(60);assert.equal(SV.money,129);$('btnIntroGo').click();assert(!gameBlocked());drawHelp();draw();refreshConsole();
for(let i=0;i<7;i++){office(i);assert($('content').children.length);closeAllModals()}
SV.frags=10000;SV.money=10000;office(1);for(const a of $('content').children.slice())a.children.at(-1).click();closeAllModals();
for(let i=0;i<6;i++){cast(i);assert(G.ready[i]>0)}assert.equal(G.casts,6);cast(0);assert.equal(G.casts,6);
for(const u of RDUP)SV.rd[u.k]=u.max;
SV.seen=Object.fromEntries(Object.keys(VIRS).map(k=>[k,1]));
for(let tier=1;tier<=20;tier++){
 const o=makeOrder(tier);newOrder(o);assert(UNLOCKED.scan());assert(!o.ban||!UNLOCKED[o.ban]());assert(!o.damage||G.servers[0].hp<G.servers[0].maxHp);
 G.bits=10000;for(const [k]of BAR)if(UNLOCKED[k]()){G.sel=k;for(let x=50;x<990;x+=55)if(canPlace(x,50)){tryBuild(x,50);break}}
 assert(G.buildings.length>=4);startOrderWave();G.spawnQ=[];
 for(const type of Object.keys(VIRS))spawnEnemy(type,110+Math.random()*710,150,1,null,250);
 for(let i=0;i<450&&!G.over;i++){updateGame(.016);if(i%150===0){draw();drawStatus();updHud()}}
 assert(Number.isFinite(G.bits));assert(G.enemies.every(e=>Number.isFinite(e.hp+e.x+e.y)));
 finishOrder(true);let paid=SV.money;finishOrder(true);assert.equal(SV.money,paid);returnToPoly();assert(G.core);
}
newOrder(makeOrder(3));G.phase="run";G.waveNum=G.waves;G.enemies=[];G.spawnQ=[];updateGame(.016);assert(G.over);returnToPoly();newOrder(makeOrder(1));G.servers[0].hp=0;updateGame(.016);assert(G.over);assert.equal(SV.stats.losses,1);returnToPoly();
SV.rep=250;savePoly();assert(loadPolySnap().core);const total=SV.total.wins;prestige();assert.equal(SV.stars,2);assert.equal(SV.total.wins,total);assert.equal(SV.money,0);assert.equal(SV.rep,0);assert(SV.rd.scan);
console.log('PASS',total,'wins',SV.total.kills,'kills');
`,env);
