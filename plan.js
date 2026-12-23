'use strict';
// Планування тижня, список покупок і заготовки. Використовує функції з app.js (викликаються вже після його завантаження).

// З чого складаються «тарілки»
const POOL = {
b:{c:['oats','buckwheat','bread','millet','crisp'],p:['eggs','cottage','yogurt','skyr'],f:['nuts','cheese','butter','avocado']},
l:{p:['chicken','turkey','pork','beef','mince'],c:['buckwheat','brownrice','bulgur','couscous','wpasta','batat'],f:['olive','oil','seeds'],v:['cucumber','tomato','pepper','greens','cabbage','carrot','beet','zucchini']},
d:{p:['chicken','turkey','whitefish','redfish','eggs','pork'],f:['olive','oil','seeds','avocado'],v:['cucumber','tomato','pepper','greens','cabbage','zucchini','eggplant','mushroom']}};
// Страви з рідкісними чи «перекусними» інгредієнтами не пропонуємо самі, але їх можна обрати вручну
const NOT_AUTO = ['Хрусткий нут','Домашня гранола','Салат з інжиром','Тартар із краба та огірка','Спаржа в беконі'];

const shuffle = a => a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const portion = m => Math.min(1.5,Math.max(0.5,Math.round(m*4)/4));
const allRecipes = () => RECIPES.concat(st.recipes);

// Додає відсутні частини прийому та розподіляє порції
function compose(k,base,extra){
  const want=goal(k), list=base.map(id=>({id,c:food(id).c})).filter(i=>i.c!=='dr'&&i.c!=='s');
  const ok = id => {const fl=food(id).fl;return !fl.includes('r')&&!fl.includes('k')&&!(k==='d'&&fl.includes('d'))};
  for(const c of Object.keys(want)){
    const need = c==='v'?2:1;
    let have=list.filter(i=>i.c===c).length;
    if(have>=need || (!MUST[k].includes(c) && have)) continue;
    const options=shuffle(extra.filter(id=>food(id).c===c&&ok(id))).concat(shuffle((POOL[k][c]||[]).filter(ok)));
    for(const id of options){if(have>=need)break;if(!list.some(i=>i.id===id)){list.push({id,c});have++}}
  }
  return list.map(i=>({id:i.id,m:portion((want[i.c]||1)/list.filter(x=>x.c===i.c).length)}));
}
const fromRecipe = (k,r) => ({r:r.n,items:compose(k,r.need,r.opt)});
const plate = k => ({items:compose(k,[],[])});

function candidates(k){
  return shuffle(allRecipes().filter(r=>r.m.includes(k)&&!NOT_AUTO.includes(r.n)&&!(k==='d'&&r.need.some(i=>food(i).fl.includes('d')))));
}
const copy = d => d && {...d,items:d.items.map(i=>({...i}))};

function fillWeek(){
  const start=today(), week={}, pattern={b:[0,1,2,0,1,2,0],l:[0,0,1,1,2,2,3],d:[0,1,1,2,2,3,3]};
  const set={};
  for(const k of Object.keys(MEALS)){
    const recs=candidates(k), mine=shuffle(st.dishes.filter(d=>sum(d.items).p&&(k!=='d'||!sum(d.items).c))).slice(0,1);
    // чергуємо рецепти, прості тарілки та ваші збережені страви
    set[k]=[0,1,2,3].map(n=>n===0&&mine.length?{d:mine[0].n,items:mine[0].items.map(i=>({...i}))}:n%2===0&&recs.length?fromRecipe(k,recs.pop()):n===3&&recs.length?fromRecipe(k,recs.pop()):plate(k));
    set[k]=shuffle(set[k]);
  }
  for(let i=0;i<7;i++) week[shift(start,i)]={b:copy(set.b[pattern.b[i]]),l:copy(set.l[pattern.l[i]]),d:copy(set.d[pattern.d[i]])};
  st.plan={start,days:week,done:{},own:[]};
  saveSt();
}

function dishName(x){
  if(x.r){const r=allRecipes().find(r=>r.n===x.r);if(r)return recipe(r).n}
  if(x.d) return x.d;
  return x.items.filter(i=>['p','c','v'].includes(food(i.id).c)).map(i=>food(i.id).n.replace(/ \(.*\)/,'')).join(' + ');
}
const weekday = d => new Date(d+'T12:00').toLocaleDateString(L('uk','ru'),{weekday:'short',day:'numeric',month:'numeric'});
const planDates = () => st.plan?[0,1,2,3,4,5,6].map(i=>shift(st.plan.start,i)):[];

// ---------- покупки ----------
// Скільки купувати сирого на 1 г готового
const RAW = {chicken:1.3,turkey:1.3,beef:1.4,pork:1.4,mince:1.3,whitefish:1.3,redfish:1.3,shrimp:1.3,mushroom:1.3,
buckwheat:0.35,bulgur:0.35,millet:0.35,couscous:0.4,quinoa:0.35,brownrice:0.35,whiterice:0.35,semolina:0.2,oats:0.35,wpasta:0.4,pasta:0.4,lentil:0.4,beans:0.4,chickpea:0.4};
const GROUPS = () => [
  [L('М’ясо та риба','Мясо и рыба'),['chicken','turkey','beef','pork','mince','ham','smoked','whitefish','redfish','tuna','shrimp','crab','fatmeat','fatmince','bacon','prosciutto','sausage','saltfish','herring','caviar']],
  [L('Молочне та яйця','Молочное и яйца'),['eggs','cottage','yogurt','skyr','pudding','kefir','milk','brynza','mozz','braid','butter','cheese','creamcheese','bluecheese','sourcream','cream','latte']],
  [L('Крупи, хліб, бобові','Крупы, хлеб, бобовые'),['oats','buckwheat','bulgur','millet','couscous','quinoa','brownrice','whiterice','semolina','wpasta','pasta','corn','popcorn','bread','crisp','tortilla','lavash','wflour','flour','starch','ricepaper','lentil','beans','chickpea','peas','edamame']],
  [L('Овочі та зелень','Овощи и зелень'),foods().filter(f=>f.c==='v').map(f=>f.id).concat('potato','batat')],
  [L('Фрукти','Фрукты'),foods().filter(f=>f.c==='fr').map(f=>f.id)],
  [L('Олії, горіхи, інше','Масла, орехи, прочее'),null]];

function totals(){
  const t={};
  for(const d of planDates()) for(const k of Object.keys(MEALS)){
    const x=st.plan.days[d]?.[k]; if(!x) continue;
    for(const i of x.items){const f=food(i.id);t[i.id]=(t[i.id]||0)+grams(f)*i.m*st.people[k]}
  }
  return t;
}
function amount(id,cooked){
  if(!cooked) return L('за смаком','по вкусу');
  if(id==='eggs') return Math.ceil(cooked/50)+' '+L('шт.','шт.');
  const g=Math.ceil(cooked*(RAW[id]||1)/10)*10;
  const dry=RAW[id]<1?L(' сухого',' сухого'):'';
  return (g>=1000?'≈ '+num(Math.ceil(g/100)/10)+' кг':'≈ '+g+' г')+dry;
}
function shopping(){
  const t=totals(), left=new Set(Object.keys(t)), out=[];
  for(const [name,ids] of GROUPS()){
    const rows=[...(ids||left)].filter(id=>left.has(id)).map(id=>({id,n:food(id).n.replace(/ \(.*\)/,''),q:amount(id,t[id])}));
    rows.forEach(r=>left.delete(r.id));
    if(rows.length) out.push({name,rows});
  }
  if(st.plan.own.length) out.push({name:L('Додано вручну','Добавлено вручную'),rows:st.plan.own.map((n,i)=>({id:'own'+i,n,q:'',own:i}))});
  return out;
}
function shoppingText(){
  return shopping().map(g=>{const rows=g.rows.filter(r=>!st.plan.done[r.id]);return rows.length?g.name+':\n'+rows.map(r=>'• '+r.n+(r.q?' — '+r.q:'')).join('\n'):''}).filter(Boolean).join('\n\n');
}

// ---------- заготовки ----------
function prep(){
  const map=new Map();
  for(const d of planDates()) for(const k of Object.keys(MEALS)){
    const x=st.plan.days[d]?.[k]; if(!x) continue;
    const key=k+dishName(x), e=map.get(key)||{n:dishName(x),k,days:[],x};
    e.days.push(d); map.set(key,e);
  }
  return [...map.values()];
}

// ---------- екран ----------
function vPlan(){
  const sub=planView;
  let h=`<h1>${L('План на тиждень','План на неделю')}</h1><div class="chips">${[['menu',L('Меню','Меню')],['shop',L('Покупки','Покупки')],['prep',L('Заготовки','Заготовки')]].map(([k,n])=>`<button class="${sub===k?'on':''}" data-a="planview" data-v="${k}">${n}</button>`).join('')}</div>`;
  h+=`<section><h2>${L('Порції на сім’ю','Порции на семью')}</h2><p class="small">${L('У скільки разів більше за твою порцію. Ти = 1, дорослий чоловік ≈ 1,3, дитина ≈ 0,5.','Во сколько раз больше твоей порции. Ты = 1, взрослый мужчина ≈ 1,3, ребёнок ≈ 0,5.')}</p>
  <div class="people">${Object.entries(MEALS).map(([k,n])=>`<label>${n}<input type="number" min="1" max="15" step="0.5" inputmode="decimal" data-c="people" data-k="${k}" value="${st.people[k]}"></label>`).join('')}</div></section>`;
  if(!st.plan) return h+`<section><p>${L('Застосунок запропонує меню на 7 днів, а ти заміниш те, що не до смаку.','Приложение предложит меню на 7 дней, а ты заменишь то, что не по вкусу.')}</p><button class="primary wide" data-a="planfill">${L('Скласти меню','Составить меню')}</button></section>`;
  const old=shift(st.plan.start,6)<today();
  if(old) h+=`<section><p class="need">${L('Цей тиждень уже минув.','Эта неделя уже прошла.')}</p><div class="actions"><button class="primary" data-a="planfill">${L('Нове меню','Новое меню')}</button><button data-a="planrepeat">${L('Повторити це меню','Повторить это меню')}</button></div></section>`;
  if(sub==='menu'){
    h+=planDates().map(d=>`<section><h2>${weekday(d)}</h2>${Object.entries(MEALS).map(([k,n])=>{const x=st.plan.days[d]?.[k];return `<button class="item" data-a="planpick" data-k="${k}" data-v="${d}"><span><small>${n}</small>${x?esc(dishName(x)):'+ '+L('додати','добавить')}</span></button>`}).join('')}</section>`).join('');
    h+=`<button class="wide" data-a="planfill">${L('Скласти заново','Составить заново')}</button>`;
  }
  if(sub==='shop'){
    h+=shopping().map(g=>`<section><h2>${g.name}</h2>${g.rows.map(r=>`<div class="row"><label class="check buy"><input type="checkbox" data-c="bought" data-k="${r.id}" ${st.plan.done[r.id]?'checked':''}> <span>${esc(r.n)}</span> <b>${r.q}</b></label>${r.own!=null?`<button data-a="owndel" data-v="${r.own}" aria-label="${L('видалити','удалить')}">✕</button>`:''}</div>`).join('')}</section>`).join('');
    h+=`<p class="small">${L('Познач те, що вже є вдома або куплено: воно не потрапить у надісланий список. Кількість приблизна, м’ясо вказане сирим, крупи сухими. Спеції та соуси дивись у рецептах.','Отметь то, что уже есть дома или куплено: это не попадёт в отправленный список. Количество примерное, мясо указано сырым, крупы сухими. Специи и соусы смотри в рецептах.')}</p>
    <div class="actions"><button data-a="ownadd">+ ${L('Своя позиція','Своя позиция')}</button><button class="primary" data-a="planshare">${L('Надіслати список','Отправить список')}</button></div>`;
  }
  if(sub==='prep'){
    h+=`<section><p class="small">${L('Готову їжу в холодильнику зберігай не довше 3–4 днів. Те, що на кінець тижня, заморозь або приготуй пізніше.','Готовую еду в холодильнике храни не дольше 3–4 дней. То, что на конец недели, заморозь или приготовь позже.')}</p></section>`;
    h+=prep().map(e=>{const r=e.x.r&&allRecipes().find(r=>r.n===e.x.r);return `<section><details><summary><b>${esc(e.n)}</b><small>${MEALS[e.k]}: ${e.days.map(weekday).join(', ')} · ${L('порцій','порций')}: ${num(e.days.length*st.people[e.k])}</small></summary>
    <ul>${e.x.items.map(i=>{const f=food(i.id);return `<li>${esc(f.n.replace(/ \(.*\)/,''))}: ${amount(i.id,grams(f)*i.m*st.people[e.k]*e.days.length)}</li>`}).join('')}</ul>${r?`<p>${esc(recipe(r).how)}</p>`:''}</details></section>`}).join('');
  }
  return h;
}

function vPlanSheet(){
  const {d,k}=sheet, x=st.plan.days[d]?.[k];
  const list=allRecipes().filter(r=>r.m.includes(k));
  return `<header><h2>${MEALS[k]}, ${weekday(d)}</h2><button data-a="close">${L('Готово','Готово')}</button></header>
  ${x?`<section><b>${esc(dishName(x))}</b><ul>${x.items.map(i=>`<li>${esc(food(i.id).n)}: ${num(i.m)}</li>`).join('')}</ul></section>`:''}
  <label class="check"><input type="checkbox" id="both" ${sheet.both?'checked':''}> ${L('І на наступний день теж','И на следующий день тоже')}</label>
  <button class="wide primary" data-a="planset" data-v="plate">${L('Інша проста тарілка','Другая простая тарелка')}</button>
  ${st.dishes.length?`<h2>${L('Мої страви','Мои блюда')}</h2>`+st.dishes.map((m,i)=>`<button class="item" data-a="planset" data-v="d${i}">${esc(m.n)}</button>`).join(''):''}
  <h2>${L('Рецепти','Рецепты')}</h2>${list.map(r=>`<button class="item" data-a="planset" data-v="r${esc(r.n)}">${esc(recipe(r).n)}</button>`).join('')}
  ${x?`<button class="wide" data-a="planset" data-v="none">${L('Прибрати з плану','Убрать из плана')}</button>`:''}`;
}

let planView='menu';
const PLAN_ACT = {
  planview:v=>{planView=v},
  planfill:()=>{if(st.plan&&!confirm(L('Замінити поточне меню новим?','Заменить текущее меню новым?')))return;fillWeek();planView='menu'},
  planrepeat:()=>{const old=planDates().map(d=>st.plan.days[d]), start=today(), days={};old.forEach((x,i)=>days[shift(start,i)]=x);st.plan={start,days,done:{},own:[]};saveSt()},
  planpick:(v,k)=>{sheet={type:'planpick',d:v,k,both:false}},
  planset:v=>{
    const {d,k}=sheet, both=document.querySelector('#both').checked;
    let x=null;
    if(v==='plate') x=plate(k);
    else if(v[0]==='d') x={d:st.dishes[+v.slice(1)].n,items:st.dishes[+v.slice(1)].items.map(i=>({...i}))};
    else if(v[0]==='r') x=fromRecipe(k,allRecipes().find(r=>r.n===v.slice(1)));
    const dates=[d].concat(both&&planDates().includes(shift(d,1))?[shift(d,1)]:[]);
    for(const day_ of dates){(st.plan.days[day_]=st.plan.days[day_]||{})[k]=copy(x)}
    st.plan.done={}; saveSt();
    // після «іншої тарілки» лишаємо вікно відкритим, щоб можна було гортати варіанти
    sheet = v==='plate'?{type:'planpick',d,k,both}:null;
  },
  planeat:(v,k)=>{addItems(k,st.plan.days[date][k].items)},
  ownadd:()=>{const n=prompt(L('Що додати в список?','Что добавить в список?'));if(n){st.plan.own.push(n);saveSt()}},
  owndel:v=>{st.plan.own.splice(+v,1);st.plan.done={};saveSt()},
  planshare:async()=>{
    const text=shoppingText(); if(!text) return alert(L('Усе вже позначено.','Всё уже отмечено.'));
    if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
    try{await navigator.clipboard.writeText(text);alert(L('Список скопійовано.','Список скопирован.'))}catch{prompt(L('Скопіюй список:','Скопируй список:'),text)}
  }
};

document.addEventListener('change',e=>{
  const c=e.target.dataset.c, k=e.target.dataset.k;
  if(c==='people'){st.people[k]=Math.min(15,Math.max(1,parseFloat(e.target.value.replace(',','.'))||1));saveSt()}
  if(c==='bought'){st.plan.done[k]=e.target.checked;saveSt()}
});
