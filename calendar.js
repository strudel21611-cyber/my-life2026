/* ===== ЕДИНАЯ СИСТЕМА ЗАДАЧ И СОБЫТИЙ: календарь, повторения, категории ===== */
const DEF_CATS=[['Растения','#9db591'],['Подруга','#c99aa4'],['Работа','#8fa8c2'],['Тренировки','#d9a066'],['Личное','#a99ac4'],['Таро и учёба','#c6a56f']];
const PALETTE=['#9db591','#8a9f68','#6fa58a','#7fb5b0','#8fa8c2','#6f8fc9','#a99ac4','#b48ac9','#c99aa4','#d98aa6','#e08a8a','#d9a066','#d9b866','#c6a56f','#b98b6a','#a39a8f','#cfc7d6','#e3c9b8','#7e9c7a','#5f8f9c','#8d7fb0','#c27a8c','#e0b36a','#9a7f6a'];
const NEUTRAL='#8d8397';
const MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const WDS=['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'],WDL=['понедельник','вторник','среду','четверг','пятницу','субботу','воскресенье'],WDS2=['пн','вт','ср','чт','пт','сб','вс'];

function ensureCats(){
 if(!Array.isArray(S.cats))S.cats=[];
 if(!S.catsInit){DEF_CATS.forEach(([n,c])=>{if(!S.cats.some(x=>x.name===n))S.cats.push({id:uid(),name:n,color:c})});S.catsInit=true;save()}
}
const _render0=window.render;
window.render=function(){ensureCats();ensureLists();return _render0.apply(this,arguments)};

const pdd=s=>new Date(s+'T12:00:00');
const monIdx=d=>(d.getDay()+6)%7;
const lastDay=(y,m)=>new Date(y,m+1,0).getDate();
const catOf=t=>S.cats.find(c=>c.id===t.cat);
const catColor=t=>{const c=catOf(t);return c?c.color:NEUTRAL};

/* Попадает ли дата d в повторяющуюся серию t */
function occurs(t,d){
 const r=t.rep;if(!r||d<t.date)return false;
 if(r.until&&d>r.until)return false;
 if(t.ex&&t.ex[d])return false;
 const a=pdd(t.date),b=pdd(d),n=Math.max(1,+r.n||1);
 if(r.f==='daily')return diffD(d,t.date)%n===0;
 if(r.f==='weekly'){
  const wk=diffD(addD(d,-monIdx(b)),addD(t.date,-monIdx(a)))/7;if(wk%n)return false;
  const days=r.days&&r.days.length?r.days:[monIdx(a)];return days.includes(monIdx(b))}
 if(r.f==='monthly'){const mm=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(mm%n)return false;return b.getDate()===Math.min(a.getDate(),lastDay(b.getFullYear(),b.getMonth()))}
 if(r.f==='yearly'){const yy=b.getFullYear()-a.getFullYear();if(yy%n)return false;if(a.getMonth()!==b.getMonth())return false;return b.getDate()===Math.min(a.getDate(),lastDay(b.getFullYear(),b.getMonth()))}
 return false;
}
function inst(t,d){const o=(t.ov&&t.ov[d])||{};return Object.assign({},t,o,{date:d,done:!!(t.doneOn&&t.doneOn[d]),paid:!!(t.paidOn&&t.paidOn[d]),_inst:true,id:t.id})}
/* Все задачи и события дня: разовые и повторяющиеся в одном списке */
function tasksOn(d){const out=[];for(const t of S.tasks){if(!t.rep){if(t.date===d)out.push(t)}else if(occurs(t,d))out.push(inst(t,d))}return out}
function doneTotal(){return S.tasks.reduce((a,t)=>a+(t.rep?Object.keys(t.doneOn||{}).length:(t.done?1:0)),0)}
function repText(r){
 if(!r)return'';const n=Math.max(1,+r.n||1);
 const un={daily:['день','дня','дней'],weekly:['неделю','недели','недель'],monthly:['месяц','месяца','месяцев'],yearly:['год','года','лет']}[r.f];
 const plural=(n,a)=>n%10===1&&n%100!==11?a[0]:(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20))?a[1]:a[2];
 if(r.f==='weekly'&&r.days&&r.days.length>0&&(r.kind==='weekdays'||r.days.length>1))return(n>1?'раз в '+n+' '+plural(n,['неделю','недели','недель'])+': ':'')+r.days.slice().sort().map(i=>WDS2[i]).join(', ');
 if(n===1)return{daily:'каждый день',weekly:'каждую неделю',monthly:'каждый месяц',yearly:'каждый год'}[r.f];
 return'каждые '+n+' '+plural(n,un.map((x,i)=>i===0?{daily:'день',weekly:'неделю',monthly:'месяц',yearly:'год'}[r.f]:x).map((x,i)=>i===0?({daily:'день',weekly:'неделя',monthly:'месяц',yearly:'год'}[r.f]):x));
}

/* ===== строка задачи с цветом категории ===== */
window.taskRow=function(t,small){
 const col=catColor(t),c=catOf(t),d=t.date;
 return`<div class="task ${t.done?'done':''}"><span class="cbar" style="background:${col}"></span><button class="chk ${t.done?'on':''}" data-a="tt" data-id="${t.id}" data-d="${d}" aria-label="Отметить">${t.done?ic('check',16):''}</button><div class="tt"><b>${esc(t.title)}</b><small>${t.time?esc(t.time)+' · ':''}${c?esc(c.name):esc(t.sec||'')}${t.rep?` · ${ic('reset',12)} ${esc(repText(t.rep))}`:''}</small></div><div class="tact">${!t.done&&t.time?`<button class="icon-btn" title="Сдвинуть на 15 минут" data-a="t15" data-id="${t.id}" data-d="${d}">+15</button>`:''}${!t.done?`<button class="icon-btn" title="Перенести на завтра" data-a="tnext" data-id="${t.id}" data-d="${d}">${ic('arrow',16)}</button>`:''}${small?'':`<button class="icon-btn" title="Изменить" data-a="tedit" data-id="${t.id}" data-d="${d}">${ic('edit',15)}</button><button class="icon-btn" title="Удалить" data-a="tdel" data-id="${t.id}" data-d="${d}">${ic('trash',15)}</button>`}</div></div>`;
};
const taskDup=(t,date)=>({id:uid(),title:t.title,time:t.time||'',date,cat:t.cat||'',note:t.note||'',sec:t.sec||'Дом и питомцы',done:false,paid:false});
function moveToNext(t,d){
 if(t.rep){t.ex=t.ex||{};t.ex[d]=1;S.tasks.push(taskDup(Object.assign({},t,(t.ov&&t.ov[d])||{}),addD(d,1)))}
 else t.date=addD(t.date,1);
}
function toggleInst(t,d){
 if(!t.rep){toggleTask(t);return}
 t.doneOn=t.doneOn||{};t.paidOn=t.paidOn||{};
 if(t.doneOn[d])delete t.doneOn[d];
 else{t.doneOn[d]=1;if(!t.paidOn[d]){t.paidOn[d]=1;S.game.earned+=1;toast('+1 балл')}
  if(d===today()&&tasksOn(d).every(x=>x.done))toast('Все задачи выполнены! Можно закрыть день')}
}
window.moveAllToTomorrow=function(){const t=today();tasksOn(t).filter(x=>!x.done).forEach(x=>moveToNext(find(S.tasks,x.id),t));commit();toast('Перенесено на завтра')};

/* ===== диалоги ===== */
function mkModal(html,cls){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="sheet fx ${cls||''}">${html}</div>`;document.body.appendChild(m);return m}
function askScope(title,cb){
 const m=mkModal(`<h3>${esc(title)}</h3><p class="muted small">Это событие повторяется. К чему применить?</p><div class="col mt"><button class="btn" data-k="one">Только это событие</button><button class="btn sec" data-k="all">Всю серию</button><button class="btn sec" data-k="x">Отмена</button></div>`);
 m.addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(e.target===m||(k&&k.dataset.k==='x')){m.remove();return}if(k){m.remove();cb(k.dataset.k)}});
}

/* ===== форма события ===== */
window.taskForm=function(t,date,scope,instDate){
 const ed=!!t,ser=ed&&!!t.rep,one=ser&&scope==='one';
 const base=ed?(one?Object.assign({},t,(t.ov&&t.ov[instDate])||{},{date:instDate}):t):{title:'',time:'',date:date||today(),cat:'',note:'',rep:null};
 const r=ed&&t.rep&&!one?t.rep:null;
 let kind=r?(r.kind||(r.f==='weekly'&&r.days&&r.days.length?'weekdays':r.f)):'none';
 const st={cat:base.cat||'',kind,days:(r&&r.days&&r.days.length)?r.days.slice():[monIdx(pdd(base.date))],unit:r?r.f:'daily',n:r?(r.n||1):1,until:r&&r.until?r.until:''};
 const showRep=!one;
 const html=()=>`<form><div class="row sp"><h3>${ed?'Изменить':'Новое событие'}${one?' (только это)':ser?' (вся серия)':''}</h3><button type="button" class="icon-btn" data-x="1">${ic('x',16)}</button></div>
 <label class="lbl">Что сделать</label><input type="text" name="title" value="${esc(base.title)}" autocomplete="off">
 <div class="row" style="flex-wrap:nowrap;gap:10px"><div style="flex:1;min-width:0"><label class="lbl">${ser&&!one?'Начало серии':'Дата'}</label><input type="date" name="date" value="${base.date}"></div><div style="flex:1;min-width:0"><label class="lbl">Время</label><input type="time" name="time" value="${esc(base.time||'')}"></div></div>
 <label class="lbl">Категория</label><div class="chips">${S.cats.map(c=>`<button type="button" class="cchip ${st.cat===c.id?'on':''}" data-cat="${c.id}" style="--c:${c.color}"><i></i>${esc(c.name)}</button>`).join('')}<button type="button" class="cchip" data-cat="" style="--c:${NEUTRAL}"><i></i>Без категории</button></div>
 ${showRep?`<label class="lbl">Повторение</label><select name="kind">${[['none','Не повторять'],['daily','Каждый день'],['weekdays','По выбранным дням недели'],['weekly','Каждую неделю'],['monthly','Каждый месяц'],['yearly','Каждый год'],['custom','Свой интервал']].map(([v,l])=>`<option value="${v}" ${st.kind===v?'selected':''}>${l}</option>`).join('')}</select>
 <div data-r="custom" ${st.kind==='custom'?'':'hidden'}><div class="row" style="flex-wrap:nowrap;margin-top:8px"><span class="muted">Каждые</span><input type="number" name="n" min="1" max="999" value="${st.n}" style="width:84px"><select name="unit" style="flex:1">${[['daily','дней'],['weekly','недель'],['monthly','месяцев'],['yearly','лет']].map(([v,l])=>`<option value="${v}" ${st.unit===v?'selected':''}>${l}</option>`).join('')}</select></div></div>
 <div data-r="days" ${st.kind==='weekdays'||(st.kind==='custom'&&st.unit==='weekly')?'':'hidden'}><div class="wdchips">${WDS.map((w,i)=>`<button type="button" class="wd ${st.days.includes(i)?'on':''}" data-day="${i}">${w}</button>`).join('')}</div></div>
 <div data-r="until" ${st.kind==='none'?'hidden':''}><label class="lbl">Окончание</label><div class="row" style="flex-wrap:nowrap"><select name="endk" style="flex:1"><option value="never" ${st.until?'':'selected'}>Без даты окончания</option><option value="date" ${st.until?'selected':''}>До даты</option></select><input type="date" name="until" value="${st.until}" style="flex:1" ${st.until?'':'hidden'}></div></div>`:''}
 <label class="lbl">Заметка</label><textarea name="note" placeholder="Необязательно">${esc(base.note||'')}</textarea>
 <div class="row mt2"><button class="btn" type="submit">Сохранить</button>${ed?`<button type="button" class="btn warn" data-del="1">Удалить</button>`:''}</div></form>`;
 const m=mkModal(html());
 const sheet=m.firstElementChild,form=()=>sheet.querySelector('form');
 const redraw=()=>{const v=readNow();sheet.innerHTML=html();restore(v)};
 const readNow=()=>{const f=form();return{title:f.title.value,date:f.date.value,time:f.time.value,note:f.note.value}};
 const restore=v=>{const f=form();f.title.value=v.title;f.date.value=v.date;f.time.value=v.time;f.note.value=v.note};
 const sync=()=>{const f=form();if(!showRep)return;
  st.kind=f.kind.value;f.querySelector('[data-r=custom]').hidden=st.kind!=='custom';
  if(f.unit)st.unit=f.unit.value;
  f.querySelector('[data-r=days]').hidden=!(st.kind==='weekdays'||(st.kind==='custom'&&st.unit==='weekly'));
  f.querySelector('[data-r=until]').hidden=st.kind==='none';
  f.until.hidden=f.endk.value!=='date'};
 sheet.addEventListener('change',e=>{sync()});
 sheet.addEventListener('click',e=>{
  const c=e.target.closest('[data-cat]');if(c){st.cat=c.dataset.cat;sheet.querySelectorAll('.cchip').forEach(x=>x.classList.toggle('on',x.dataset.cat===st.cat));return}
  const d=e.target.closest('[data-day]');if(d){const i=+d.dataset.day;st.days=st.days.includes(i)?st.days.filter(x=>x!==i):st.days.concat(i);d.classList.toggle('on')}
  if(e.target.closest('[data-x]')||e.target===m){m.remove();return}
  if(e.target.closest('[data-del]')){m.remove();A.tdel({id:t.id,d:instDate||base.date,scope:scope});return}
 });
 m.addEventListener('click',e=>{if(e.target===m)m.remove()});
 sheet.addEventListener('submit',e=>{
  e.preventDefault();const f=form();const title=f.title.value.trim();
  if(!title){toast('Напиши, что нужно сделать');f.title.focus();return}
  const date=f.date.value||base.date,fields={title,time:f.time.value,note:f.note.value,cat:st.cat};
  let rep=null;
  if(showRep&&st.kind!=='none'){
   const k=st.kind;let fq=k==='custom'?f.unit.value:(k==='weekdays'?'weekly':k),n=k==='custom'?Math.max(1,Math.min(999,+f.n.value||1)):1;
   rep={kind:k,f:fq,n,until:f.endk.value==='date'?f.until.value:''};
   if(fq==='weekly'){rep.days=(k==='weekdays'||k==='custom')&&st.days.length?st.days.slice().sort():[monIdx(pdd(date))]}
   if(rep.until&&rep.until<date){toast('Дата окончания раньше начала');return}
  }
  m.remove();
  if(!ed){S.tasks.push(Object.assign({id:uid(),done:false,paid:false,sec:'Дом и питомцы',rep},fields,{date}));if(rep){const x=S.tasks[S.tasks.length-1];x.ex={};x.ov={};x.doneOn={};x.paidOn={}}}
  else if(one){
   if(date!==instDate){t.ex=t.ex||{};t.ex[instDate]=1;S.tasks.push(Object.assign(taskDup(fields,date),{done:!!(t.doneOn&&t.doneOn[instDate])}))}
   else{t.ov=t.ov||{};t.ov[instDate]=fields}
  }else{
   Object.assign(t,fields);
   if(ser){t.date=date}else t.date=date;
   if(rep&&!t.rep){t.ex={};t.ov={};t.doneOn=t.done?{[t.date]:1}:{};t.paidOn=t.paid?{[t.date]:1}:{};t.done=false}
   if(!rep&&t.rep){const was=t.doneOn&&t.doneOn[t.date];t.done=!!was;delete t.ex;delete t.ov;delete t.doneOn;delete t.paidOn}
   t.rep=rep;
  }
  if(UI.cal)UI.cal.sel=date;
  commit();
 });
 setTimeout(()=>{const i=form().title;if(i&&!ed)i.focus()},60);
};

/* ===== действия над задачами и событиями ===== */
Object.assign(A,{
 tt:e=>{const t=find(S.tasks,e.id);if(t){toggleInst(t,e.d||t.date);commit()}},
 t15:e=>{const t=find(S.tasks,e.id);if(!t)return;if(t.rep){const d=e.d;t.ov=t.ov||{};const cur=inst(t,d);t.ov[d]=Object.assign({},t.ov[d]||{},{time:shiftTime(cur.time)})}else if(t.time)t.time=shiftTime(t.time);commit()},
 tnext:e=>{const t=find(S.tasks,e.id);if(t){moveToNext(t,e.d||t.date);commit();toast('Перенесено на завтра')}},
 tedit:e=>{const t=find(S.tasks,e.id);if(!t)return;if(t.rep)askScope('Изменить',s=>taskForm(t,null,s,e.d));else taskForm(t)},
 tdel:e=>{const t=find(S.tasks,e.id);if(!t)return;
  const delOne=()=>{const idx=S.tasks.indexOf(t);const prevEx=t.ex&&t.ex[e.d];t.ex=t.ex||{};t.ex[e.d]=1;commit();toastUndo('Событие удалено',()=>{if(prevEx)t.ex[e.d]=1;else delete t.ex[e.d];commit()})};
  const delAll=()=>{const idx=S.tasks.indexOf(t);S.tasks.splice(idx,1);commit();toastUndo(t.rep?'Серия удалена':'Задача удалена',()=>{S.tasks.splice(Math.min(idx,S.tasks.length),0,t);commit()})};
  if(t.rep){if(e.scope==='one')delOne();else if(e.scope==='all')delAll();else askScope('Удалить',s=>s==='one'?delOne():delAll())}
  else delAll()},
 moveall:()=>moveAllToTomorrow(),
 /* календарь */
 calprev:()=>calStep(0,-1),calnext:()=>calStep(0,1),calprevy:()=>calStep(-1,0),calnexty:()=>calStep(1,0),
 caltoday:()=>{const d=pdd(today());UI.cal={y:d.getFullYear(),m:d.getMonth(),sel:today()};render()},
 calsel:e=>{const d=pdd(e.d);UI.cal={y:d.getFullYear(),m:d.getMonth(),sel:e.d};render()},
 caladd:()=>taskForm(null,calState().sel),
 calcats:()=>catManager()
});
function calState(){if(!UI.cal){const d=pdd(today());UI.cal={y:d.getFullYear(),m:d.getMonth(),sel:today()}}return UI.cal}
function calStep(dy,dm){const c=calState();let m=c.m+dm+dy*12,y=c.y;y+=Math.floor(m/12);m=((m%12)+12)%12;UI.cal={y,m,sel:c.sel};render()}

/* ===== месячный календарь ===== */
window.calView=function(){
 const c=calState(),first=new Date(c.y,c.m,1),lead=monIdx(first),total=Math.ceil((lead+lastDay(c.y,c.m))/7)*7,t=today();
 let cells='';
 for(let i=0;i<total;i++){
  const d=new Date(c.y,c.m,1-lead+i),k=dk(d),out=d.getMonth()!==c.m,items=tasksOn(k);
  const cols=[...new Set(items.map(catColor))],dots=cols.slice(0,3).map(x=>`<i style="background:${x}"></i>`).join('')+(cols.length>3?'<em>+</em>':'');
  const all=items.length&&items.every(x=>x.done);
  cells+=`<button class="cd ${out?'out':''} ${k===t?'today':''} ${k===c.sel?'sel':''} ${all?'alld':''}" data-a="calsel" data-d="${k}" aria-label="${d.getDate()} ${MONTHS[d.getMonth()]}${items.length?', событий: '+items.length:''}"><b>${d.getDate()}</b><span class="cdots">${dots}</span></button>`;
 }
 const selItems=tasksOn(c.sel).sort(byTime),sd=pdd(c.sel);
 const sdTitle=sd.toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
 const legend=S.cats.map(x=>`<span class="lg"><i style="background:${x.color}"></i>${esc(x.name)}</span>`).join('');
 return`<div class="grid calgrid"><section class="card fx"><div class="mh"><div class="nv"><button class="icon-btn" data-a="calprevy" aria-label="Предыдущий год">${ic('cl',16)}${ic('cl',16).replace('class="ic"','class="ic" style="margin-left:-12px"')}</button><button class="icon-btn" data-a="calprev" aria-label="Предыдущий месяц">${ic('cl',18)}</button></div><div class="mname">${MONTHS[c.m]}<small>${c.y}</small></div><div class="nv"><button class="icon-btn" data-a="calnext" aria-label="Следующий месяц">${ic('cr',18)}</button><button class="icon-btn" data-a="calnexty" aria-label="Следующий год">${ic('cr',16)}${ic('cr',16).replace('class="ic"','class="ic" style="margin-left:-12px"')}</button></div></div>
 <div class="wdl">${WDS.map(w=>`<span>${w}</span>`).join('')}</div><div class="mgrid">${cells}</div>
 <div class="legend">${legend}</div><div class="row sp mt"><button class="btn sec sm" data-a="caltoday">Сегодня</button><button class="btn sec sm" data-a="calcats">${ic('edit',14)} Категории и цвета</button></div></section>
 <section class="card fx"><div class="row sp"><h3>${esc(sdTitle.charAt(0).toUpperCase()+sdTitle.slice(1))}</h3><button class="btn sm" data-a="caladd">${ic('plus',15)} Добавить</button></div>
 <div class="mt">${selItems.length?selItems.map(x=>taskRow(x)).join(''):empty('calendar','В этот день пусто','Добавь событие или задачу. Повторения и цвет можно задать в форме.','Добавить','caladd')}</div></section></div>`;
};

/* ===== категории и цвета ===== */
function catManager(){
 let open=null;
 const m=mkModal('','catm');const sheet=m.firstElementChild;
 const draw=()=>{
  sheet.innerHTML=`<div class="row sp"><h3>Категории и цвета</h3><button class="icon-btn" data-x="1" aria-label="Закрыть">${ic('x',16)}</button></div><p class="muted small">Цвет категории виден в календаре и в списке дня. Меняй в любой момент.</p>
  <div class="col mt">${S.cats.map(c=>`<div class="catrow"><div class="row" style="flex-wrap:nowrap"><button class="csw" data-sw="${c.id}" style="background:${c.color}" aria-label="Выбрать цвет"></button><input type="text" value="${esc(c.name)}" data-name="${c.id}" maxlength="28" aria-label="Название"><button class="icon-btn" data-delc="${c.id}" aria-label="Удалить">${ic('trash',15)}</button></div>${open===c.id?`<div class="pal">${PALETTE.map(p=>`<button class="pc ${p.toLowerCase()===c.color.toLowerCase()?'on':''}" data-pick="${c.id}" data-color="${p}" style="background:${p}" aria-label="${p}"></button>`).join('')}<label class="pc own" title="Свой цвет"><input type="color" data-own="${c.id}" value="${c.color}"></label></div>`:''}</div>`).join('')}</div>
  <div class="row mt"><input type="text" id="newcat" placeholder="Новая категория" style="flex:1;min-width:0" maxlength="28"><button class="btn" data-addc="1">${ic('plus',15)}</button></div>`;
 };
 draw();
 const close=()=>{m.remove();render()};
 sheet.addEventListener('click',e=>{
  const sw=e.target.closest('[data-sw]');if(sw){open=open===sw.dataset.sw?null:sw.dataset.sw;draw();return}
  const pk=e.target.closest('[data-pick]');if(pk){find(S.cats,pk.dataset.pick).color=pk.dataset.color;save();draw();return}
  const dc=e.target.closest('[data-delc]');if(dc){const c=find(S.cats,dc.dataset.delc),n=S.tasks.filter(x=>x.cat===c.id).length;
   if(n&&!confirm('Категория «'+c.name+'» назначена событиям: '+n+'. Удалить категорию? События останутся без цвета.'))return;
   const idx=S.cats.indexOf(c),aff=S.tasks.filter(x=>x.cat===c.id);aff.forEach(x=>x.cat='');S.cats.splice(idx,1);save();draw();
   toastUndo('Категория удалена',()=>{S.cats.splice(Math.min(idx,S.cats.length),0,c);aff.forEach(x=>x.cat=c.id);save();render()});return}
  if(e.target.closest('[data-addc]')){const i=$('#newcat'),v=i.value.trim();if(!v)return;S.cats.push({id:uid(),name:v,color:PALETTE[S.cats.length*3%PALETTE.length]});save();open=S.cats[S.cats.length-1].id;draw();return}
  if(e.target.closest('[data-x]'))close();
 });
 m.addEventListener('click',e=>{if(e.target===m)close()});
 sheet.addEventListener('change',e=>{const n=e.target.dataset.name,o=e.target.dataset.own;
  if(n){const c=find(S.cats,n);c.name=e.target.value.trim()||c.name;save()}
  if(o){find(S.cats,o).color=e.target.value;save();draw()}});
 sheet.addEventListener('input',e=>{if(e.target.dataset.own){find(S.cats,e.target.dataset.own).color=e.target.value;const sw=sheet.querySelector(`[data-sw="${e.target.dataset.own}"]`);if(sw)sw.style.background=e.target.value}});
}

/* ===== новый день: список обновляется сам ===== */
let _lastDay=today();
function dayTick(){const t=today();if(t!==_lastDay){_lastDay=t;if(window.S&&UI&&UI.cal&&UI.cal.sel<t&&false)UI.cal=null;render()}}
setInterval(dayTick,30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')dayTick()});
