'use strict';
// Мова інтерфейсу: тексти, що залежать від неї, перебудовує applyLang()
const L = (uk,ru) => st.lang==='ru'?ru:uk;
let CATS, MEALS, SIZES, MOTIV, MEASURES, MEASURE;
function applyLang(){
  CATS={p:[L('Білок','Белок'),'palm',L('долоня','ладонь')],c:[L('Вуглеводи','Углеводы'),'fist','кулак'],f:[L('Жири','Жиры'),'thumb',L('великий палець','большой палец')],v:[L('Овочі','Овощи'),'fist','кулак'],fr:[L('Фрукти','Фрукты'),'fist',L('кулак / жменя','кулак / горсть')],s:[L('Солодке','Сладкое'),'cup',L('жменя (до 50 г)','горсть (до 50 г)')],dr:[L('Напої','Напитки'),'cup',L('чашка','чашка')]};
  MEALS={b:L('Сніданок','Завтрак'),l:L('Обід','Обед'),d:L('Вечеря','Ужин')};
  SIZES=[[0.5,L('менше−','меньше−')],[0.75,L('менше','меньше')],[1,L('рівно','ровно')],[1.25,L('більше','больше')],[1.5,L('більше+','больше+')]];
  MOTIV=[L('Не ідеально, а регулярно. Один запис уже крок.','Не идеально, а регулярно. Одна запись уже шаг.'),L('Пропуск чи зрив нічого не обнуляє: наступний прийом звичайний.','Пропуск или срыв ничего не обнуляет: следующий приём обычный.'),L('Ти не на дієті до понеділка, ти вчишся їсти так, щоб не втомлюватися.','Это не диета до понедельника: ты учишься есть так, чтобы не уставать.'),L('Голод чи апетит? Зупинись на хвилину й прислухайся.','Голод или аппетит? Остановись на минуту и прислушайся.'),L('Смачна й гарна тарілка насичує краще.','Вкусная и красивая тарелка насыщает лучше.'),L('Дивись на тиждень, а не на один день.','Смотри на неделю, а не на один день.'),L('Свіжі овочі можна понад порцію.','Свежие овощи можно сверх порции.')];
  MEASURES=L(['Шия','Груди','Права рука','Ліва рука','Талія','Стегна','Праве стегно','Ліве стегно','Права гомілка','Ліва гомілка'],['Шея','Грудь','Правая рука','Левая рука','Талия','Бёдра','Правое бедро','Левое бедро','Правая голень','Левая голень']);
  MEASURE={palm:[L('Долоня','Ладонь'),L('без пальців, товщиною як долоня','без пальцев, толщиной как ладонь')],fist:['Кулак',L('стиснута кисть','сжатая кисть')],thumb:[L('Великий палець','Большой палец'),L('увесь палець, від кінчика до основи. Це приблизно 1 столова ложка','весь палец, от кончика до основания. Это примерно 1 столовая ложка')],cup:[L('Жменя','Горсть'),L('скільки вміщується в складеній долоні','сколько помещается в сложенной ладони')]};
  document.documentElement.lang=L('uk','ru');
  const nav={plan:'План',today:L('Сьогодні','Сегодня'),ideas:L('Ідеї','Идеи'),me:'Я'};
  document.querySelectorAll('nav button').forEach(b=>b.textContent=nav[b.dataset.v]);
}
const pieces = () => L(PIECES,PIECES_RU), fats = () => L(FATS,FATS_RU);
const recipe = r => st.lang==='ru'&&RECIPE_RU[r.n]&&RECIPES.includes(r)?{n:RECIPE_RU[r.n][0],x:RECIPE_RU[r.n][1],how:RECIPE_RU[r.n][2]}:r;
const MOOD_RU = {'спокій':'спокойствие','радість':'радость','втома':'усталость','стрес':'стресс','нудьга':'скука','сум':'грусть','злість':'злость'};
const moodName = m => st.lang==='ru'?MOOD_RU[m]||m:m;
// Норми курсу в мірах: жінки 300/300/65 г білка/вуглеводів/жирів, чоловіки 400/400/95 г
const NORMS = {
f:{day:{p:3,c:2.5,f:4,v:4},meal:{b:{p:1,c:1,f:1},l:{p:1,c:1.5,f:1.5,v:2},d:{p:1,f:1.5,v:2}}},
m:{day:{p:4,c:3.5,f:6,v:4},meal:{b:{p:1,c:1.5,f:2},l:{p:1.5,c:2,f:2,v:2},d:{p:1.5,f:2,v:2}}}};
const MUST = {b:['c'],l:['c','p','v'],d:['p','v']};

let days = {}, st = {custom:[],recipes:[],dishes:[],have:[],hands:{},sex:'f',lang:'uk',plan:null,people:{b:1,l:1,d:1},exclude:[],history:[],times:{b:'08:00',l:'13:00',d:'18:30',w:'07:10'},backup:''};
let db, tab = 'today', date = today(), sheet = null, ideaMeal = 'l', query = '';

function today(){const d=new Date();return iso(d)}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function shift(s,n){const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return iso(d)}
function now(){const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function mins(t){const [h,m]=t.split(':').map(Number);return h*60+m}
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);
const num = n => String(Math.round(n*100)/100).replace('.',',');

// ---------- збереження ----------
function open(){return new Promise((ok,no)=>{const r=indexedDB.open('tarilka',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function get(k){return new Promise(ok=>{const r=db.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(undefined)})}
function put(k,v){if(!db)return;const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.onerror=t.onabort=()=>alert(L('Не вдалося зберегти. Звільни місце на телефоні та зроби резервну копію.','Не удалось сохранить. Освободи место на телефоне и сделай резервную копию.'))}
const saveDays = () => put('days',days), saveSt = () => {foodMap=null;put('st',st)};

const foods = () => FOODS.map(a=>({id:a[0],n:st.lang==='ru'&&FOOD_RU[a[0]]||a[1],c:a[2],fl:a[3]||''})).concat(st.custom);
// кеш: список перебирається тисячі разів під час складання меню
let foodMap=null;
const findFood = id => {let f=foodMap&&foodMap.get(id);if(!f){foodMap=new Map(foods().map(x=>[x.id,x]));f=foodMap.get(id)}return f};
const food = id => findFood(id) || {id,n:L('(видалений продукт)','(удалённый продукт)'),c:'dr',fl:''};
const day = (d=date) => days[d] || {meals:{}};
function editDay(){return days[date] || (days[date]={meals:{}})}
function meal(k){const d=editDay();return d.meals[k] || (d.meals[k]={items:[],time:date===today()?now():st.times[k],photos:[]})}

// ---------- рука ----------
// Фото кисті (1024×1024): кадр і контур зони, яку міряємо
const ART={
palm:['112 80 800 800','M415 398Q480 382 548 388L606 414L628 450L677 484Q686 560 662 650L624 762Q520 760 416 736L348 640Q350 596 380 530Z'],
fist:['256 240 510 510','M350 425Q352 345 448 296Q520 282 564 314Q620 310 627 348Q676 356 676 405Q672 470 658 510Q642 610 624 690Q520 712 418 690Q408 620 392 540Q346 480 350 425Z'],
thumb:['215 165 630 630','M468 262Q478 208 515 204Q530 212 528 262Q540 312 570 362Q598 398 612 436Q566 474 500 442Q502 376 478 318Q466 290 468 262Z'],
cup:['180 215 620 620','M352 462C372 388 448 398 512 440C578 462 640 494 628 534C606 576 500 578 440 556C400 534 362 510 352 462Z']};
// Чоловіча кисть: той самий кадр, контури трохи ширші
const ART_M={
palm:['112 80 800 800','M415 398Q480 382 548 388L606 414L628 450L683 486Q692 562 668 652L630 768Q520 766 416 740L344 642Q346 596 378 530Z'],
fist:['262 240 510 510','M356 425Q358 345 454 294Q525 280 568 314Q624 310 631 350Q682 358 682 408Q678 472 664 510Q648 610 628 694Q522 716 424 694Q414 620 398 540Q352 480 356 425Z'],
thumb:ART.thumb, cup:ART.cup};
const ZONE='#f2ac12'; // один колір для всіх зон
function hand(type,cat){
  if(st.hands[type]) return `<img src="${st.hands[type]}" alt="">`;
  const man=st.sex==='m', [box,path]=(man?ART_M:ART)[type], color=ZONE;
  return `<svg viewBox="${box}" aria-hidden="true"><image href="${type}${man?'_man':''}.jpg" width="1024" height="1024"/><path d="${path}" fill="${color}" fill-opacity=".42" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke" stroke-dasharray="4 3"/></svg>`;
}
function hands(cat,m){
  let h='';
  for(let left=m;left>0.01;left-=1){const part=Math.min(1,left);const g=hand(CATS[cat][1],cat);h+=`<span class="hand"><span class="ghost">${g}</span><span class="fill" style="width:${part*100}%">${g}</span></span>`}
  return `<span class="hands">${h}</span>`;
}

// ---------- підрахунки ----------
const goal = k => NORMS[st.sex].meal[k];
const g_ = (f,m) => st.sex==='m'?m:f; // форма слова за статтю
function sum(items){const t={};for(const i of items){const c=food(i.id).c;t[c]=(t[c]||0)+i.m}return t}
function missing(k,items){
  const t=sum(items), out=[];
  for(const [c,g] of Object.entries(goal(k))){const left=g-(t[c]||0);if((t[c]||0)<g*0.75) out.push({c,left,must:MUST[k].includes(c)})}
  return out;
}
function tips(k){
  const d=day(), m=d.meals[k]; if(!m||!m.items.length) return [];
  const out=[], fs=m.items.map(i=>food(i.id)), t=m.time||st.times[k];
  const late=mins(t)>=960;
  if(late && fs.some(f=>['c','fr','s'].includes(f.c))) out.push(L('Вуглеводи, фрукти й солодке краще до 16:00.','Углеводы, фрукты и сладкое лучше до 16:00.'));
  if(late && fs.some(f=>f.fl.includes('d'))) out.push(L('Після 16:00 молочне краще безлактозне або пропустити.','После 16:00 молочное лучше безлактозное или пропустить.'));
  if(fs.some(f=>f.c==='s') && !fs.some(f=>f.c==='c')) out.push(L('Солодке краще разом з вуглеводами, не окремо.','Сладкое лучше вместе с углеводами, не отдельно.'));
  for(const o of Object.keys(MEALS)) if(o!==k){const om=d.meals[o];if(om&&om.items.length&&om.time&&mins(t)>mins(om.time)&&mins(t)-mins(om.time)<180) out.push(L('Від попереднього прийому минуло менше 3 годин.','С прошлого приёма прошло меньше 3 часов.'))}
  if(k==='d' && mins(t)>1170) out.push(L('Вечеря після 19:30: постарайся лягти не раніше ніж за 3 години.','Ужин после 19:30: постарайся лечь не раньше чем через 3 часа.'));
  const tot=sum(m.items);
  for(const [c,g] of Object.entries(goal(k))) if((tot[c]||0)>g*1.25 && c!=='v') out.push(`${CATS[c][0]}: ${L('більше за орієнтир. Нічого страшного, просто зверни увагу.','больше ориентира. Ничего страшного, просто обрати внимание.')}`);
  if(k==='d' && tot.c) out.push(L('За планом вечеря без вуглеводів.','По плану ужин без углеводов.'));
  return [...new Set(out)];
}
function weekCount(flag){let n=0;for(let i=0;i<7;i++){const d=days[shift(date,-i)];if(!d)continue;for(const m of Object.values(d.meals))n+=m.items.filter(x=>food(x.id).fl.includes(flag)).length}return n}
function usage(){const u={};for(const d of Object.values(days))for(const m of Object.values(d.meals))for(const i of m.items)u[i.id]=(u[i.id]||0)+1;return u}

// ---------- екрани ----------
// «1 долоня», «2 долоні», «1,5 кулака», «5 пальців»
const UNITS = {p:[['долоня','долоні','долонь','долоні'],['ладонь','ладони','ладоней','ладони']],
c:[['кулак','кулаки','кулаків','кулака'],['кулак','кулака','кулаков','кулака']],
f:[['палець','пальці','пальців','пальця'],['палец','пальца','пальцев','пальца']]};
function units(c,n){const u=L(...UNITS[c==='v'?'c':c]);return num(n)+' '+u[n%1?3:n===1?0:n<5?1:2]}
const handSrc = c => {const t=CATS[c][1];return st.hands[t]||`${t}${st.sex==='m'?'_man':''}.jpg`};
// Плитки-руки: з’їдене кольорове, те, що лишилось, порожнє з плюсом
function slots(c,goalN,v,k){
  const src=esc(handSrc(c)), label=`${L('Додати','Добавить')}: ${CATS[c][0]}`;
  let t='';
  for(let i=0;i<goalN-0.01;i++){
    const size=Math.min(1,goalN-i), part=Math.max(0,Math.min(1,(v-i)/size));
    t+=`<button class="tile ${size<1?'half':''} ${part>=0.99?'full':''}" data-a="addcat" data-v="${c}" data-k="${k}" aria-label="${label}"><img src="${src}" alt="">${part>0?`<i style="width:${part*100}%"><img src="${src}" alt="" style="--w:${100/part}%"></i>`:'<span>+</span>'}</button>`;
  }
  const left=goalN-v, state=left>0.01?units(c,left):left<-0.01?'✓ +'+num(-left):'✓';
  return `<section><header>${CATS[c][0]}<small>${state}</small></header><div class="tiles">${t}</div></section>`;
}
// який прийом розгорнуто
let openMeal=null;
function currentMeal(){
  if(openMeal) return openMeal;
  if(date===today()) return autoMeal();
  return Object.keys(MEALS).find(k=>!day().meals[k]?.items.length)||'b';
}
function vToday(){
  const d=day(), all=Object.values(d.meals).flatMap(m=>m.items), t=sum(all), cur=currentMeal();
  const extra=(t.fr||0)+(t.s||0), rare=weekCount('r'), deli=weekCount('k');
  let h=`<div class="nav"><button data-a="day" data-v="-1" aria-label="${L('попередній день','предыдущий день')}">‹</button><h1>${date===today()?L('Сьогодні','Сегодня'):date.split('-').reverse().join('.')}</h1><button data-a="day" data-v="1" ${date>=today()?'disabled':''} aria-label="${L('наступний день','следующий день')}">›</button></div>`;
  if(date===today()) h+=thawHint();
  h+=`<div class="slots">${Object.entries(NORMS[st.sex].day).sort((a,b)=>'pcvf'.indexOf(a[0])-'pcvf'.indexOf(b[0])).map(([c,g])=>slots(c,g,t[c]||0,cur)).join('')}</div>
  <button class="wide primary" data-a="add" data-k="${cur}">${L('Додати в','Добавить в')} ${L({b:'сніданок',l:'обід',d:'вечерю'}[cur],{b:'завтрак',l:'обед',d:'ужин'}[cur])}</button>`;
  for(const [k,name] of Object.entries(MEALS)){
    const m=d.meals[k]||{items:[],photos:[]}, miss=missing(k,m.items), need=miss.filter(x=>x.must), opt=miss.filter(x=>!x.must), open=k===cur;
    const names=m.items.map(i=>food(i.id).n.replace(/ \(.*\)/,'')).join(', ');
    const planned=!m.items.length&&st.plan?.days[date]?.[k];
    h+=`<section class="meal"><button class="head" data-a="openmeal" data-k="${k}" aria-expanded="${open}"><b>${name}</b><small>${open?'':esc(names)||(planned?L('за планом: ','по плану: ')+esc(dishName(planned)):L('ще порожньо','пока пусто'))}${!open&&m.items.length&&!need.length?' ✓':''}</small></button>`;
    if(open){
      if(m.items.length) h+=`<label class="small">${L('Час','Время')} <input type="time" data-c="time" data-k="${k}" value="${esc(m.time)}"></label>`;
      h+=m.items.map((i,n)=>{const f=food(i.id);return `<button class="item" data-a="edit" data-k="${k}" data-v="${n}"><span>${esc(f.n)}<small>${SIZES.find(s=>s[0]===i.m)?.[1]||''}</small></span>${f.c==='dr'?'':hands(f.c,i.m)}</button>`}).join('');
      h+=need.length?`<p class="need">${L('Ще додай','Ещё добавь')}: ${need.map(x=>`${CATS[x.c][0].toLowerCase()} (${x.c==='fr'||x.c==='s'?num(x.left):units(x.c,x.left)})`).join(', ')}</p>`:(m.items.length?`<p class="done">✓ ${L('Основне є','Основное есть')}</p>`:'');
      if(opt.length) h+=`<p class="small">${L('За бажанням','По желанию')}: ${opt.map(x=>CATS[x.c][0].toLowerCase()).join(', ')}</p>`;
      h+=tips(k).map(x=>`<p class="tip">${x}</p>`).join('');
      if(m.photos.length) h+=`<div class="photos">${m.photos.map((p,n)=>`<button data-a="delphoto" data-k="${k}" data-v="${n}"><img src="${p}" alt="${L('фото страви','фото блюда')}"></button>`).join('')}</div>`;
      if(planned) h+=`<button class="item" data-a="planeat" data-k="${k}"><span><small>${L('За планом, натисни, щоб записати','По плану, нажми, чтобы записать')}</small>${esc(dishName(planned))}</span></button>`;
      h+=`<div class="actions"><label class="btn">Фото<input type="file" accept="image/*" data-c="photo" data-k="${k}" hidden></label>
    <button data-a="yesterday" data-k="${k}">${L('Як учора','Как вчера')}</button>${m.items.length?`<button data-a="savedish" data-k="${k}">${L('Зберегти страву','Сохранить блюдо')}</button>`:''}<button data-a="feel" data-k="${k}">${L('Голод і настрій','Голод и настроение')}${m.hunger||m.mood?' ✓':''}</button></div>`;
    }
    h+='</section>';
  }
  h+=`<p class="small">${L('Фрукти й солодке','Фрукты и сладкое')}: ${num(extra)} ${L('з','из')} 2${extra>2?L(' (вище орієнтиру)',' (выше ориентира)'):''}. ${L('За 7 днів: «рідкі» вуглеводи','За 7 дней: «редкие» углеводы')} ${rare}${rare>1?L(' (план: не більше 1)',' (план: не больше 1)'):''}, ${L('ковбасні вироби','колбасные изделия')} ${deli}.</p>
  <p class="motiv">${MOTIV[new Date(date).getDate()%MOTIV.length]}</p>`;
  return h;
}

function vDiary(){
  const d=day(), ms=d.measures||{};
  const weeks={};for(const [k,v] of Object.entries(days))if(v.weight){const x=new Date(k+'T12:00');x.setDate(x.getDate()-(x.getDay()+6)%7);(weeks[iso(x)]=weeks[iso(x)]||[]).push(v.weight)}
  const pts=Object.keys(weeks).sort().slice(-12).map(k=>[k,weeks[k].reduce((a,b)=>a+b,0)/weeks[k].length]);
  let chart='';
  if(pts.length){const ys=pts.map(p=>p[1]),lo=Math.min(...ys)-0.5,hi=Math.max(...ys)+0.5;
    const xy=pts.map((p,i)=>[20+i*(280/Math.max(1,pts.length-1)),100-(p[1]-lo)/(hi-lo)*80]);
    chart=`<svg viewBox="0 0 320 120" class="chart"><polyline points="${xy.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2"/>${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3" fill="var(--accent)"/>${i===0||i===xy.length-1?`<text x="${x}" y="${y-8}" text-anchor="middle">${num(Math.round(pts[i][1]*10)/10)}</text>`:''}`).join('')}</svg><p class="small">${L('Середня вага за тиждень, кг','Средний вес за неделю, кг')}</p>`}
  const f=(label,key,type,val,extra='')=>`<label class="field">${label}<input type="${type}" data-c="diary" data-k="${key}" value="${esc(val)}" ${extra}></label>`;
  return `<div class="nav"><button data-a="day" data-v="-1">‹</button><h1>${date.split('-').reverse().join('.')}</h1><button data-a="day" data-v="1" ${date>=today()?'disabled':''}>›</button></div>
  <section><h2>${L('Вага','Вес')}</h2>${f('кг','weight','number',d.weight||'','step="0.1" inputmode="decimal"')}${chart}</section>
  <section><h2>${L('Сон','Сон')}</h2>${f(L(g_('Заснула','Заснув'),g_('Уснула','Уснул')),'from','time',d.from||'')}${f(L(g_('Прокинулась','Прокинувся'),g_('Проснулась','Проснулся')),'to','time',d.to||'')}</section>
  <section><h2>${L(g_('Тренування та цикл','Тренування'),g_('Тренировки и цикл','Тренировки'))}</h2>${f(L('Тренування (що і скільки)','Тренировка (что и сколько)'),'workout','text',d.workout||'')}${st.sex==='f'?`<label class="check"><input type="checkbox" data-c="diary" data-k="cycle" ${d.cycle?'checked':''}> ${L('Дні менструації','Дни менструации')}</label>`:''}</section>
  <section><h2>${L('Заміри, см (раз на тиждень)','Замеры, см (раз в неделю)')}</h2>${MEASURES.map((n,i)=>f(n,'m'+i,'number',ms[i]||'','inputmode="decimal"')).join('')}</section>`;
}

function vIdeas(){
  const have=new Set(st.have), list=foods().filter(f=>!['s','dr'].includes(f.c));
  const recs=RECIPES.concat(st.recipes).filter(r=>r.m.includes(ideaMeal)).map(r=>({r,miss:r.need.filter(i=>!have.has(i)),used:r.need.concat(r.opt).filter(i=>have.has(i)).length}));
  const ok=recs.filter(x=>have.size?x.used&&x.miss.length<=2:true).sort((a,b)=>a.miss.length-b.miss.length||b.used-a.used);
  const u=usage(), plate=[];
  for(const c of Object.keys(goal(ideaMeal))){
    let opts=list.filter(f=>f.c===c&&have.has(f.id)&&!(ideaMeal==='d'&&f.fl.includes('d'))).sort((a,b)=>(u[a.id]||0)-(u[b.id]||0));
    if(opts.length) plate.push({f:opts[new Date().getDate()%opts.length],m:goal(ideaMeal)[c]});
  }
  const lacks=Object.keys(goal(ideaMeal)).filter(c=>MUST[ideaMeal].includes(c)&&!plate.some(p=>p.f.c===c));
  let h=`<h1>${L('Ідеї страв','Идеи блюд')}</h1><div class="chips">${Object.entries(MEALS).map(([k,n])=>`<button class="${k===ideaMeal?'on':''}" data-a="ideameal" data-v="${k}">${n}</button>`).join('')}</div>
  <section><div class="row"><h2>${L('Що є вдома','Что есть дома')} (${have.size})</h2><button data-a="pick">${L('Обрати','Выбрать')}</button></div><p class="small">${st.have.map(i=>esc(food(i).n)).join(', ')||L('Познач продукти, і я підберу страви.','Отметь продукты, и я подберу блюда.')}</p></section>`;
  if(plate.length) h+=`<section><h2>${L('Тарілка з того, що є','Тарелка из того, что есть')}</h2>${plate.map(p=>`<div class="item"><span>${esc(p.f.n)}</span>${hands(p.f.c,p.m)}</div>`).join('')}${lacks.length?`<p class="need">${L('Бракує','Не хватает')}: ${lacks.map(c=>CATS[c][0].toLowerCase()).join(', ')}</p>`:''}<button class="primary" data-a="useplate" data-v="${plate.map(p=>p.f.id+':'+p.m).join(',')}">${L('У щоденник','В дневник')}</button></section>`;
  h+=ok.map(({r,miss})=>`<section><details><summary><b>${esc(recipe(r).n)}</b><small>${have.size?(miss.length?L('не вистачає: ','не хватает: ')+miss.map(i=>esc(food(i).n)).join(', '):L('✓ все є','✓ всё есть')):''}</small></summary><p><b>${L('Продукти','Продукты')}:</b> ${esc(recipe(r).x)}</p><p>${esc(recipe(r).how)}</p><button class="primary" data-a="userecipe" data-v="${esc(r.n)}">${L('У щоденник','В дневник')}</button></details></section>`).join('')||`<p class="small">${L('Поки немає збігів. Познач більше продуктів.','Пока нет совпадений. Отметь больше продуктов.')}</p>`;
  return h+`<button class="wide" data-a="myrecipe">+ ${L('Мій рецепт','Мой рецепт')}</button>`;
}

function vReport(){
  return `<h1>${L('Звіт','Отчёт')}</h1><section><label class="field">${L('З','С')}<input type="date" id="from" value="${shift(today(),-6)}"></label><label class="field">${L('По','По')}<input type="date" id="to" value="${today()}"></label><button class="primary wide" data-a="report">${L('Сформувати файл із фото','Сформировать файл с фото')}</button><p class="small">${L('Файл відкривається в браузері. Його можна надіслати тому, кому захочеш.','Файл открывается в браузере. Его можно отправить кому захочешь.')}</p></section>`;
}

function vSettings(){
  const t=st.times;
  return `<h1>${L('Налаштування','Настройки')}</h1>
  <section><h2>${L('Мова','Язык')}</h2><div class="chips">${[['uk','Українська'],['ru','Русский']].map(([k,n])=>`<button class="${st.lang===k?'on':''}" data-a="lang" data-v="${k}">${n}</button>`).join('')}</div></section>
  <section><h2>${L('Стать','Пол')}</h2><div class="chips">${[['f',L('Жіноча','Женский')],['m',L('Чоловіча','Мужской')]].map(([k,n])=>`<button class="${st.sex===k?'on':''}" data-a="sex" data-v="${k}">${n}</button>`).join('')}</div><p class="small">${L('Від статі залежать денні норми та орієнтири на кожен прийом.','От пола зависят дневные нормы и ориентиры на каждый приём.')}</p></section>
  <section><details><summary><b>${L('Про програму','О программе')}</b></summary>
  ${L(`<p><b>Ідея.</b> Без зважування й калорій: кожен прийом складається з кількох частин, а розмір порції міряємо рукою.</p>
  <p><b>День:</b> 3 прийоми. Білок ${g_('3 долоні','4 долоні')}, вуглеводи ${g_('2,5 кулака','3,5 кулака')}, жири ${g_('4 великі пальці','6 великих пальців')}, овочі 4 кулаки. Фрукти й солодке разом не більше 2 порцій.</p>
  <p><b>Сніданок:</b> обов’язково вуглеводи; білок і жир за бажанням.<br><b>Обід:</b> вуглеводи, білок, овочі; жир за бажанням.<br><b>Вечеря:</b> білок і овочі, без вуглеводів.</p>
  <p><b>Порції:</b> менше− 0,5; менше 0,75; рівно 1; більше 1,25; більше+ 1,5 міри.</p>
  <p><b>Міри:</b> долоня без пальців (білок), кулак (гарнір, овочі, фрукт), великий палець (жир), жменя (ягоди, солодке). Це орієнтир: на першому тижні один раз перевір свої міри вагами.</p>
  <p><b>Час:</b> вуглеводи й солодке до 16:00, між прийомами від 3 годин, вечеря за 3 години до сну.</p>
  <p><b>Після зриву чи пропуску:</b> наступний прийом звичайний. Без голодування й «з понеділка».</p>
  <p class="small">Це помічник для звички, а не медична порада. За будь-яких захворювань зміни в харчуванні обговорюй з лікарем.</p>`,`<p><b>Идея.</b> Без взвешивания и калорий: каждый приём состоит из нескольких частей, а размер порции меряем рукой.</p>
  <p><b>День:</b> 3 приёма. Белок ${g_('3 ладони','4 ладони')}, углеводы ${g_('2,5 кулака','3,5 кулака')}, жиры ${g_('4 больших пальца','6 больших пальцев')}, овощи 4 кулака. Фрукты и сладкое вместе не больше 2 порций.</p>
  <p><b>Завтрак:</b> обязательно углеводы; белок и жир по желанию.<br><b>Обед:</b> углеводы, белок, овощи; жир по желанию.<br><b>Ужин:</b> белок и овощи, без углеводов.</p>
  <p><b>Порции:</b> меньше− 0,5; меньше 0,75; ровно 1; больше 1,25; больше+ 1,5 меры.</p>
  <p><b>Меры:</b> ладонь без пальцев (белок), кулак (гарнир, овощи, фрукт), большой палец (жир), горсть (ягоды, сладкое). Это ориентир: в первую неделю один раз проверь свои меры весами.</p>
  <p><b>Время:</b> углеводы и сладкое до 16:00, между приёмами от 3 часов, ужин за 3 часа до сна.</p>
  <p><b>После срыва или пропуска:</b> следующий приём обычный. Без голодания и «с понедельника».</p>
  <p class="small">Это помощник для привычки, а не медицинская рекомендация. При любых заболеваниях изменения в питании обсуждай с врачом.</p>`)}</details></section>
  <section><details><summary><b>${L('Гарніри в ложках','Гарниры в ложках')}</b></summary><p class="small">${L('Скільки приблизно в 1 кулаку. Ложка столова, з гіркою.','Сколько примерно в 1 кулаке. Ложка столовая, с горкой.')}</p>
  ${Object.entries(SPOONS).map(([id,[a,b]])=>`<div class="item"><span>${esc(food(id).n)}</span><span>${a} ${L('готового','готового')}${b?` / ${b} ${L('сухого','сухого')}`:''}</span></div>`).join('')}
  ${Object.entries(pieces()).map(([id,t])=>`<div class="item"><span>${esc(food(id).n)}</span><span>${t}</span></div>`).join('')}
  <p class="small">${L('Ложки різні, тому один раз перевір вагами: кулак гарніру це близько 120 г готового.','Ложки разные, поэтому один раз проверь весами: кулак гарнира это около 120 г готового.')}</p></details></section>
  <section><details><summary><b>${L('Жири: що таке 1 палець','Жиры: что такое 1 палец')}</b></summary><p class="small">${L('Увесь великий палець, приблизно 1 столова ложка (≈15 г). На день','Весь большой палец, примерно 1 столовая ложка (≈15 г). На день')} ${NORMS[st.sex].day.f} ${L(g_('пальці','пальців'),g_('пальца','пальцев'))}. ${L('Жир, на якому готуєш, теж рахуй.','Жир, на котором готовишь, тоже считай.')}</p>
  ${Object.entries(fats()).map(([id,t])=>`<div class="item"><span>${esc(food(id).n)}</span><span>${t}</span></div>`).join('')}</details></section>
  <section><details><summary><b>${L('Грамовки: вага 1 міри','Граммовки: вес 1 меры')}</b></summary><p class="small">${L('Орієнтир для готової їжі. Зважувати щодня не треба: перевір свої міри один раз.','Ориентир для готовой еды. Взвешивать каждый день не нужно: проверь свои меры один раз.')}</p>
  ${Object.keys(GRAMS_CAT).map(c=>`<h2>${CATS[c][0]}</h2>${foods().filter(f=>f.c===c&&grams(f)).map(f=>`<div class="item"><span>${esc(f.n)}</span><span>${grams(f)} г</span></div>`).join('')}`).join('')}</details></section>
  <section><h2>${L('Фото моєї руки','Фото моей руки')}</h2><p class="small">${L('Сфотографуй свою руку зблизька на однотонному тлі, рука по центру. Фото замінять малюнки й залишаться тільки на телефоні.','Сфотографируй свою руку крупно на однотонном фоне, рука по центру. Твои фото заменят картинки и останутся только на телефоне.')}</p>
  ${Object.entries(MEASURE).map(([k,[n,hint]])=>`<div class="item"><span>${n}<small>${hint}</small></span><span class="hand">${hand(k)}</span><label class="btn">${st.hands[k]?L('Змінити','Изменить'):L('Додати','Добавить')}<input type="file" accept="image/*" data-c="hand" data-k="${k}" hidden></label>${st.hands[k]?`<button data-a="delhand" data-v="${k}" aria-label="${L('прибрати фото','убрать фото')}">✕</button>`:''}</div>`).join('')}</section>
  <section><h2>${L('Нагадування','Напоминания')}</h2>${[['b',MEALS.b],['l',MEALS.l],['d',MEALS.d],['w',L('Зважування','Взвешивание')]].map(([k,n])=>`<label class="field">${n}<input type="time" data-c="rem" data-k="${k}" value="${t[k]}"></label>`).join('')}<button class="primary wide" data-a="ics">${L('Додати в календар','Добавить в календарь')}</button><p class="small">${L('Якщо зміниш час, видали старі події в календарі й додай знову.','Если изменишь время, удали старые события в календаре и добавь заново.')}</p></section>
  <section><h2>${L('Резервна копія','Резервная копия')}</h2><p class="small">${L('Дані є лише на цьому телефоні.','Данные есть только на этом телефоне.')} ${st.backup?L('Остання копія: ','Последняя копия: ')+st.backup.split('-').reverse().join('.'):L('Копії ще не було.','Копии ещё не было.')}</p><div class="actions"><button class="primary" data-a="backup">${L('Зберегти копію','Сохранить копию')}</button><label class="btn">${L('Відновити','Восстановить')}<input type="file" accept=".json,application/json" data-c="restore" hidden></label></div></section>`;
}

// ---------- вікна ----------
// що вже є в прийомі: видно, чи продукт додався
function addFoot(s){
  const items=day().meals[s.k]?.items||[];
  return `<div class="foot" role="status"><p>${items.length?(s.added?'✓ '+L('Додано','Добавлено')+'. ':'')+L('У прийомі: ','В приёме: ')+items.map(i=>esc(food(i.id).n.replace(/ \(.*\)/,''))).join(', '):L('Поки порожньо. Обери продукт.','Пока пусто. Выбери продукт.')}</p><button class="wide primary" data-a="close">${L('Готово','Готово')}</button></div>`;
}
function vSheet(){
  const s=sheet;
  if(s.type==='planpick') return vPlanSheet();
  if(s.type==='add'||s.type==='pick'){
    const u=usage(), cats=s.type==='pick'?['p','c','f','v','fr']:Object.keys(CATS);
    let list=foods().filter(f=>cats.includes(f.c) && (query?f.n.toLowerCase().includes(query.toLowerCase()):f.c===s.cat));
    list.sort((a,b)=>(u[b.id]||0)-(u[a.id]||0));
    const chips=cats.map(c=>`<button class="${c===s.cat&&!query?'on':''}" data-a="cat" data-v="${c}">${CATS[c][0]}</button>`).join('')+(s.type==='add'?`<button class="${s.cat==='my'?'on':''}" data-a="cat" data-v="my">${L('Мої страви','Мои блюда')}</button>`:'');
    let body;
    if(s.cat==='my'&&!query) body=st.dishes.map((d,i)=>`<div class="row"><button class="item" data-a="usedish" data-v="${i}">${esc(d.n)}</button><button data-a="deldish" data-v="${i}" aria-label="${L('видалити','удалить')}">✕</button></div>`).join('')||`<p class="small">${L('Тут з’являться страви, які ти збережеш кнопкою «Зберегти страву».','Здесь появятся блюда, которые ты сохранишь кнопкой «Сохранить блюдо».')}</p>`;
    else body=list.map(f=>`<button class="item ${s.type==='pick'&&st.have.includes(f.id)?'on':''} ${s.type==='add'&&day().meals[s.k]?.items.some(i=>i.id===f.id)?'in':''}" data-a="${s.type==='pick'?'toggle':'food'}" data-v="${f.id}">${esc(f.n)}</button>`).join('');
    return `<header><h2>${s.type==='pick'?L('Що є вдома','Что есть дома'):MEALS[s.k]}</h2><button data-a="close">${s.type==='pick'?L('Готово','Готово'):L('Закрити','Закрыть')}</button></header><input type="search" id="q" placeholder="${L('Пошук','Поиск')}" value="${esc(query)}"><div class="chips scrollx">${chips}</div><div id="list">${body}</div>${s.type==='add'&&s.cat!=='my'?`<button class="wide" data-a="custom">+ ${L('Свій продукт у','Свой продукт в')} «${CATS[s.cat]?.[0]}»</button>`:''}${s.type==='add'?addFoot(s):''}`;
  }
  if(s.type==='size'){
    const f=food(s.id);
    return `<header><h2>${esc(f.n)}</h2><button data-a="back">${L('Назад','Назад')}</button></header><p>${L('Орієнтир на','Ориентир на')} ${MEALS[s.k].toLowerCase()}: ${num(goal(s.k)[f.c]||1)} (${CATS[f.c][2]})</p>
    <figure class="big">${hand(CATS[f.c][1],f.c)}<figcaption><b>${MEASURE[CATS[f.c][1]][0]}</b>: ${MEASURE[CATS[f.c][1]][1]}</figcaption></figure>
    ${grams(f)?`<p><b>1 ${L('міра','мера')} ≈ ${grams(f)} г</b>${f.id==='eggs'?L(' (2 яйця)',' (2 яйца)'):''}${SPOONS[f.id]?.[1]?' готового':''}</p>`:''}
    ${SPOONS[f.id]?`<p class="small">1 кулак ≈ ${SPOONS[f.id][0]} ст. л. ${L('з гіркою готового','с горкой готового')}${SPOONS[f.id][1]?`. ${L(g_('Якщо вариш сама','Якщо вариш сам'),g_('Если варишь сама','Если варишь сам'))}: ≈ ${SPOONS[f.id][1]} ст. л. сухого`:''}.</p>`:pieces()[f.id]?`<p class="small">1 кулак ≈ ${pieces()[f.id]}.</p>`:fats()[f.id]?`<p class="small">1 ${L('палець','палец')} ≈ ${fats()[f.id].replace(/\.$/,'')}.</p>`:''}
    ${SIZES.map(([m,n])=>`<button class="item size" data-a="size" data-v="${m}"><span>${n}<small>${num(m)} ${m===1?L('міра','мера'):L('міри','меры')}${grams(f)?`, ≈ ${Math.round(grams(f)*m/5)*5} г`:''}${SPOONS[f.id]?`, ≈ ${Math.round(SPOONS[f.id][0]*m)} ст. л.`:SOFT.includes(f.id)?`, ≈ ${num(Math.round(6*m)/2)} ч. л.`:''}</small></span>${hands(f.c,m)}</button>`).join('')}${s.n!=null?`<button class="wide" data-a="remove">${L('Прибрати з прийому','Убрать из приёма')}</button>`:''}`;
  }
  if(s.type==='feel'){
    const m=day().meals[s.k]||{};
    return `<header><h2>${L('Перед їжею','Перед едой')}</h2><button data-a="close">${L('Готово','Готово')}</button></header><p>${L('Наскільки ти','Насколько ты')} ${L(g_('голодна','голодний'),g_('голодна','голоден'))}? ${L('(1 зовсім ні, 5 дуже)','(1 совсем нет, 5 очень)')}</p><div class="chips">${[1,2,3,4,5].map(n=>`<button class="${m.hunger===n?'on':''}" data-a="hunger" data-v="${n}">${n}</button>`).join('')}</div><p>${L('Настрій','Настроение')}</p><div class="chips">${['спокій','радість','втома','стрес','нудьга','сум','злість'].map(n=>`<button class="${m.mood===n?'on':''}" data-a="mood" data-v="${n}">${moodName(n)}</button>`).join('')}</div>`;
  }
  if(s.type==='recipe'){
    return `<header><h2>${L('Мій рецепт','Мой рецепт')}</h2><button data-a="close">${L('Скасувати','Отмена')}</button></header><label class="field">${L('Назва','Название')}<input id="rn"></label><label class="field">${L('Продукти й кількість','Продукты и количество')}<textarea id="rx"></textarea></label><label class="field">${L('Як готувати','Как готовить')}<textarea id="rh"></textarea></label>
    <p>${L('Для яких прийомів','Для каких приёмов')}</p>${Object.entries(MEALS).map(([k,n])=>`<label class="check"><input type="checkbox" name="rm" value="${k}" checked> ${n}</label>`).join('')}<p>${L('Ключові продукти (для пошуку)','Ключевые продукты (для поиска)')}</p><div class="scroll">${foods().filter(f=>!['dr','s'].includes(f.c)).map(f=>`<label class="check"><input type="checkbox" name="ri" value="${f.id}"> ${esc(f.n)}</label>`).join('')}</div><button class="primary wide" data-a="saverecipe">${L('Зберегти','Сохранить')}</button>`;
  }
}

let meView='diary';
const vMe = () => `<div class="chips">${[['diary',L('Щоденник','Дневник')],['report',L('Звіт','Отчёт')],['settings',L('Налаштування','Настройки')]].map(([k,n])=>`<button class="${meView===k?'on':''}" data-a="meview" data-v="${k}">${n}</button>`).join('')}</div>`+{diary:vDiary,report:vReport,settings:vSettings}[meView]();

function render(){
  foodMap=null;
  const y=scrollY, sy=$('#sheet').scrollTop;
  $('#main').innerHTML={today:vToday,plan:vPlan,ideas:vIdeas,me:vMe}[tab]();
  $('#sheet').hidden=!sheet;
  $('#sheet').innerHTML=sheet?vSheet():'';
  $('#sheet').scrollTop=sy; scrollTo(0,y);
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===tab));
}

// ---------- файли ----------
async function share(name,type,text){
  const file=new File([text],name,{type});
  if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return true}catch(e){if(e.name==='AbortError')return false}}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.append(a);a.click();a.remove();return true;
}
function report(from,to){
  let h=`<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${L('Звіт','Отчёт')} ${from} — ${to}</title><style>body{font-family:sans-serif;max-width:640px;margin:auto;padding:16px}img{max-width:48%;margin:4px}h2{border-bottom:1px solid #ccc}</style><h1>${L('Звіт','Отчёт')} ${from} — ${to}</h1>`;
  for(let d=from;d<=to;d=shift(d,1)){const x=days[d];if(!x)continue;
    h+=`<h2>${d.split('-').reverse().join('.')}</h2><p>${[x.weight&&L('вага ','вес ')+x.weight+' кг',x.from&&'сон '+x.from+'–'+(x.to||'?'),x.workout&&L('тренування: ','тренировка: ')+esc(x.workout),st.sex==='f'&&x.cycle&&L('менструація','менструация')].filter(Boolean).join('; ')}</p>`;
    if(x.measures) h+=`<p>${L('Заміри','Замеры')}: ${MEASURES.map((n,i)=>x.measures[i]?n+' '+esc(x.measures[i]):'').filter(Boolean).join(', ')}</p>`;
    for(const [k,n] of Object.entries(MEALS)){const m=x.meals[k];if(!m)continue;
      const miss=missing(k,m.items).filter(z=>z.must).map(z=>CATS[z.c][0].toLowerCase());
      h+=`<h3>${n} ${m.time||''}</h3><ul>${m.items.map(i=>`<li>${esc(food(i.id).n)}: ${SIZES.find(s=>s[0]===i.m)?.[1]} (${num(i.m)})</li>`).join('')}</ul>`;
      if(m.items.length&&miss.length) h+=`<p>${L('Бракувало','Не хватало')}: ${miss.join(', ')}</p>`;
      if(m.hunger||m.mood) h+=`<p>Голод: ${m.hunger||'—'}, ${L('настрій','настроение')}: ${esc(moodName(m.mood)||'—')}</p>`;
      h+=m.photos.map(p=>`<img src="${p}">`).join('');
    }
  }
  return h;
}
function ics(){
  const d=today().replace(/-/g,'');
  const ev=[['b',L('Сніданок: запиши в Tarilka','Завтрак: запиши в Tarilka')],['l',L('Обід: запиши в Tarilka','Обед: запиши в Tarilka')],['d',L('Вечеря: запиши в Tarilka','Ужин: запиши в Tarilka')],['w',L('Зважування натщесерце','Взвешивание натощак')]].map(([k,n])=>`BEGIN:VEVENT\r\nUID:tarilka-${k}-${Date.now()}@local\r\nDTSTAMP:${d}T000000Z\r\nDTSTART:${d}T${st.times[k].replace(':','')}00\r\nDURATION:PT10M\r\nRRULE:FREQ=DAILY\r\nSUMMARY:${n}\r\nBEGIN:VALARM\r\nTRIGGER:PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:${n}\r\nEND:VALARM\r\nEND:VEVENT`).join('\r\n');
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//tarilka//UK\r\n${ev}\r\nEND:VCALENDAR\r\n`;
}
function shrink(file,max=1000,square=false){return new Promise((ok,no)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{
  const sw=square?Math.min(img.width,img.height):img.width, sh=square?sw:img.height, k=Math.min(1,max/Math.max(sw,sh)), c=document.createElement('canvas');
  c.width=sw*k;c.height=sh*k;c.getContext('2d').drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',0.75))};img.onerror=no;img.src=url})}

// ---------- дії ----------
function addItems(k,items){openMeal=k;meal(k).items.push(...items.map(i=>({...i})));saveDays()}
const autoMeal = () => {const h=new Date().getHours();return h<11?'b':h<16?'l':'d'};
const act = {
  tab:v=>{tab=v;sheet=null;openMeal=null;scrollTo(0,0)}, day:v=>{date=shift(date,+v);openMeal=null}, close:()=>{sheet=null;query=''},
  openmeal:(v,k)=>{openMeal=k}, meview:v=>{meView=v},
  addcat:(v,k)=>{openMeal=k;sheet={type:'add',k,cat:v};query=''},
  add:(v,k)=>{sheet={type:'add',k,cat:k==='b'?'c':'p'};query=''},
  cat:v=>{sheet.cat=v;query=''},
  food:v=>{const f=food(v);if(f.c==='dr'){addItems(sheet.k,[{id:v,m:1}]);sheet=null}else sheet={type:'size',k:sheet.k,cat:sheet.cat,id:v};query=''},
  back:()=>{sheet=sheet.n!=null?null:{type:'add',k:sheet.k,cat:sheet.cat}},
  size:v=>{if(sheet.n!=null){meal(sheet.k).items[sheet.n].m=+v;saveDays();sheet=null}else{addItems(sheet.k,[{id:sheet.id,m:+v}]);sheet={type:'add',k:sheet.k,cat:sheet.cat,added:true}}},
  edit:(v,k)=>{const i=day().meals[k].items[+v];if(food(i.id).c==='dr'){if(confirm(L('Прибрати напій?','Убрать напиток?'))){meal(k).items.splice(+v,1);saveDays()}}else sheet={type:'size',k,id:i.id,n:+v}},
  remove:()=>{meal(sheet.k).items.splice(sheet.n,1);saveDays();sheet=null},
  yesterday:(v,k)=>{const p=days[shift(date,-1)]?.meals[k];if(!p?.items.length)return alert(L('Учора цей прийом не записаний.','Вчера этот приём не записан.'));if(day().meals[k]?.items.length&&!confirm(L('Замінити записане на вчорашнє?','Заменить записанное на вчерашнее?')))return;meal(k).items=p.items.map(i=>({...i}));saveDays()},
  savedish:(v,k)=>{const n=prompt(L('Назва страви','Название блюда'));if(n){st.dishes.push({n,items:day().meals[k].items.map(i=>({...i}))});saveSt()}},
  usedish:v=>{addItems(sheet.k,st.dishes[+v].items);sheet=null},
  deldish:v=>{if(confirm(L('Видалити страву зі списку?','Удалить блюдо из списка?'))){st.dishes.splice(+v,1);saveSt()}},
  custom:()=>{const n=prompt(L('Назва продукту','Название продукта'));if(n){st.custom.push({id:'x'+Date.now(),n,c:sheet.cat,fl:''});saveSt()}},
  feel:(v,k)=>{sheet={type:'feel',k}},
  hunger:v=>{meal(sheet.k).hunger=+v;saveDays()}, mood:v=>{meal(sheet.k).mood=v;saveDays()},
  delphoto:(v,k)=>{if(confirm(L('Видалити фото?','Удалить фото?'))){meal(k).photos.splice(+v,1);saveDays()}},
  lang:v=>{st.lang=v;applyLang();saveSt()},
  sex:v=>{st.sex=v;saveSt()},
  delhand:v=>{delete st.hands[v];saveSt()},
  ideameal:v=>{ideaMeal=v}, pick:()=>{sheet={type:'pick',cat:'p'};query=''},
  toggle:v=>{const i=st.have.indexOf(v);i<0?st.have.push(v):st.have.splice(i,1);saveSt()},
  useplate:v=>{date=today();addItems(ideaMeal,v.split(',').map(x=>{const [id,m]=x.split(':');return {id,m:+m}}));tab='today'},
  userecipe:v=>{
    const r=RECIPES.concat(st.recipes).find(r=>r.n===v), have=new Set(st.have), items=[];
    for(const id of r.need.concat(r.opt.filter(i=>have.has(i)))){const c=food(id).c;if(goal(ideaMeal)[c]||c==='fr')items.push({id,c})}
    const count={};items.forEach(i=>count[i.c]=(count[i.c]||0)+1);
    date=today();addItems(ideaMeal,items.map(i=>({id:i.id,m:SIZES.reduce((b,[m])=>Math.abs(m-(goal(ideaMeal)[i.c]||1)/count[i.c])<Math.abs(b-(goal(ideaMeal)[i.c]||1)/count[i.c])?m:b,0.5)})));
    tab='today';alert(L('Додано. Перевір порції: натисни на продукт, щоб змінити.','Добавлено. Проверь порции: нажми на продукт, чтобы изменить.'))},
  myrecipe:()=>{sheet={type:'recipe'}},
  saverecipe:()=>{const n=$('#rn').value.trim(),m=[...document.querySelectorAll('[name=rm]:checked')].map(e=>e.value).join(''),need=[...document.querySelectorAll('[name=ri]:checked')].map(e=>e.value);
    if(!n||!m||!need.length)return alert(L('Потрібні назва, прийом і хоча б один продукт.','Нужны название, приём и хотя бы один продукт.'));
    if(RECIPES.concat(st.recipes).some(r=>r.n===n))return alert(L('Рецепт з такою назвою вже є.','Рецепт с таким названием уже есть.'));
    st.recipes.push({n,m,need,opt:[],x:$('#rx').value,how:$('#rh').value});saveSt();sheet=null},
  report:async()=>{const a=$('#from').value,b=$('#to').value;if(!a||!b||a>b)return alert(L('Перевір дати.','Проверь даты.'));await share(`zvit-${a}-${b}.html`,'text/html',report(a,b))},
  ics:()=>share('nahaduvannia.ics','text/calendar',ics()),
  backup:async()=>{if(await share(`tarilka-kopiia-${today()}.json`,'application/json',JSON.stringify({days,st}))){st.backup=today();saveSt();render()}}
};

Object.assign(act,PLAN_ACT);

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const r=act[a](b.dataset.v,b.dataset.k);if(!(r instanceof Promise))render()});
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;const p=e.target.selectionStart;render();const q=$('#q');q.focus();q.setSelectionRange(p,p)}});
document.addEventListener('change',async e=>{
  const el=e.target,c=el.dataset.c,k=el.dataset.k;if(!c)return;
  if(c==='time'){meal(k).time=el.value;saveDays()}
  if(c==='rem'){st.times[k]=el.value||st.times[k];saveSt()}
  if(c==='photo'&&el.files[0]){try{const p=await shrink(el.files[0]);meal(k).photos.push(p);saveDays()}catch{alert(L('Не вдалося прочитати фото.','Не удалось прочитать фото.'))}}
  if(c==='hand'&&el.files[0]){try{st.hands[k]=await shrink(el.files[0],400,true);saveSt()}catch{alert(L('Не вдалося прочитати фото.','Не удалось прочитать фото.'))}}
  if(c==='diary'){const d=editDay();if(k==='cycle')d.cycle=el.checked;else if(k==='weight')d.weight=parseFloat(el.value)||undefined;else if(k[0]==='m'){(d.measures=d.measures||{})[k.slice(1)]=el.value}else d[k]=el.value;saveDays();if(k!=='weight')return}
  if(c==='restore'&&el.files[0]){try{const j=JSON.parse(await el.files[0].text());if(!j.days||!j.st)throw 0;if(!confirm(L('Замінити всі дані на дані з копії?','Заменить все данные данными из копии?')))return;days=j.days;st={...st,...j.st};applyLang();saveDays();saveSt()}catch{alert(L('Це не файл копії.','Это не файл копии.'))}}
  render();
});

(async()=>{
  try{db=await open();days=await get('days')||{};st={...st,...await get('st')}}catch(e){alert(L('Браузер не дозволяє зберігати дані (можливо, приватний режим). Записи не збережуться.','Браузер не разрешает сохранять данные (возможно, приватный режим). Записи не сохранятся.'))}
  navigator.storage?.persist?.();
  applyLang();
  const q=new URLSearchParams(location.search).get('tab'); if(['diary','report','settings'].includes(q)){tab='me';meView=q}else if(q) tab=q;
  render();
  if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
  if(Object.keys(days).length>6 && (!st.backup||st.backup<shift(today(),-7))) setTimeout(()=>alert(L('Час зберегти резервну копію: Я → Налаштування → Зберегти копію.','Пора сохранить резервную копию: Я → Настройки → Сохранить копию.')),500);
})();
