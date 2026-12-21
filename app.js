'use strict';
const CATS = {p:['Білок','palm','долоня'],c:['Вуглеводи','fist','кулак'],f:['Жири','thumb','великий палець'],v:['Овочі','fist','кулак'],fr:['Фрукти','fist','кулак / жменя'],s:['Солодке','cup','жменя (до 50 г)'],dr:['Напої','cup','чашка']};
const MEALS = {b:'Сніданок',l:'Обід',d:'Вечеря'};
const GOAL = {b:{p:1,c:1,f:1},l:{p:1,c:1.5,f:1.5,v:2},d:{p:1,f:1.5,v:2}};
const MUST = {b:['c'],l:['c','p','v'],d:['p','v']};
const SIZES = [[0.5,'менше−'],[0.75,'менше'],[1,'рівно'],[1.25,'більше'],[1.5,'більше+']];
const MOTIV = ['Не ідеально, а регулярно. Один запис уже крок.','Пропуск чи зрив нічого не обнуляє: наступний прийом звичайний.','Ти не на дієті до понеділка, ти вчишся їсти так, щоб не втомлюватися.','Голод чи апетит? Зупинись на хвилину й прислухайся.','Смачна й гарна тарілка насичує краще.','Дивись на тиждень, а не на один день.','Свіжі овочі можна понад порцію.'];
const MEASURES = ['Шия','Груди','Права рука','Ліва рука','Талія','Стегна','Праве стегно','Ліве стегно','Права гомілка','Ліва гомілка'];

let days = {}, st = {custom:[],recipes:[],dishes:[],have:[],hands:{},times:{b:'08:00',l:'13:00',d:'18:30',w:'07:10'},backup:''};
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
function put(k,v){if(!db)return;const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.onerror=t.onabort=()=>alert('Не вдалося зберегти. Звільни місце на телефоні та зроби резервну копію.')}
const saveDays = () => put('days',days), saveSt = () => put('st',st);

const foods = () => FOODS.map(a=>({id:a[0],n:a[1],c:a[2],fl:a[3]||''})).concat(st.custom);
const food = id => foods().find(f=>f.id===id) || {id,n:'(видалений продукт)',c:'dr',fl:''};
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
const ZONE={palm:'#1fb4ae',fist:'#ee8f1c',thumb:'#f5c400',cup:'#d9508a'}, VEG='#5f9e1f';
function hand(type,cat){
  if(st.hands[type]) return `<img src="${st.hands[type]}" alt="">`;
  const [box,path]=ART[type], color=cat==='v'?VEG:cat==='fr'?'#e0552f':ZONE[type];
  return `<svg viewBox="${box}" aria-hidden="true"><image href="${type}.jpg" width="1024" height="1024"/><path d="${path}" fill="${color}" fill-opacity=".42" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke" stroke-dasharray="4 3"/></svg>`;
}
const MEASURE={palm:['Долоня','без пальців, товщиною як долоня'],fist:['Кулак','стиснута кисть'],thumb:['Великий палець','увесь палець, від кінчика до основи. Це приблизно 1 столова ложка'],cup:['Жменя','скільки вміщується в складеній долоні']};
function hands(cat,m){
  let h='';
  for(let left=m;left>0.01;left-=1){const part=Math.min(1,left);const g=hand(CATS[cat][1],cat);h+=`<span class="hand"><span class="ghost">${g}</span><span class="fill" style="width:${part*100}%">${g}</span></span>`}
  return `<span class="hands">${h}</span>`;
}

// ---------- підрахунки ----------
function sum(items){const t={};for(const i of items){const c=food(i.id).c;t[c]=(t[c]||0)+i.m}return t}
function missing(k,items){
  const t=sum(items), out=[];
  for(const [c,g] of Object.entries(GOAL[k])){const left=g-(t[c]||0);if((t[c]||0)<g*0.75) out.push({c,left,must:MUST[k].includes(c)})}
  return out;
}
function tips(k){
  const d=day(), m=d.meals[k]; if(!m||!m.items.length) return [];
  const out=[], fs=m.items.map(i=>food(i.id)), t=m.time||st.times[k];
  const late=mins(t)>=960;
  if(late && fs.some(f=>['c','fr','s'].includes(f.c))) out.push('Вуглеводи, фрукти й солодке краще до 16:00.');
  if(late && fs.some(f=>f.fl.includes('d'))) out.push('Після 16:00 молочне краще безлактозне або пропустити.');
  if(fs.some(f=>f.c==='s') && !fs.some(f=>f.c==='c')) out.push('Солодке краще разом з вуглеводами, не окремо.');
  for(const o of Object.keys(MEALS)) if(o!==k){const om=d.meals[o];if(om&&om.items.length&&om.time&&mins(t)>mins(om.time)&&mins(t)-mins(om.time)<180) out.push('Від попереднього прийому минуло менше 3 годин.')}
  if(k==='d' && mins(t)>1170) out.push('Вечеря після 19:30: постарайся лягти не раніше ніж за 3 години.');
  const tot=sum(m.items);
  for(const [c,g] of Object.entries(GOAL[k])) if((tot[c]||0)>g*1.25 && c!=='v') out.push(`${CATS[c][0]}: більше за орієнтир. Нічого страшного, просто зверни увагу.`);
  if(k==='d' && tot.c) out.push('За планом вечеря без вуглеводів.');
  return [...new Set(out)];
}
function weekCount(flag){let n=0;for(let i=0;i<7;i++){const d=days[shift(date,-i)];if(!d)continue;for(const m of Object.values(d.meals))n+=m.items.filter(x=>food(x.id).fl.includes(flag)).length}return n}
function usage(){const u={};for(const d of Object.values(days))for(const m of Object.values(d.meals))for(const i of m.items)u[i.id]=(u[i.id]||0)+1;return u}

// ---------- екрани ----------
function vToday(){
  const d=day(), all=Object.values(d.meals).flatMap(m=>m.items), t=sum(all);
  const bar=(c,g)=>{const v=t[c]||0;return `<div class="bar"><span>${CATS[c][0]}</span><i><b style="width:${Math.min(100,v/g*100)}%"></b></i><em>${num(v)} з ${num(g)}</em></div>`};
  const extra=(t.fr||0)+(t.s||0), rare=weekCount('r'), deli=weekCount('k');
  let h=`<div class="nav"><button data-a="day" data-v="-1">‹</button><h1>${date===today()?'Сьогодні':date.split('-').reverse().join('.')}</h1><button data-a="day" data-v="1" ${date>=today()?'disabled':''}>›</button></div>
  <p class="motiv">${MOTIV[new Date(date).getDate()%MOTIV.length]}</p>
  <section>${bar('p',3)}${bar('c',2.5)}${bar('f',4)}${bar('v',4)}<p class="small">Фрукти й солодке: ${num(extra)} з 2${extra>2?' (вище орієнтиру)':''}. За 7 днів: «рідкі» вуглеводи ${rare}${rare>1?' (план: не більше 1)':''}, ковбасні вироби ${deli}.</p></section>`;
  for(const [k,name] of Object.entries(MEALS)){
    const m=d.meals[k]||{items:[],photos:[]}, miss=missing(k,m.items);
    const need=miss.filter(x=>x.must), opt=miss.filter(x=>!x.must);
    h+=`<section><div class="row"><h2>${name}</h2>${m.items.length?`<input type="time" data-c="time" data-k="${k}" value="${esc(m.time)}">`:''}</div>`;
    h+=m.items.map((i,n)=>{const f=food(i.id);return `<button class="item" data-a="edit" data-k="${k}" data-v="${n}"><span>${esc(f.n)}<small>${SIZES.find(s=>s[0]===i.m)?.[1]||''}</small></span>${f.c==='dr'?'':hands(f.c,i.m)}</button>`}).join('');
    h+=need.length?`<p class="need">Ще додай: ${need.map(x=>`${CATS[x.c][0].toLowerCase()} ${num(x.left)} (${CATS[x.c][2]})`).join(', ')}</p>`:(m.items.length?'<p class="done">✓ Основне є</p>':'');
    if(opt.length) h+=`<p class="small">За бажанням: ${opt.map(x=>CATS[x.c][0].toLowerCase()).join(', ')}</p>`;
    h+=tips(k).map(x=>`<p class="tip">${x}</p>`).join('');
    if(m.photos.length) h+=`<div class="photos">${m.photos.map((p,n)=>`<button data-a="delphoto" data-k="${k}" data-v="${n}"><img src="${p}" alt="фото страви"></button>`).join('')}</div>`;
    h+=`<div class="actions"><button class="primary" data-a="add" data-k="${k}">+ Додати</button><label class="btn">Фото<input type="file" accept="image/*" data-c="photo" data-k="${k}" hidden></label>
    <button data-a="yesterday" data-k="${k}">Як учора</button>${m.items.length?`<button data-a="savedish" data-k="${k}">Зберегти страву</button>`:''}<button data-a="feel" data-k="${k}">Голод і настрій${m.hunger||m.mood?' ✓':''}</button></div></section>`;
  }
  return h;
}

function vDiary(){
  const d=day(), ms=d.measures||{};
  const weeks={};for(const [k,v] of Object.entries(days))if(v.weight){const x=new Date(k+'T12:00');x.setDate(x.getDate()-(x.getDay()+6)%7);(weeks[iso(x)]=weeks[iso(x)]||[]).push(v.weight)}
  const pts=Object.keys(weeks).sort().slice(-12).map(k=>[k,weeks[k].reduce((a,b)=>a+b,0)/weeks[k].length]);
  let chart='';
  if(pts.length){const ys=pts.map(p=>p[1]),lo=Math.min(...ys)-0.5,hi=Math.max(...ys)+0.5;
    const xy=pts.map((p,i)=>[20+i*(280/Math.max(1,pts.length-1)),100-(p[1]-lo)/(hi-lo)*80]);
    chart=`<svg viewBox="0 0 320 120" class="chart"><polyline points="${xy.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2"/>${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3" fill="var(--accent)"/>${i===0||i===xy.length-1?`<text x="${x}" y="${y-8}" text-anchor="middle">${num(Math.round(pts[i][1]*10)/10)}</text>`:''}`).join('')}</svg><p class="small">Середня вага за тиждень, кг</p>`}
  const f=(label,key,type,val,extra='')=>`<label class="field">${label}<input type="${type}" data-c="diary" data-k="${key}" value="${esc(val)}" ${extra}></label>`;
  return `<div class="nav"><button data-a="day" data-v="-1">‹</button><h1>${date.split('-').reverse().join('.')}</h1><button data-a="day" data-v="1" ${date>=today()?'disabled':''}>›</button></div>
  <section><h2>Вага</h2>${f('кг','weight','number',d.weight||'','step="0.1" inputmode="decimal"')}${chart}</section>
  <section><h2>Сон</h2>${f('Заснула','from','time',d.from||'')}${f('Прокинулась','to','time',d.to||'')}</section>
  <section><h2>Тренування та цикл</h2>${f('Тренування (що і скільки)','workout','text',d.workout||'')}<label class="check"><input type="checkbox" data-c="diary" data-k="cycle" ${d.cycle?'checked':''}> Дні менструації</label></section>
  <section><h2>Заміри, см (раз на тиждень)</h2>${MEASURES.map((n,i)=>f(n,'m'+i,'number',ms[i]||'','inputmode="decimal"')).join('')}</section>`;
}

function vIdeas(){
  const have=new Set(st.have), list=foods().filter(f=>!['s','dr'].includes(f.c));
  const recs=RECIPES.concat(st.recipes).filter(r=>r.m.includes(ideaMeal)).map(r=>({r,miss:r.need.filter(i=>!have.has(i)),used:r.need.concat(r.opt).filter(i=>have.has(i)).length}));
  const ok=recs.filter(x=>have.size?x.used&&x.miss.length<=2:true).sort((a,b)=>a.miss.length-b.miss.length||b.used-a.used);
  const u=usage(), plate=[];
  for(const c of Object.keys(GOAL[ideaMeal])){
    let opts=list.filter(f=>f.c===c&&have.has(f.id)&&!(ideaMeal==='d'&&f.fl.includes('d'))).sort((a,b)=>(u[a.id]||0)-(u[b.id]||0));
    if(opts.length) plate.push({f:opts[new Date().getDate()%opts.length],m:GOAL[ideaMeal][c]});
  }
  const lacks=Object.keys(GOAL[ideaMeal]).filter(c=>MUST[ideaMeal].includes(c)&&!plate.some(p=>p.f.c===c));
  let h=`<h1>Ідеї страв</h1><div class="chips">${Object.entries(MEALS).map(([k,n])=>`<button class="${k===ideaMeal?'on':''}" data-a="ideameal" data-v="${k}">${n}</button>`).join('')}</div>
  <section><div class="row"><h2>Що є вдома (${have.size})</h2><button data-a="pick">Обрати</button></div><p class="small">${st.have.map(i=>esc(food(i).n)).join(', ')||'Познач продукти, і я підберу страви.'}</p></section>`;
  if(plate.length) h+=`<section><h2>Тарілка з того, що є</h2>${plate.map(p=>`<div class="item"><span>${esc(p.f.n)}</span>${hands(p.f.c,p.m)}</div>`).join('')}${lacks.length?`<p class="need">Бракує: ${lacks.map(c=>CATS[c][0].toLowerCase()).join(', ')}</p>`:''}<button class="primary" data-a="useplate" data-v="${plate.map(p=>p.f.id+':'+p.m).join(',')}">У щоденник</button></section>`;
  h+=ok.map(({r,miss})=>`<section><details><summary><b>${esc(r.n)}</b><small>${have.size?(miss.length?'не вистачає: '+miss.map(i=>esc(food(i).n)).join(', '):'✓ все є'):''}</small></summary><p><b>Продукти:</b> ${esc(r.x)}</p><p>${esc(r.how)}</p><button class="primary" data-a="userecipe" data-v="${esc(r.n)}">У щоденник</button></details></section>`).join('')||'<p class="small">Поки немає збігів. Познач більше продуктів.</p>';
  return h+'<button class="wide" data-a="myrecipe">+ Мій рецепт</button>';
}

function vReport(){
  return `<h1>Звіт</h1><section><label class="field">З<input type="date" id="from" value="${shift(today(),-6)}"></label><label class="field">По<input type="date" id="to" value="${today()}"></label><button class="primary wide" data-a="report">Сформувати файл із фото</button><p class="small">Файл відкривається в браузері. Його можна надіслати тому, кому захочеш.</p></section>`;
}

function vSettings(){
  const t=st.times;
  return `<h1>Налаштування</h1>
  <section><details><summary><b>Про програму</b></summary>
  <p><b>Ідея.</b> Без зважування й калорій: кожен прийом складається з кількох частин, а розмір порції міряємо рукою.</p>
  <p><b>День:</b> 3 прийоми. Білок 3 долоні, вуглеводи 2,5 кулака, жири 4 великі пальці, овочі 4 кулаки. Фрукти й солодке разом не більше 2 порцій.</p>
  <p><b>Сніданок:</b> обов’язково вуглеводи; білок і жир за бажанням.<br><b>Обід:</b> вуглеводи, білок, овочі; жир за бажанням.<br><b>Вечеря:</b> білок і овочі, без вуглеводів.</p>
  <p><b>Порції:</b> менше− 0,5; менше 0,75; рівно 1; більше 1,25; більше+ 1,5 міри.</p>
  <p><b>Міри:</b> долоня без пальців (білок), кулак (гарнір, овочі, фрукт), великий палець (жир), жменя (ягоди, солодке). Це орієнтир: на першому тижні один раз перевір свої міри вагами.</p>
  <p><b>Час:</b> вуглеводи й солодке до 16:00, між прийомами від 3 годин, вечеря за 3 години до сну.</p>
  <p><b>Після зриву чи пропуску:</b> наступний прийом звичайний. Без голодування й «з понеділка».</p>
  <p class="small">Це помічник для звички, а не медична порада. За будь-яких захворювань зміни в харчуванні обговорюй з лікарем.</p></details></section>
  <section><details><summary><b>Гарніри в ложках</b></summary><p class="small">Скільки приблизно в 1 кулаку. Ложка столова, з гіркою.</p>
  ${Object.entries(SPOONS).map(([id,[a,b]])=>`<div class="item"><span>${esc(food(id).n)}</span><span>${a} готового${b?` / ${b} сухого`:''}</span></div>`).join('')}
  ${Object.entries(PIECES).map(([id,t])=>`<div class="item"><span>${esc(food(id).n)}</span><span>${t}</span></div>`).join('')}
  <p class="small">Ложки різні, тому один раз перевір вагами: кулак гарніру це близько 120 г готового.</p></details></section>
  <section><details><summary><b>Жири: що таке 1 палець</b></summary><p class="small">Увесь великий палець, приблизно 1 столова ложка (≈15 г). На день 4 пальці. Жир, на якому готуєш, теж рахуй.</p>
  ${Object.entries(FATS).map(([id,t])=>`<div class="item"><span>${esc(food(id).n)}</span><span>${t}</span></div>`).join('')}</details></section>
  <section><details><summary><b>Грамовки: вага 1 міри</b></summary><p class="small">Орієнтир для готової їжі. Зважувати щодня не треба: перевір свої міри один раз.</p>
  ${Object.keys(GRAMS_CAT).map(c=>`<h2>${CATS[c][0]}</h2>${foods().filter(f=>f.c===c&&grams(f)).map(f=>`<div class="item"><span>${esc(f.n)}</span><span>${grams(f)} г</span></div>`).join('')}`).join('')}</details></section>
  <section><h2>Фото моєї руки</h2><p class="small">Сфотографуй свою руку зблизька на однотонному тлі, рука по центру. Фото замінять малюнки й залишаться тільки на телефоні.</p>
  ${Object.entries(MEASURE).map(([k,[n,hint]])=>`<div class="item"><span>${n}<small>${hint}</small></span><span class="hand">${hand(k)}</span><label class="btn">${st.hands[k]?'Змінити':'Додати'}<input type="file" accept="image/*" data-c="hand" data-k="${k}" hidden></label>${st.hands[k]?`<button data-a="delhand" data-v="${k}" aria-label="прибрати фото">✕</button>`:''}</div>`).join('')}</section>
  <section><h2>Нагадування</h2>${[['b','Сніданок'],['l','Обід'],['d','Вечеря'],['w','Зважування']].map(([k,n])=>`<label class="field">${n}<input type="time" data-c="rem" data-k="${k}" value="${t[k]}"></label>`).join('')}<button class="primary wide" data-a="ics">Додати в календар</button><p class="small">Якщо зміниш час, видали старі події в календарі й додай знову.</p></section>
  <section><h2>Резервна копія</h2><p class="small">Дані є лише на цьому телефоні. ${st.backup?'Остання копія: '+st.backup.split('-').reverse().join('.'):'Копії ще не було.'}</p><div class="actions"><button class="primary" data-a="backup">Зберегти копію</button><label class="btn">Відновити<input type="file" accept=".json,application/json" data-c="restore" hidden></label></div></section>`;
}

// ---------- вікна ----------
function vSheet(){
  const s=sheet;
  if(s.type==='add'||s.type==='pick'){
    const u=usage(), cats=s.type==='pick'?['p','c','f','v','fr']:Object.keys(CATS);
    let list=foods().filter(f=>cats.includes(f.c) && (query?f.n.toLowerCase().includes(query.toLowerCase()):f.c===s.cat));
    list.sort((a,b)=>(u[b.id]||0)-(u[a.id]||0));
    const chips=cats.map(c=>`<button class="${c===s.cat&&!query?'on':''}" data-a="cat" data-v="${c}">${CATS[c][0]}</button>`).join('')+(s.type==='add'?`<button class="${s.cat==='my'?'on':''}" data-a="cat" data-v="my">Мої страви</button>`:'');
    let body;
    if(s.cat==='my'&&!query) body=st.dishes.map((d,i)=>`<div class="row"><button class="item" data-a="usedish" data-v="${i}">${esc(d.n)}</button><button data-a="deldish" data-v="${i}" aria-label="видалити">✕</button></div>`).join('')||'<p class="small">Тут з’являться страви, які ти збережеш кнопкою «Зберегти страву».</p>';
    else body=list.map(f=>`<button class="item ${s.type==='pick'&&st.have.includes(f.id)?'on':''}" data-a="${s.type==='pick'?'toggle':'food'}" data-v="${f.id}">${esc(f.n)}</button>`).join('');
    return `<header><h2>${s.type==='pick'?'Що є вдома':MEALS[s.k]}</h2><button data-a="close">Готово</button></header><input type="search" id="q" placeholder="Пошук" value="${esc(query)}"><div class="chips">${chips}</div><div id="list">${body}</div>${s.type==='add'&&s.cat!=='my'?`<button class="wide" data-a="custom">+ Свій продукт у «${CATS[s.cat]?.[0]}»</button>`:''}`;
  }
  if(s.type==='size'){
    const f=food(s.id);
    return `<header><h2>${esc(f.n)}</h2><button data-a="back">Назад</button></header><p>Орієнтир на ${MEALS[s.k].toLowerCase()}: ${num(GOAL[s.k][f.c]||1)} (${CATS[f.c][2]})</p>
    <figure class="big">${hand(CATS[f.c][1],f.c)}<figcaption><b>${MEASURE[CATS[f.c][1]][0]}</b>: ${MEASURE[CATS[f.c][1]][1]}</figcaption></figure>
    ${grams(f)?`<p><b>1 міра ≈ ${grams(f)} г</b>${f.id==='eggs'?' (2 яйця)':''}${SPOONS[f.id]?.[1]?' готового':''}</p>`:''}
    ${SPOONS[f.id]?`<p class="small">1 кулак ≈ ${SPOONS[f.id][0]} ст. л. з гіркою готового${SPOONS[f.id][1]?`. Якщо вариш сама: ≈ ${SPOONS[f.id][1]} ст. л. сухого`:''}.</p>`:PIECES[f.id]?`<p class="small">1 кулак ≈ ${PIECES[f.id]}.</p>`:FATS[f.id]?`<p class="small">1 палець ≈ ${FATS[f.id].replace(/\.$/,'')}.</p>`:''}
    ${SIZES.map(([m,n])=>`<button class="item size" data-a="size" data-v="${m}"><span>${n}<small>${num(m)} ${m===1?'міра':'міри'}${grams(f)?`, ≈ ${Math.round(grams(f)*m/5)*5} г`:''}${SPOONS[f.id]?`, ≈ ${Math.round(SPOONS[f.id][0]*m)} ст. л.`:SOFT.includes(f.id)?`, ≈ ${num(Math.round(6*m)/2)} ч. л.`:''}</small></span>${hands(f.c,m)}</button>`).join('')}${s.n!=null?'<button class="wide" data-a="remove">Прибрати з прийому</button>':''}`;
  }
  if(s.type==='feel'){
    const m=day().meals[s.k]||{};
    return `<header><h2>Перед їжею</h2><button data-a="close">Готово</button></header><p>Наскільки ти голодна? (1 зовсім ні, 5 дуже)</p><div class="chips">${[1,2,3,4,5].map(n=>`<button class="${m.hunger===n?'on':''}" data-a="hunger" data-v="${n}">${n}</button>`).join('')}</div><p>Настрій</p><div class="chips">${['спокій','радість','втома','стрес','нудьга','сум','злість'].map(n=>`<button class="${m.mood===n?'on':''}" data-a="mood" data-v="${n}">${n}</button>`).join('')}</div>`;
  }
  if(s.type==='recipe'){
    return `<header><h2>Мій рецепт</h2><button data-a="close">Скасувати</button></header><label class="field">Назва<input id="rn"></label><label class="field">Продукти й кількість<textarea id="rx"></textarea></label><label class="field">Як готувати<textarea id="rh"></textarea></label>
    <p>Для яких прийомів</p>${Object.entries(MEALS).map(([k,n])=>`<label class="check"><input type="checkbox" name="rm" value="${k}" checked> ${n}</label>`).join('')}<p>Ключові продукти (для пошуку)</p><div class="scroll">${foods().filter(f=>!['dr','s'].includes(f.c)).map(f=>`<label class="check"><input type="checkbox" name="ri" value="${f.id}"> ${esc(f.n)}</label>`).join('')}</div><button class="primary wide" data-a="saverecipe">Зберегти</button>`;
  }
}

function render(){
  const y=scrollY, sy=$('#sheet').scrollTop;
  $('#main').innerHTML={today:vToday,diary:vDiary,ideas:vIdeas,report:vReport,settings:vSettings}[tab]();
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
  let h=`<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Звіт ${from} — ${to}</title><style>body{font-family:sans-serif;max-width:640px;margin:auto;padding:16px}img{max-width:48%;margin:4px}h2{border-bottom:1px solid #ccc}</style><h1>Звіт ${from} — ${to}</h1>`;
  for(let d=from;d<=to;d=shift(d,1)){const x=days[d];if(!x)continue;
    h+=`<h2>${d.split('-').reverse().join('.')}</h2><p>${[x.weight&&'вага '+x.weight+' кг',x.from&&'сон '+x.from+'–'+(x.to||'?'),x.workout&&'тренування: '+esc(x.workout),x.cycle&&'менструація'].filter(Boolean).join('; ')}</p>`;
    if(x.measures) h+=`<p>Заміри: ${MEASURES.map((n,i)=>x.measures[i]?n+' '+esc(x.measures[i]):'').filter(Boolean).join(', ')}</p>`;
    for(const [k,n] of Object.entries(MEALS)){const m=x.meals[k];if(!m)continue;
      const miss=missing(k,m.items).filter(z=>z.must).map(z=>CATS[z.c][0].toLowerCase());
      h+=`<h3>${n} ${m.time||''}</h3><ul>${m.items.map(i=>`<li>${esc(food(i.id).n)}: ${SIZES.find(s=>s[0]===i.m)?.[1]} (${num(i.m)})</li>`).join('')}</ul>`;
      if(m.items.length&&miss.length) h+=`<p>Бракувало: ${miss.join(', ')}</p>`;
      if(m.hunger||m.mood) h+=`<p>Голод: ${m.hunger||'—'}, настрій: ${esc(m.mood||'—')}</p>`;
      h+=m.photos.map(p=>`<img src="${p}">`).join('');
    }
  }
  return h;
}
function ics(){
  const d=today().replace(/-/g,'');
  const ev=[['b','Сніданок: запиши в Тарілку'],['l','Обід: запиши в Тарілку'],['d','Вечеря: запиши в Тарілку'],['w','Зважування натщесерце']].map(([k,n])=>`BEGIN:VEVENT\r\nUID:tarilka-${k}-${Date.now()}@local\r\nDTSTAMP:${d}T000000Z\r\nDTSTART:${d}T${st.times[k].replace(':','')}00\r\nDURATION:PT10M\r\nRRULE:FREQ=DAILY\r\nSUMMARY:${n}\r\nBEGIN:VALARM\r\nTRIGGER:PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:${n}\r\nEND:VALARM\r\nEND:VEVENT`).join('\r\n');
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//tarilka//UK\r\n${ev}\r\nEND:VCALENDAR\r\n`;
}
function shrink(file,max=1000,square=false){return new Promise((ok,no)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{
  const sw=square?Math.min(img.width,img.height):img.width, sh=square?sw:img.height, k=Math.min(1,max/Math.max(sw,sh)), c=document.createElement('canvas');
  c.width=sw*k;c.height=sh*k;c.getContext('2d').drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',0.75))};img.onerror=no;img.src=url})}

// ---------- дії ----------
function addItems(k,items){meal(k).items.push(...items.map(i=>({...i})));saveDays()}
const autoMeal = () => {const h=new Date().getHours();return h<11?'b':h<16?'l':'d'};
const act = {
  tab:v=>{tab=v;sheet=null}, day:v=>{date=shift(date,+v)}, close:()=>{sheet=null;query=''},
  add:(v,k)=>{sheet={type:'add',k,cat:k==='b'?'c':'p'};query=''},
  cat:v=>{sheet.cat=v;query=''},
  food:v=>{const f=food(v);if(f.c==='dr'){addItems(sheet.k,[{id:v,m:1}]);sheet=null}else sheet={type:'size',k:sheet.k,cat:sheet.cat,id:v};query=''},
  back:()=>{sheet=sheet.n!=null?null:{type:'add',k:sheet.k,cat:sheet.cat}},
  size:v=>{if(sheet.n!=null){meal(sheet.k).items[sheet.n].m=+v;saveDays();sheet=null}else{addItems(sheet.k,[{id:sheet.id,m:+v}]);sheet={type:'add',k:sheet.k,cat:sheet.cat}}},
  edit:(v,k)=>{const i=day().meals[k].items[+v];if(food(i.id).c==='dr'){if(confirm('Прибрати напій?')){meal(k).items.splice(+v,1);saveDays()}}else sheet={type:'size',k,id:i.id,n:+v}},
  remove:()=>{meal(sheet.k).items.splice(sheet.n,1);saveDays();sheet=null},
  yesterday:(v,k)=>{const p=days[shift(date,-1)]?.meals[k];if(!p?.items.length)return alert('Учора цей прийом не записаний.');if(day().meals[k]?.items.length&&!confirm('Замінити записане на вчорашнє?'))return;meal(k).items=p.items.map(i=>({...i}));saveDays()},
  savedish:(v,k)=>{const n=prompt('Назва страви');if(n){st.dishes.push({n,items:day().meals[k].items.map(i=>({...i}))});saveSt()}},
  usedish:v=>{addItems(sheet.k,st.dishes[+v].items);sheet=null},
  deldish:v=>{if(confirm('Видалити страву зі списку?')){st.dishes.splice(+v,1);saveSt()}},
  custom:()=>{const n=prompt('Назва продукту');if(n){st.custom.push({id:'x'+Date.now(),n,c:sheet.cat,fl:''});saveSt()}},
  feel:(v,k)=>{sheet={type:'feel',k}},
  hunger:v=>{meal(sheet.k).hunger=+v;saveDays()}, mood:v=>{meal(sheet.k).mood=v;saveDays()},
  delphoto:(v,k)=>{if(confirm('Видалити фото?')){meal(k).photos.splice(+v,1);saveDays()}},
  delhand:v=>{delete st.hands[v];saveSt()},
  ideameal:v=>{ideaMeal=v}, pick:()=>{sheet={type:'pick',cat:'p'};query=''},
  toggle:v=>{const i=st.have.indexOf(v);i<0?st.have.push(v):st.have.splice(i,1);saveSt()},
  useplate:v=>{date=today();addItems(ideaMeal,v.split(',').map(x=>{const [id,m]=x.split(':');return {id,m:+m}}));tab='today'},
  userecipe:v=>{
    const r=RECIPES.concat(st.recipes).find(r=>r.n===v), have=new Set(st.have), items=[];
    for(const id of r.need.concat(r.opt.filter(i=>have.has(i)))){const c=food(id).c;if(GOAL[ideaMeal][c]||c==='fr')items.push({id,c})}
    const count={};items.forEach(i=>count[i.c]=(count[i.c]||0)+1);
    date=today();addItems(ideaMeal,items.map(i=>({id:i.id,m:SIZES.reduce((b,[m])=>Math.abs(m-(GOAL[ideaMeal][i.c]||1)/count[i.c])<Math.abs(b-(GOAL[ideaMeal][i.c]||1)/count[i.c])?m:b,0.5)})));
    tab='today';alert('Додано. Перевір порції: натисни на продукт, щоб змінити.')},
  myrecipe:()=>{sheet={type:'recipe'}},
  saverecipe:()=>{const n=$('#rn').value.trim(),m=[...document.querySelectorAll('[name=rm]:checked')].map(e=>e.value).join(''),need=[...document.querySelectorAll('[name=ri]:checked')].map(e=>e.value);
    if(!n||!m||!need.length)return alert('Потрібні назва, прийом і хоча б один продукт.');
    if(RECIPES.concat(st.recipes).some(r=>r.n===n))return alert('Рецепт з такою назвою вже є.');
    st.recipes.push({n,m,need,opt:[],x:$('#rx').value,how:$('#rh').value});saveSt();sheet=null},
  report:async()=>{const a=$('#from').value,b=$('#to').value;if(!a||!b||a>b)return alert('Перевір дати.');await share(`zvit-${a}-${b}.html`,'text/html',report(a,b))},
  ics:()=>share('nahaduvannia.ics','text/calendar',ics()),
  backup:async()=>{if(await share(`tarilka-kopiia-${today()}.json`,'application/json',JSON.stringify({days,st}))){st.backup=today();saveSt();render()}}
};

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;const r=act[a](b.dataset.v,b.dataset.k);if(!(r instanceof Promise))render()});
document.addEventListener('input',e=>{if(e.target.id==='q'){query=e.target.value;const p=e.target.selectionStart;render();const q=$('#q');q.focus();q.setSelectionRange(p,p)}});
document.addEventListener('change',async e=>{
  const el=e.target,c=el.dataset.c,k=el.dataset.k;if(!c)return;
  if(c==='time'){meal(k).time=el.value;saveDays()}
  if(c==='rem'){st.times[k]=el.value||st.times[k];saveSt()}
  if(c==='photo'&&el.files[0]){try{const p=await shrink(el.files[0]);meal(k).photos.push(p);saveDays()}catch{alert('Не вдалося прочитати фото.')}}
  if(c==='hand'&&el.files[0]){try{st.hands[k]=await shrink(el.files[0],400,true);saveSt()}catch{alert('Не вдалося прочитати фото.')}}
  if(c==='diary'){const d=editDay();if(k==='cycle')d.cycle=el.checked;else if(k==='weight')d.weight=parseFloat(el.value)||undefined;else if(k[0]==='m'){(d.measures=d.measures||{})[k.slice(1)]=el.value}else d[k]=el.value;saveDays();if(k!=='weight')return}
  if(c==='restore'&&el.files[0]){try{const j=JSON.parse(await el.files[0].text());if(!j.days||!j.st)throw 0;if(!confirm('Замінити всі дані на дані з копії?'))return;days=j.days;st={...st,...j.st};saveDays();saveSt()}catch{alert('Це не файл копії.')}}
  render();
});

(async()=>{
  try{db=await open();days=await get('days')||{};st={...st,...await get('st')}}catch(e){alert('Браузер не дозволяє зберігати дані (можливо, приватний режим). Записи не збережуться.')}
  navigator.storage?.persist?.();
  const q=new URLSearchParams(location.search).get('tab'); if(q) tab=q;
  render();
  if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
  if(Object.keys(days).length>6 && (!st.backup||st.backup<shift(today(),-7))) setTimeout(()=>alert('Час зберегти резервну копію: Налаштування → Зберегти копію.'),500);
})();
