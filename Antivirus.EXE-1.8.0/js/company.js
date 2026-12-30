'use strict';
const clients=['Домашний ПК','Малый бизнес','Игровой клуб','Магазин','Банк','IT-корпорация','Дата-центр','Госорганизация','Лаборатория'];
const ranks=[0,20,60,120,220,360,540,760,1000];
const projects={
 slots:['Рабочее место','+1 место для специалиста',150,5],
 analyst:['Аналитик','+20% фрагментов',160,1],
 engineer:['Инженер','+2 HP ядра/с',200,1],
 coder:['Программист','−10% стоимости R&D',240,1],
 admin:['Администратор','+30% темпа оператора и турели',300,1],
 manager:['Менеджер','+15% оплаты',320,1],
 hardware:['Оборудование','+12% урона оператора и турели',100,8],
 advance:['Предоплата','+20 бит на старте',120,5],
 bonus:['Переговоры','+5 п.п. премии за задание',180,4],
 market:['Контракты','+1 предложение',200,3],
 radar:['Радар','Разоблачает руткиты каждые 12/9/6 с',70,3],
 auto:['Автозащита','Автоудар по ближайшему к ядру врагу каждые 2/1/0,67 с',60,3]
};
const team=['analyst','engineer','coder','admin','manager'];
function initProfile(){
 const raw=JSON.parse(localStorage.getItem(SKEY)||'null')||{};
 const clean=o=>Object.fromEntries(Object.entries(o||{}).filter(([k,v])=>Number.isFinite(v)&&v>=0));
 SV.carry=clean(raw).carry||0;SV.version=3; SV.company=clean(raw.company);SV.skills=clean(raw.skills);
 SV.stats=clean(raw.stats);SV.total=clean(raw.total);SV.options=clean(raw.options);
 SV.rep=clean(raw).rep||0;SV.stars=clean(raw).stars||0;
 SV.badges=clean(raw.badges);
 for(const key of ['sound','music','fx'])if(key in SV.options)SV.options[key]=clamp(SV.options[key],0,1);
 for(const k in SV.skills)SV.skills[k]=clamp(Math.floor(SV.skills[k]),0,11);
 SV.total.best=Math.max(SV.total.best||0,SV.bestWave);SV.stats.best=SV.bestWave;
}
try{initProfile()}catch{Object.assign(SV,{version:3,company:{},skills:{},stats:{},total:{},options:{},rep:0,stars:0,badges:{}})}
const level=k=>Math.min(projects[k][3],SV.company[k]||0);
const events=new EventTarget();
function count(key,n=1){events.dispatchEvent(new CustomEvent('stat',{detail:{key,n}}))}
events.addEventListener('stat',({detail:{key,n}})=>{for(const s of [SV.stats,SV.total])s[key]=(s[key]||0)+n});
const tasks=['Все серверы целы (живы)','Без потери построек','Без способностей','Уложиться в норматив','Осталось ≥90% HP','Потратить ≤ стартового бюджета'];
const rates=[25,20,30,15,35,25];
function terms(tier){
 const rank=ranks.filter(v=>SV.rep>=v).length-1;
 const client=Math.min(rank,tier-1);
 const choices=BAR.map(([k])=>k).filter(k=>k!=='scan'&&UNLOCKED[k]());
 const mods=tier<2?[]:['limit','damage','hidden','sides',...(choices.length?['ban']:[])];
 const rules=[];
 while(mods.length&&rules.length<Math.min(3,1+Math.floor(tier/6)))rules.push(mods.splice(irnd(0,mods.length-1),1)[0]);
 const feasible=[0,1,2,3,5];
 if(!rules.includes('damage')||SV.rd.engineers||SV.skills[4])feasible.push(4);
 return {client,limit:rules.includes('limit')?8+Math.ceil(tier/2):0,ban:rules.includes('ban')?choices[irnd(0,choices.length-1)]:'',
 damage:rules.includes('damage'),hidden:rules.includes('hidden'),sides:rules.includes('sides'),task:tier===1?0:feasible[irnd(0,feasible.length-1)],weight:rules.length};
}
function contract(o){
 const pool=['bug',...Object.keys(ENEMY_TIER).filter(k=>o.tier>=ENEMY_TIER[k])];
 return [clients[o.client],o.limit&&'Лимит '+o.limit,o.ban&&'Запрет — '+TOWERS[o.ban].n,o.damage&&'Старт с 65% HP',o.sides&&'Два фронта',o.hidden?'Состав скрыт':pool.map(k=>VIRS[k].n).join(', '),tasks[o.task]+' (+'+(rates[o.task]+5*level('bonus'))+'%)'].filter(Boolean).join(' · ');
}
function reward(win,hp,par){
 const o=G.order;
 const ok=win&&[G.servers.every(s=>s.hp>0),!G.lost,!G.casts,G.realT<=par,hp>=.9,G.spent<=G.budget][o.task];
 return ok?Math.round(o.basePay*(rates[o.task]+5*level('bonus'))/100):0;
}
const medals=[
 ['Первый заказ',s=>s.wins],['Чистая система',s=>s.kills>=1000],['Миллионер',s=>s.money>=1e6],
 ['На автопилоте',s=>s.idle>=10],['Без царапин',s=>s.perfect],['Вся команда',()=>team.every(level)&&staffHired()],
 ['Нулевой день',s=>s.zero],['Новое поколение',s=>s.cycles]
];
function awards(){medals.forEach(([name,test],i)=>{if(!SV.badges[i]&&test(SV.total)){SV.badges[i]=1;toast('Достижение · '+name);persist()}})}
function prestige(){
 if(G.mode!=='surv'||SV.rep<100||!confirm('Сбросить компанию, репутацию, деньги, исследования, способности и полигон? Останутся общая статистика, достижения, настройки, справочник и звёзды.'))return;
 count('cycles');const {total,options,seen,badges}=SV;
 const stars=SV.stars+Math.floor(SV.rep/100);
 SV={...structuredClone(DEF),total,options,seen,badges,stars,version:3,rep:0,stats:{},company:{},skills:{},tut:5};
 SV.rd.scan=1;offers=null;SURV_STATE=null;pendingIntros=[];closeAllModals();newSurvival();enterPolyUI();savePoly();awards();
}
