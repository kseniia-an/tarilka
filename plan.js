'use strict';
// Планування тижня, список покупок і заготовки. Використовує функції з app.js (викликаються вже після його завантаження).

// З чого складаються «тарілки»
const POOL = {
b:{c:['oats','buckwheat','bread','millet','crisp'],p:['eggs','cottage','yogurt','skyr'],f:['nuts','cheese','butter','avocado']},
l:{p:['chicken','turkey','pork','beef','mince'],c:['buckwheat','brownrice','bulgur','couscous','wpasta','batat'],f:['olive','oil','seeds'],v:['cucumber','tomato','pepper','greens','cabbage','carrot','beet','zucchini']},
d:{p:['chicken','turkey','whitefish','redfish','eggs','pork'],f:['olive','oil','seeds','avocado'],v:['cucumber','tomato','pepper','greens','cabbage','zucchini','eggplant','mushroom']}};
// Страви з рідкісними чи «перекусними» інгредієнтами та з сирою рибою не пропонуємо самі, але їх можна обрати вручну
const NOT_AUTO = ['Хрусткий нут','Домашня гранола','Салат з інжиром','Тартар із краба та огірка','Тартар із форелі','Спаржа в беконі'];
const CUISINES = {ua:['українська','украинская'],as:['азійська','азиатская'],it:['італійська','итальянская'],ge:['грузинська','грузинская'],in:['індійська','индийская']};
const MARINADE = {ua:['часник, гірчиця, паприка, олія','чеснок, горчица, паприка, масло'],as:['соєвий соус, імбир, часник, лайм','соевый соус, имбирь, чеснок, лайм'],
it:['оливкова олія, лимон, орегано, базилік','оливковое масло, лимон, орегано, базилик'],ge:['хмелі-сунелі, аджика, кінза, часник','хмели-сунели, аджика, кинза, чеснок'],in:['йогурт або лимон, карі чи гарам масала, куркума, часник','йогурт или лимон, карри или гарам масала, куркума, чеснок']};
const THAW = ['chicken','turkey','pork','beef','mince','whitefish','redfish','shrimp'];
const KIND = {chicken:'chicken',smoked:'chicken',turkey:'turkey',beef:'meat',pork:'meat',mince:'meat',ham:'meat',whitefish:'fish',tuna:'fish',crab:'fish',redfish:'red',shrimp:'red',eggs:'veg',lentil:'veg',beans:'veg',chickpea:'veg',peas:'veg',edamame:'veg'};

const shuffle = a => a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const portion = m => Math.min(1.5,Math.max(0.5,Math.round(m*4)/4));
const allRecipes = () => RECIPES.concat(st.recipes);
const excluded = id => st.exclude.includes(id);

// Додає відсутні частини прийому та розподіляє порції
function compose(k,base,extra){
  const want=goal(k), list=base.filter(id=>!excluded(id)).map(id=>({id,c:food(id).c})).filter(i=>i.c!=='dr'&&i.c!=='s');
  const ok = id => {const fl=food(id).fl;return !excluded(id)&&!fl.includes('r')&&!fl.includes('k')&&!(k==='d'&&fl.includes('d'))};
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
  return shuffle(allRecipes().filter(r=>r.m.includes(k)&&!NOT_AUTO.includes(r.n)&&!r.need.some(excluded)&&!(k==='d'&&r.need.some(i=>food(i).c==='c'||food(i).fl.includes('d')))));
}
const copy = d => d && {...d,items:d.items.map(i=>({...i}))};

// ---------- порції на сім’ю ----------
// st.people: у скільки разів більше за твою порцію, окремо для кожного прийому
const others = k => Math.max(0,st.people[k]-1);

// ---------- правила тижня ----------
const meta = x => x&&x.r&&META[x.r]||['',x&&x.r?25:20];
const mainP = x => {const r=x.r&&allRecipes().find(r=>r.n===x.r), ids=x.items.map(i=>i.id); return r&&r.need.find(i=>food(i).c==='p'&&ids.includes(i)) || ids.find(i=>food(i).c==='p')};
const kind = x => KIND[mainP(x)]||'other';
const key = x => x.r||x.d||x.items.map(i=>i.id).join();
const hasFlag = (x,fl) => x.items.some(i=>food(i.id).fl.includes(fl));
const sideOf = x => x.items.find(i=>food(i.id).c==='c')?.id;

const PATTERN = {b:[0,1,2,3,4,0,1],l:[0,0,1,1,2,2,3],d:[0,1,1,2,2,3,3]};
// Штрафні бали тижня: чим менше, тим краще дотримані правила
function penalty(w,history,lastWeek){
  let s=0;
  const main=w.flatMap(d=>[d.l,d.d]), all=w.flatMap(d=>[d.b,d.l,d.d]), count=k=>main.filter(x=>kind(x)===k).length;
  const over=(n,max)=>Math.max(0,n-max), under=(n,min)=>Math.max(0,min-n);
  for(const d of w) if(mainP(d.l)&&kind(d.l)===kind(d.d)) s+=5;
  const fish=count('fish')+count('red');
  s+=8*over(count('chicken'),4)+6*under(fish,2)+3*over(fish,5)+3*over(count('red'),2);
  s+=4*under(count('meat'),2)+4*over(count('meat'),4)+3*over(count('turkey'),2)+3*under(count('veg'),1)+2*over(count('veg'),3)+2*over(count('other'),2);
  s+=8*over(all.filter(x=>hasFlag(x,'k')).length,3)+8*over(all.filter(x=>hasFlag(x,'r')).length,1);
  s+=3*under(new Set(main.map(sideOf).concat(w.map(d=>d.d.side)).filter(Boolean)).size,4);
  s+=4*under(new Set(main.map(x=>meta(x)[0]).filter(Boolean)).size,3);
  const uniq=[...new Map(main.map(x=>[key(x),x])).values()];
  if(history.length){const fresh=uniq.filter(x=>x.r&&!history.includes(x.r)).length; s+=2*under(fresh,2)+over(fresh,3)}
  s+=2*uniq.filter(x=>lastWeek.includes(key(x))).length;
  s+=uniq.filter(x=>!x.r&&!x.d).length;
  // активний час: друга поява страви це вже готове з холодильника
  const seen=new Set();
  for(const d of w){let t=0;for(const x of [d.l,d.d]){if(!seen.has(key(x))){seen.add(key(x));t+=meta(x)[1]}else t+=5} s+=over(t,30)}
  return s;
}

function fillWeek(){
  const start=today(), history=st.history, lastWeek=planDates().flatMap(d=>['l','d'].map(k=>st.plan.days[d]?.[k]).filter(Boolean).map(key));
  const own = k => st.dishes.filter(d=>sum(d.items).p&&(k!=='d'||!sum(d.items).c)&&!d.items.some(i=>excluded(i.id))).map(d=>({d:d.n,items:d.items.map(i=>({...i}))}));
  const options = k => shuffle(candidates(k).map(r=>fromRecipe(k,r)).concat(shuffle(own(k)).slice(0,1),[plate(k),plate(k)]));
  const breakfasts=shuffle(shuffle(own('b')).slice(0,1).concat(candidates('b').map(r=>fromRecipe('b',r))));
  while(breakfasts.length<5) breakfasts.push(plate('b'));
  const sides=shuffle(POOL.l.c.filter(id=>!excluded(id)));
  let best=null, bestScore=1e9;
  for(let n=0;n<900&&bestScore>0;n++){
    const b=shuffle(breakfasts).slice(0,5), l=options('l').slice(0,4), used=new Set(l.map(key));
    const d=options('d').filter(x=>!used.has(key(x))).slice(0,4);
    const w=[0,1,2,3,4,5,6].map(i=>({b:copy(b[PATTERN.b[i]]),l:copy(l[PATTERN.l[i]]),d:copy(d[PATTERN.d[i]])}));
    // гарнір на вечерю лише для родини, твоя порція без вуглеводів
    w.forEach((x,i)=>{if(others('d')&&sides.length)x.d.side=sides[PATTERN.d[i]%sides.length]});
    const score=penalty(w,history,lastWeek);
    if(score<bestScore){best=w;bestScore=score}
  }
  const names=[...new Set(best.flatMap(x=>[x.l.r,x.d.r]).filter(Boolean))];
  if(history.length) best.forEach(x=>[x.l,x.d].forEach(m=>{if(m.r&&!history.includes(m.r))m.new=true}));
  st.history=names.concat(history.filter(n=>!names.includes(n))).slice(0,30);
  st.plan={start,days:Object.fromEntries(best.map((x,i)=>[shift(start,i),x])),done:{},own:[]};
  saveSt();
}

function dishName(x){
  if(x.r){const r=allRecipes().find(r=>r.n===x.r);if(r){const id=mainP(x), extra=id&&!r.need.some(i=>food(i).c==='p')?' + '+food(id).n.replace(/ \(.*\)/,'').toLowerCase():'';return recipe(r).n+extra}}
  if(x.d) return x.d;
  return x.items.filter(i=>['p','c','v'].includes(food(i.id).c)).map(i=>food(i.id).n.replace(/ \(.*\)/,'')).join(' + ');
}
const weekday = d => new Date(d+'T12:00').toLocaleDateString(L('uk','ru'),{weekday:'short',day:'numeric',month:'numeric'});
const planDates = () => st.plan?[0,1,2,3,4,5,6].map(i=>shift(st.plan.start,i)):[];
const short = id => food(id).n.replace(/ \(.*\)/,'');

// ---------- розморозка ----------
function thawList(d){
  const ids=new Set(['l','d'].flatMap(k=>st.plan?.days[d]?.[k]?.items.map(i=>i.id)||[]).filter(id=>THAW.includes(id)));
  return [...ids].map(short).join(', ').toLowerCase();
}
function thawHint(){
  const t=shift(today(),1), list=thawList(t);
  return list?`<section><p class="need">${L('Увечері переклади з морозилки в холодильник на завтра:','Вечером переложи из морозилки в холодильник на завтра:')} <b>${esc(list)}</b></p></section>`:'';
}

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
    if(x.side&&others(k)) t[x.side]=(t[x.side]||0)+grams(food(x.side))*others(k);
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
    e.days.push(d); e.portions=(e.portions||0)+st.people[k]; map.set(key,e);
  }
  return [...map.values()];
}

// ---------- порції та виключені продукти ----------
function vFamily(){
  const list=foods().filter(f=>['p','c','v'].includes(f.c));
  return `<section><h2>${L('Порції на сім’ю','Порции на семью')}</h2><p class="small">${L('У скільки разів більше за твою порцію. Ти = 1, дорослий чоловік ≈ 1,3, дитина ≈ 0,5.','Во сколько раз больше твоей порции. Ты = 1, взрослый мужчина ≈ 1,3, ребёнок ≈ 0,5.')}</p>
  <div class="people">${Object.entries(MEALS).map(([k,n])=>`<label>${n}<input type="number" min="1" max="15" step="0.05" inputmode="decimal" data-c="people" data-k="${k}" value="${st.people[k]}"></label>`).join('')}</div></section>
  <section><details data-fam ${famOpen?'open':''}><summary><b>${L('Не пропонувати','Не предлагать')}</b><small>${L('виключено','исключено')}: ${st.exclude.length}</small></summary>
  <div class="chips">${list.map(f=>`<button class="${excluded(f.id)?'on':''}" data-a="exclude" data-v="${f.id}">${esc(short(f.id))}</button>`).join('')}</div></details></section>`;
}
function weekSummary(){
  const main=planDates().flatMap(d=>['l','d'].map(k=>st.plan.days[d]?.[k]).filter(Boolean)), n=(...k)=>main.filter(x=>k.includes(kind(x))).length;
  const cuisines=[...new Set(main.map(x=>meta(x)[0]).filter(Boolean))].map(c=>L(...CUISINES[c]));
  return `<p class="small">${L('Обіди та вечері','Обеды и ужины')}: ${L('курка','курица')} ${n('chicken')}, ${L('риба','рыба')} ${n('fish','red')}, ${L('м’ясо','мясо')} ${n('meat')}, ${L('індичка','индейка')} ${n('turkey')}, ${L('бобові та яйця','бобовые и яйца')} ${n('veg')}.${cuisines.length?' '+L('Кухні','Кухни')+': '+cuisines.join(', ')+'.':''}</p>`;
}
// активні хвилини на обід і вечерю; повтор попереднього дня це вже готове
function dayMinutes(d){
  const before=new Set(planDates().filter(x=>x<d).flatMap(x=>['l','d'].map(k=>st.plan.days[x]?.[k]).filter(Boolean).map(key)));
  return ['l','d'].map(k=>st.plan.days[d]?.[k]).filter(Boolean).reduce((s,x)=>s+(before.has(key(x))?5:meta(x)[1]),0);
}
function vPrep(){
  const marinate=prep().filter(e=>e.x.r&&meta(e.x)[2]).map(e=>{const id=mainP(e.x), i=e.x.items.find(i=>i.id===id);
    return {e,id,text:`<li><b>${esc(short(id))}</b>, ${amount(id,grams(food(id))*i.m*e.portions)}: ${L(...MARINADE[meta(e.x)[0]||'ua'])}<br><small>${esc(e.n)}, ${e.days.map(weekday).join(', ')}</small></li>`}}).filter(m=>THAW.includes(m.id));
  const half=marinate.length>5?Math.ceil(marinate.length/2):marinate.length;
  let h='';
  [marinate.slice(0,half),marinate.slice(half)].forEach((part,i,all)=>{if(part.length)h+=`<section><h2>${L('Вечір заготовок','Вечер заготовок')}${all[1].length?' '+(i+1):''}</h2><p class="small">${L('Наріж, замаринуй, завакуумуй, підпиши й заморозь.','Нарежь, замаринуй, завакуумируй, подпиши и заморозь.')}</p><ul>${part.map(m=>m.text).join('')}</ul></section>`});
  const thaw=planDates().filter(d=>thawList(d)).map(d=>`<li>${weekday(shift(d,-1))} ${L('увечері','вечером')}: ${esc(thawList(d))}</li>`).join('');
  if(thaw) h+=`<section><h2>${L('Коли дістати з морозилки','Когда достать из морозилки')}</h2><ul>${thaw}</ul></section>`;
  if(Object.keys(MEALS).some(k=>others(k))) h+=`<section><h2>${L('Якщо їсть дитина','Если ест ребёнок')}</h2><p class="small">${L('Відклади порцію до гострих спецій, менше солі та соєвого соусу. Горіхи лише мелені або пастою, виноград і чері розрізай уздовж, перевіряй рибу на кістки. Сиру рибу не давай.','Отложи порцию до острых специй, меньше соли и соевого соуса. Орехи только молотые или пастой, виноград и черри разрезай вдоль, проверяй рыбу на кости. Сырую рыбу не давай.')}</p></section>`;
  return h;
}

// ---------- екран ----------
function vPlan(){
  const sub=planView;
  let h=`<h1>${L('План на тиждень','План на неделю')}</h1><div class="chips">${[['menu',L('Меню','Меню')],['shop',L('Покупки','Покупки')],['prep',L('Заготовки','Заготовки')]].map(([k,n])=>`<button class="${sub===k?'on':''}" data-a="planview" data-v="${k}">${n}</button>`).join('')}</div>`;
  if(!st.plan) return h+`<section><p>${L('Застосунок запропонує меню на 7 днів, а ти заміниш те, що не до смаку.','Приложение предложит меню на 7 дней, а ты заменишь то, что не по вкусу.')}</p><button class="primary wide" data-a="planfill">${L('Скласти меню','Составить меню')}</button></section>`+vFamily();
  const old=shift(st.plan.start,6)<today();
  if(old) h+=`<section><p class="need">${L('Цей тиждень уже минув.','Эта неделя уже прошла.')}</p><div class="actions"><button class="primary" data-a="planfill">${L('Нове меню','Новое меню')}</button><button data-a="planrepeat">${L('Повторити це меню','Повторить это меню')}</button></div></section>`;
  if(sub==='menu'){
    h+=`<section>${weekSummary()}</section>`;
    h+=planDates().map(d=>`<section><h2>${weekday(d)} <small>≈ ${dayMinutes(d)} ${L('хв на обід і вечерю','мин на обед и ужин')}</small></h2>${Object.entries(MEALS).map(([k,n])=>{const x=st.plan.days[d]?.[k];return `<button class="item" data-a="planpick" data-k="${k}" data-v="${d}"><span><small>${n}${x?.new?' · '+L('нове','новое'):''}</small>${x?esc(dishName(x)):'+ '+L('додати','добавить')}${x?.side&&others(k)?`<small>${L('сім’ї гарнір','семье гарнир')}: ${esc(short(x.side).toLowerCase())}</small>`:''}</span></button>`}).join('')}</section>`).join('');
    h+=vFamily();
    h+=`<button class="wide" data-a="planfill">${L('Скласти заново','Составить заново')}</button>`;
  }
  if(sub==='shop'){
    h+=shopping().map(g=>`<section><h2>${g.name}</h2>${g.rows.map(r=>`<div class="row"><label class="check buy"><input type="checkbox" data-c="bought" data-k="${r.id}" ${st.plan.done[r.id]?'checked':''}> <span>${esc(r.n)}</span> <b>${r.q}</b></label>${r.own!=null?`<button data-a="owndel" data-v="${r.own}" aria-label="${L('видалити','удалить')}">✕</button>`:''}</div>`).join('')}</section>`).join('');
    h+=`<p class="small">${L('Познач те, що вже є вдома або куплено: воно не потрапить у надісланий список. Кількість приблизна, м’ясо вказане сирим, крупи сухими. Спеції та соуси дивись у рецептах.','Отметь то, что уже есть дома или куплено: это не попадёт в отправленный список. Количество примерное, мясо указано сырым, крупы сухими. Специи и соусы смотри в рецептах.')}</p>
    <div class="actions"><button data-a="ownadd">+ ${L('Своя позиція','Своя позиция')}</button><button class="primary" data-a="planshare">${L('Надіслати список','Отправить список')}</button></div>`;
  }
  if(sub==='prep'){
    h+=vPrep()+`<section><p class="small">${L('Готову їжу зберігай у холодильнику не довше 3 днів, рибу 2 дні. Курка та індичка готові при 74 °C всередині, інший фарш при 71 °C.','Готовую еду храни в холодильнике не дольше 3 дней, рыбу 2 дня. Курица и индейка готовы при 74 °C внутри, прочий фарш при 71 °C.')}</p></section><h2>${L('Страви тижня','Блюда недели')}</h2>`;
    h+=prep().map(e=>{const r=e.x.r&&allRecipes().find(r=>r.n===e.x.r);return `<section><details><summary><b>${esc(e.n)}</b><small>${MEALS[e.k]}: ${e.days.map(weekday).join(', ')} · ${L('порцій','порций')}: ${num(e.portions)}</small></summary>
    <ul>${e.x.items.map(i=>`<li>${esc(short(i.id))}: ${amount(i.id,grams(food(i.id))*i.m*e.portions)}</li>`).join('')}</ul>${r?`<p>${esc(recipe(r).how)}</p>`:''}</details></section>`}).join('');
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

let planView='menu', famOpen=false;
const PLAN_ACT = {
  planview:v=>{planView=v},
  exclude:v=>{st.exclude=excluded(v)?st.exclude.filter(i=>i!==v):st.exclude.concat(v);famOpen=true;saveSt()},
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
    for(const day_ of dates){const d_=st.plan.days[day_]=st.plan.days[day_]||{}, side=d_[k]?.side; d_[k]=copy(x); if(x&&side)d_[k].side=side}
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

document.addEventListener('toggle',e=>{if(e.target.matches?.('details[data-fam]'))famOpen=e.target.open},true);
document.addEventListener('change',e=>{
  const c=e.target.dataset.c, k=e.target.dataset.k;
  if(c==='people'){st.people[k]=Math.min(15,Math.max(1,parseFloat(e.target.value.replace(',','.'))||1));if(st.plan)st.plan.done={};saveSt()}
  if(c==='bought'){st.plan.done[k]=e.target.checked;saveSt()}
});
