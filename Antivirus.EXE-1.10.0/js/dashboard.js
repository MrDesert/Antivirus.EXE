'use strict';
const pages=['Компания','Способности','Статистика','Достижения','Справочник','Настройки','Перерождение'];
function button(parent,label,action,locked=false){
 const el=document.createElement('button');el.textContent=label;el.onclick=action;el.disabled=locked;parent.appendChild(el);return el;
}
function card(title,body,wide=false){
 const a=document.createElement('article'),h=document.createElement('b'),p=document.createElement('div');
 if(wide)a.className='wide';h.textContent=title;p.textContent=body;a.appendChild(h);a.appendChild(p);$('content').appendChild(a);return a;
}
function office(i=0){
 if(introOpen()||tutorialOpen()||$('vIntro').classList.contains('open')||G.over)return;
 const home=G.mode==='surv';
 if(!home&&[0,1,6].includes(i))i=2;
 openModal('office');$('officeTitle').textContent=pages[i]+' · ₽ '+fmt(SV.money)+' · {} '+fmt(SV.frags);
 $('sections').innerHTML='';$('content').innerHTML='';
 pages.forEach((v,j)=>{if(home||![0,1,6].includes(j))button($('sections'),v,()=>office(j)).className=i===j?'chosen':''});
 const buy=(a,w,c,fn,blocked=false)=>button(a,(w==='money'?'₽ ':'{} ')+fmt(c),()=>{
  if(SV[w]<c||blocked)return;offers=null;SV[w]-=c;fn();savePoly();beep(680,.13);office(i)
 },blocked||SV[w]<c);
 if(i===0){
  const seats=team.filter(level).length;
  card('Репутация '+SV.rep+' · '+clients[ranks.filter(n=>SV.rep>=n).length-1],
  'Специалисты '+seats+'/'+level('slots')+'. Оператор нанимается отдельно на полигоне. '+(ranks.some(n=>n>SV.rep)?'Следующий клиент при '+ranks.find(n=>n>SV.rep)+' репутации.':''),true);
  for(const [k,[name,desc,price,max]] of Object.entries(projects)){
   const l=level(k),blocked=team.includes(k)&&seats>=level('slots');
   const a=card(name+' · '+l+'/'+max,desc+(blocked&&!l?' · Нужно рабочее место':''));
   projectArt(a,k,l,max);if(l<max)buy(a,['radar','auto'].includes(k)?'frags':'money',Math.round(price*1.6**l),()=>SV.company[k]=l+1,blocked);
  }
 }
 if(i===1)skills.forEach(([n,cd,dur,desc],j)=>{
  const l=SV.skills[j]||0,bonus=Math.max(0,l-1);
  const a=card(hotkeys[j]+' · '+n+' · '+l+'/11',desc+' · '+(dur?(dur+bonus)+' с':j===1?(40+bonus*10)+' HP':(25+2*bonus)+'%')+' · откат '+(cd*(1-.025*bonus)).toFixed(1)+' с');
  const img=document.createElement('img');img.src=skillArt(j);img.className='skill-art';img.alt='';a.appendChild(img);
  if(l<11)buy(a,'frags',Math.round((25+j*9)*1.45**l),()=>SV.skills[j]=l+1);
 });
 if(i===2){
  const lines=(s,keys)=>Object.entries(keys).map(([k,v])=>v+' '+fmt(s[k]||0)).join(' · ');
  for(const [title,s] of [['Текущий цикл',SV.stats],['За всё время',SV.total]]){
   card(title,lines(s,{seconds:'Секунд',wins:'Побед',losses:'Поражений',kills:'Уничтожено',casts:'Активаций',money:'₽',frags:'{}',cycles:'Перерождений',best:'Рекорд'}),true);
   card('Вирусы',lines(s,Object.fromEntries(Object.entries(VIRS).map(([k,v])=>['kill_'+k,v.n]))));
   card('Урон',lines(s,Object.fromEntries([...BAR.map(([k])=>['dmg_'+k,TOWERS[k].n]),...Object.entries({dmg_click:'Клик',dmg_staff:'Оператор',dmg_auto:'Авто',dmg_wipe:'Очистка',dmg_drone:'Дрон',dmg_turret:'Турель'})])));
  }
 }
 if(i===3){card('Коллекция достижений · '+medals.filter((_,j)=>SV.badges[j]).length+'/'+medals.length,'Выполняйте задачи и открывайте награды.',true);medals.forEach(([name],j)=>medalCard(name,j))}
 if(i===4){
  card('Боевые команды','Q W E R T Y — открытые способности. F — щит, 1–5 — постройки. При блокировке башни над ней появляется обратный отсчёт. Жёлтое кольцо отмечает усиление ботнетом.',true);
  const a=card('Первые шаги','Пробел запускает волну. Кликайте по вирусам. Купите сканер в R&D, возьмите заказ и защитите сервер. Нанимайте оператора за рубли, развивайте компанию и открывайте способности за фрагменты.',true);
  button(a,'Открыть справку',()=>{closeAllModals();drawHelp();openModal('helpModal')});
  button(a,'Повторить обучение на полигоне',()=>{
   closeAllModals();G.paused=false;hideOverlays();SV.tut=0;persist();tutStep()
  },!home||G.waveActive||SV.tut!==5);
  for(const [k,key] of BAR){const t=TOWERS[k];card(key+' · '+t.n,'◆ '+t.cost+' · '+(t.range?t.dmg()+' урона · '+t.range()+' px · '+t.rate().toFixed(2)+'/с':'Стена · '+fwHpV()+' HP'))}
  for(const v of Object.values(VIRS))card(v.n,v.d);
  bosses.forEach((n,j)=>card(n,powers[j]));
 }
 if(i===5)for(const [k,n,v] of [['sound','Эффекты звука',.7],['music','Музыка',.18],['fx','Частицы',1]]){
  const input=document.createElement('input');input.type='range';input.min=0;input.max=1;input.step=.05;input.value=SV.options[k]??v;
  input.oninput=()=>{SV.options[k]=Number(input.value);persist();soundtrack()};card(n,'').appendChild(input);
 }
 if(i===6){
  const a=card('Новая версия · ★ '+SV.stars,'За каждые 100 репутации вы получите звезду. Каждая даёт +5% урона и +5% добычи. Сбросятся полигон, персонал, деньги, фрагменты, исследования, способности и репутация. Сохранятся звёзды, достижения, общая статистика, настройки и справочник. Сканер открыт.',true);
  button(a,'Выпустить версию · +★ '+Math.floor(SV.rep/100),prestige,SV.rep<100);
 }
}
$('exitOffice').onclick=()=>closeModal('office');
$('manage').onclick=()=>office();$('info').onclick=()=>office(2);
$('skip').style.display=SV.tut>=5?'none':'';
$('skip').onclick=()=>{SV.tut=5;SV.rd.scan=1;savePoly();$('btnIntroGo').click()};
const skillButtons=skills.map(([name,,,desc],i)=>{const b=button($('powers'),name,()=>cast(i));b.title=desc;b.style.backgroundImage='url('+skillArt(i)+')';return b});
let lastUI=-1000,track=-1;
const music=new Audio();music.loop=true;
function soundtrack(){
 const i=G.enemies.some(e=>e.type==='boss')?2:G.core?0:1;
 music.volume=SndOn?(SV.options.music??.18):0;
 if(i!==track){track=i;music.src='assets/'+i+'.mp3'}
 if(introOpen()||G.paused||G.over||!music.volume)music.pause();
 else if(music.paused)music.play().catch(()=>{});
}
function refreshConsole(){
 const now=performance.now();if(now-lastUI<180)return;lastUI=now;
 soundtrack();awards();
 $('rank').textContent='★ '+SV.rep+' · v1.9.0';$('manage').hidden=!G.core;
 $('mission').textContent=G.order&&!G.over?contract(G.order):'';
 skillButtons.forEach((b,i)=>{
  b.hidden=!SV.skills[i];if(b.hidden)return;
  const left=Math.max(0,Math.ceil((G.ready?.[i]||0)-G.t));
  b.textContent=hotkeys[i]+' '+skills[i][0]+(left?' '+left+'с':'');
  b.style.setProperty?.('--cooldown',Math.min(100,left/(skills[i][1]*(1-.025*((SV.skills[i]||1)-1)))*100)+'%');b.disabled=!!left||gameBlocked();b.classList.toggle('live',active(i));
 });
}
