/* ===== РАЗДЕЛЫ, ВКЛАДКИ, СПИСКИ, НАСТРОЙКИ ===== */
ICONS.list='<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>';
ICONS.up='<path d="M6 14l6-6 6 6"/>';ICONS.down='<path d="M6 10l6 6 6-6"/>';ICONS.eyeoff='<path d="M3 3l18 18M10.6 6.2A9 9 0 0 1 21 12a14 14 0 0 1-2.6 3.4M6.5 7.5A14 14 0 0 0 3 12s3.5 6 9 6a9 9 0 0 0 3.5-.7M9.9 9.9a3 3 0 0 0 4.2 4.2"/>';
ICONS.more='<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>';ICONS.undo='<path d="M9 7L4 12l5 5M4 12h10a6 6 0 0 1 0 12"/>';
const PICK_ICONS=['sparkle','leaf','book','heart','moon','sun','paw','cup','gift','bag','feather','lotus','tarot','flame','drop','coin','bed','list','calendar'];
const ICON_NAMES={sparkle:'Искра',leaf:'Лист',book:'Книга',heart:'Сердце',moon:'Луна',sun:'Солнце',paw:'Лапка',cup:'Чашка',gift:'Подарок',bag:'Сумка',feather:'Перо',lotus:'Лотос',tarot:'Таро',flame:'Огонь',drop:'Капля',coin:'Монета',bed:'Сон',list:'Список',calendar:'Календарь'};

/* порядок по умолчанию рассчитан на 5 вкладок iPhone: Главная, День, Учёба, Дом + «Ещё» */
const BUILTIN=[['home','Главная','home'],['day','День','sun'],['learn','Учёба','book'],['care','Дом','paw'],['body','Тело','heart'],['lists','Списки','list'],['game','Игра','game']];
const HEAD2ID={'День и планы':'day','Тело и состояние':'body','Дом и питомцы':'care','Игра и награды':'game','Обучение':'learn','Данные и настройки':'data'};
const SUBTABS={
 day:{act:'dsub',tabs:[['today','Сегодня'],['cal','Календарь'],['week','Неделя'],['focus','Фокус'],['sum','Итог и календарь']]},
 body:{act:'bsub',tabs:[['habits','Привычки'],['month','Трекер месяца'],['water','Вода и сон'],['cycle','Цикл'],['train','Тренировки'],['food','Питание'],['wheel','Колесо баланса']]},
 learn:{act:'lsub',tabs:[['books','Книги'],['tarot','Таро'],['hand','Почерк'],['magic','Magic'],['bud','Буддизм']]},
 game:{act:'gsub',tabs:[['cat','Котик'],['shop','Магазин наград'],['wish','Вишлист и копилка']]}
};
function navCfg(){const n=S.nav=S.nav||{};n.order=n.order||[];n.hidden=n.hidden||{};n.names=n.names||{};n.tabs=n.tabs||{};n.custom=n.custom||[];return n}
function allSections(){
 const nv=navCfg();
 const base=BUILTIN.map(([id,t,i])=>({id,def:t,icon:i,custom:false}));
 nv.custom.forEach(c=>base.push({id:c.id,def:c.title0||c.title,icon:c.icon||'sparkle',custom:true}));
 const order=nv.order.filter(id=>base.some(b=>b.id===id));
 base.forEach(b=>{if(!order.includes(b.id))order.push(b.id)});
 return order.map(id=>{const b=base.find(x=>x.id===id);return Object.assign({},b,{title:nv.names[id]||b.def,hidden:!!nv.hidden[id]&&id!=='home'})});
}
const secTitle=id=>{const s=allSections().find(x=>x.id===id);return s?s.title:''};
const VIS=()=>allSections().filter(s=>!s.hidden);

window.secHead=function(cls,title,desc,ico,stats){
 const id=HEAD2ID[title];const nm=id&&navCfg().names[id];
 return`<section class="sh ${cls} fx"><div class="sh-t"><div class="sh-ico">${ic(ico,26)}</div><div><h1>${esc(nm||title)}</h1><p>${desc}</p></div></div><div class="sh-st">${stats.map(s=>`<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div></section>`};
window.tabsHtml=function(list,cur,act){
 const tn=navCfg().tabs;
 return`<div class="tabs">${list.map(([k,l])=>`<button class="tab ${k===cur?'on':''}" data-a="${act}" data-k="${k}">${esc(tn[act+':'+k]||l)}</button>`).join('')}</div>`};

window.topbar=function(){
 const vis=VIS();
 return`<header class="top"><div class="top-in"><div class="logo"><i></i>Мой кабинет</div><nav class="nav">${vis.map(n=>`<button class="${UI.view===n.id?'on':''}" data-a="go" data-v="${n.id}">${ic(n.icon,18)}${esc(n.title)}</button>`).join('')}</nav><span class="chip">${ic('coin',15)} ${pts()}<span class="t">&nbsp;баллов</span></span><button class="icon-btn ${UI.view==='data'?'on':''}" data-a="go" data-v="data" title="Данные и настройки" aria-label="Данные и настройки">${ic('gear',18)}</button></div></header>`};
window.botnav=function(){
 const vis=VIS();let main=vis,more=[];
 if(vis.length>5){main=vis.slice(0,4);more=vis.slice(4)}
 const onMore=more.some(m=>m.id===UI.view)||UI.view==='data';
 const cols=main.length+(more.length?1:0);
 return`<nav class="bnav" style="grid-template-columns:repeat(${Math.max(cols,1)},1fr)">${main.map(n=>`<button class="${UI.view===n.id?'on':''}" data-a="go" data-v="${n.id}">${ic(n.icon,20)}<span>${esc(n.title)}</span></button>`).join('')}${more.length?`<button class="${onMore?'on':''}" data-a="more">${ic('more',20)}<span>Ещё</span></button>`:''}</nav>`};
Object.assign(A,{
 more:()=>{
  const vis=VIS();const more=vis.length>5?vis.slice(4):[];
  const m=document.createElement('div');m.className='modal';
  m.innerHTML=`<div class="sheet fx"><div class="row sp"><h3>Ещё</h3><button class="icon-btn" data-x="1">${ic('x',16)}</button></div><div class="moregrid">${more.map(n=>`<button class="mtile ${UI.view===n.id?'on':''}" data-a="go" data-v="${n.id}">${ic(n.icon,26)}<span>${esc(n.title)}</span></button>`).join('')}<button class="mtile ${UI.view==='data'?'on':''}" data-a="go" data-v="data">${ic('gear',26)}<span>Данные и настройки</span></button></div></div>`;
  document.body.appendChild(m);
  m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-x]')||e.target.closest('[data-a]'))setTimeout(()=>m.remove(),0)});
 }
});

/* ===== ВСПОМОГАТЕЛЬНОЕ ===== */
function toastUndo(msg,fn){
 const t=document.createElement('div');t.className='toast undo';t.innerHTML=`<span>${esc(msg)}</span><button type="button">${ic('undo',15)} Отменить</button>`;
 document.body.appendChild(t);let done=false;
 t.querySelector('button').onclick=()=>{if(done)return;done=true;fn();t.remove()};
 setTimeout(()=>t.classList.add('out'),5200);setTimeout(()=>t.remove(),5700);
}
function listSuggest(name){const l=(S.lists||[]).find(x=>x.title.trim().toLowerCase()===name.toLowerCase());return l?l.items.filter(i=>!i.done).map(i=>i.text):[]}
function ensureLists(){
 if(!S.listsInit){
  [['Растения','leaf'],['К прочтению','book'],['Покупки','bag']].forEach(([t,i])=>{if(!S.lists.some(l=>l.title===t))S.lists.push({id:uid(),title:t,icon:i,items:[]})});
  S.listsInit=true;
 }
}
const find2=(arr,id)=>arr.find(x=>x.id===id);

/* ===== СПИСКИ ===== */
window.vLists=function(){
 ensureLists();
 const o=UI.listOpen&&S.lists.find(l=>l.id===UI.listOpen);
 if(o)return listDetail(o);
 const head=secHead('sh3',secTitle('lists')||'Списки','Свои списки: растения, покупки, фильмы, идеи. Данные из них подсказываются в других разделах.','list',[[S.lists.length,'списков'],[S.lists.reduce((a,l)=>a+l.items.filter(i=>!i.done).length,0),'пунктов']]);
 const cards=S.lists.map(l=>{const open=l.items.filter(i=>!i.done);
  return`<button class="card lcard fx" data-a="lopen" data-id="${l.id}"><div class="row sp"><span class="lic">${ic(l.icon||'list',24)}</span><span class="chip">${open.length}</span></div><h3>${esc(l.title)}</h3><div class="lprev">${open.slice(0,3).map(i=>`<span>${esc(i.text)}</span>`).join('')||'<span class="muted">Пока пусто</span>'}</div></button>`}).join('');
 return head+`<div class="row sp mt"><span class="muted small">Нажми на список, чтобы открыть.</span><button class="btn" data-a="ladd">${ic('plus',16)} Новый список</button></div><div class="grid lgrid">${cards}</div>`+(S.lists.length?'':empty('list','Списков пока нет','Создай первый: например «Растения» или «Фильмы».','Новый список','ladd'));
};
function careOf(list,item){return S.care.find(c=>c.src===list.id+':'+item.id)}
function listDetail(l){
 const show=UI.listDone;
 const items=l.items.filter(i=>show||!i.done);
 const isPlants=/растен|цвет/i.test(l.title),isBooks=/книг|прочт/i.test(l.title);
 const rows=items.map(i=>{
  const c=careOf(l,i);
  return`<div class="task ${i.done?'done':''}"><button class="chk ${i.done?'on':''}" data-a="litog" data-id="${i.id}" aria-label="Отметить">${i.done?ic('check',16):''}</button><div class="tt"><b>${esc(i.text)}</b>${c?`<small>${ic('drop',12)} в трекере ухода: каждые ${c.every} дн.</small>`:(i.note?`<small>${esc(i.note)}</small>`:'')}</div>`+
  (isPlants||l.care?`<button class="icon-btn ${c?'on':''}" data-a="ltrack" data-id="${i.id}" title="Трекер полива" aria-label="Трекер полива">${ic('drop',17)}</button>`:'')+
  (isBooks||l.books?`<button class="icon-btn" data-a="lbook" data-id="${i.id}" title="В «Хочу прочитать»" aria-label="В библиотеку">${ic('book',17)}</button>`:'')+
  `<button class="icon-btn" data-a="liedit" data-id="${i.id}" aria-label="Изменить">${ic('edit',16)}</button><button class="icon-btn" data-a="lidel" data-id="${i.id}" aria-label="Удалить">${ic('trash',16)}</button></div>`}).join('');
 const hint=isPlants?'Нажми на каплю у растения: оно появится в разделе «Дом» с напоминанием о поливе. Названия из этого списка подсказываются при создании дел по уходу.':isBooks?'Нажми на книгу, чтобы добавить название в библиотеку со статусом «Хочу прочитать». Названия подсказываются при добавлении книги.':'Данные этого списка подсказываются в формах других разделов, если названия совпадают.';
 return`<div class="row sp mt"><button class="btn sec sm" data-a="lback">${ic('cl',15)} Все списки</button><button class="icon-btn" data-a="ledit" data-id="${l.id}" aria-label="Настройки списка">${ic('gear',17)}</button></div>
 <section class="panel fx"><div class="row"><span class="lic">${ic(l.icon||'list',26)}</span><h2 style="font-size:30px">${esc(l.title)}</h2></div>
 <p class="muted small">${hint}</p>
 <form class="row mt" data-form="liadd"><input type="text" id="liin" placeholder="Новый пункт" autocomplete="off" enterkeyhint="done" style="flex:1;min-width:0"><button class="btn" type="submit">${ic('plus',16)} Добавить</button></form>
 <div class="mt">${rows||empty('list','Здесь пока пусто','Добавь первый пункт.')}</div>
 ${l.items.some(i=>i.done)?`<div class="row sp mt"><button class="btn sec sm" data-a="lshow">${show?'Скрыть выполненные':'Показать выполненные'} (${l.items.filter(i=>i.done).length})</button><button class="btn sec sm" data-a="lclear">Убрать выполненные</button></div>`:''}</section>`;
}
function openListItem(id){const l=S.lists.find(x=>x.id===UI.listOpen);return l?[l,l.items.find(i=>i.id===id)]:[null,null]}
Object.assign(A,{
 lopen:e=>{UI.listOpen=e.id;UI.listDone=false;render();scrollTo(0,0)},
 lback:()=>{UI.listOpen=null;render()},
 lshow:()=>{UI.listDone=!UI.listDone;render()},
 ladd:()=>simple('Новый список',[{k:'title',l:'Название',ph:'Например: Фильмы'},{k:'icon',l:'Значок',t:'select',o:PICK_ICONS.map(i=>[i,ICON_NAMES[i]])}],{icon:'list'},o=>{if(!o.title.trim())return;const l={id:uid(),title:o.title.trim(),icon:o.icon,items:[]};S.lists.push(l);UI.listOpen=l.id}),
 ledit:e=>{const l=find2(S.lists,e.id);if(!l)return;
  simple('Настройки списка',[{k:'title',l:'Название'},{k:'icon',l:'Значок',t:'select',o:PICK_ICONS.map(i=>[i,ICON_NAMES[i]])},{k:'care',l:'Связать с трекером ухода (капля у пунктов)',t:'select',o:[['','Нет'],['1','Да']]},{k:'books',l:'Связать с библиотекой книг',t:'select',o:[['','Нет'],['1','Да']]}],{title:l.title,icon:l.icon,care:l.care?'1':'',books:l.books?'1':''},
  o=>{l.title=o.title.trim()||l.title;l.icon=o.icon;l.care=!!o.care;l.books=!!o.books},
  ()=>{const keep=JSON.parse(JSON.stringify(l));const idx=S.lists.indexOf(l);S.lists.splice(idx,1);UI.listOpen=null;commit();toastUndo('Список «'+keep.title+'» удалён',()=>{S.lists.splice(Math.min(idx,S.lists.length),0,keep);commit()})})},
 liadd:()=>{const l=S.lists.find(x=>x.id===UI.listOpen),v=($('#liin')||{}).value;if(!l||!v||!v.trim())return;
  v.split('\n').map(x=>x.trim()).filter(Boolean).forEach(t=>l.items.push({id:uid(),text:t,done:false,note:''}));commit();setTimeout(()=>{const i=$('#liin');if(i)i.focus()},30)},
 litog:e=>{const[l,i]=openListItem(e.id);if(i){i.done=!i.done;commit()}},
 liedit:e=>{const[l,i]=openListItem(e.id);if(!i)return;simple('Изменить пункт',[{k:'text',l:'Название'},{k:'note',l:'Заметка'}],i,o=>{i.text=o.text.trim()||i.text;i.note=o.note;const c=careOf(l,i);if(c)c.title=(c.verb||'Полить')+': '+i.text})},
 lidel:e=>{const[l,i]=openListItem(e.id);if(!i)return;const idx=l.items.indexOf(i);l.items.splice(idx,1);
  const c=careOf(l,i);const cidx=c?S.care.indexOf(c):-1;if(c)S.care.splice(cidx,1);commit();
  toastUndo('Пункт удалён',()=>{l.items.splice(Math.min(idx,l.items.length),0,i);if(c)S.care.splice(Math.min(cidx,S.care.length),0,c);commit()})},
 lclear:()=>{const l=S.lists.find(x=>x.id===UI.listOpen);if(!l)return;const gone=l.items.filter(i=>i.done);if(!gone.length)return;const all=l.items.slice();l.items=l.items.filter(i=>!i.done);commit();toastUndo('Убрано выполненных: '+gone.length,()=>{l.items=all;commit()})},
 ltrack:e=>{const[l,i]=openListItem(e.id);if(!i)return;const c=careOf(l,i);
  const verb=c?(c.verb||'Полить'):'Полить';
  simple(c?'Трекер ухода':'Добавить в трекер ухода',[{k:'verb',l:'Что делать',sug:['Полить','Опрыскать','Подкормить','Пересадить','Протереть листья']},{k:'every',l:'Повторять каждые (дней)',t:'number'}],{verb,every:c?c.every:7},
  o=>{const v=(o.verb||'Полить').trim()||'Полить',ev=Math.max(1,+o.every||7);if(c){c.verb=v;c.every=ev;c.title=v+': '+i.text}else S.care.push({id:uid(),group:/растен|цвет/i.test(l.title)?'Растения':l.title,title:v+': '+i.text,verb:v,every:ev,last:today(),src:l.id+':'+i.id});toast('Готово: смотри раздел «'+secTitle('care')+'»')},
  c?()=>{const cidx=S.care.indexOf(c);S.care.splice(cidx,1);commit();toastUndo('Убрано из трекера',()=>{S.care.splice(Math.min(cidx,S.care.length),0,c);commit()})}:null)},
 lbook:e=>{const[l,i]=openListItem(e.id);if(!i)return;
  if(S.books.some(b=>b.title.trim().toLowerCase()===i.text.trim().toLowerCase())){toast('Эта книга уже есть в библиотеке');return}
  S.books.push({id:uid(),title:i.text,author:'',status:'Хочу прочитать',pages:0,read:0,rating:0,note:''});i.done=true;commit();toast('Книга добавлена в библиотеку')}
});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-form="liadd"]');if(f){e.preventDefault();A.liadd()}});

/* ===== СВОИ РАЗДЕЛЫ ===== */
function pageOf(id){S.pages=S.pages||{};return S.pages[id]||(S.pages[id]={note:'',items:[]})}
function vCustom(id){
 const c=navCfg().custom.find(x=>x.id===id);if(!c){UI.view='home';return vHome()}
 const p=pageOf(id);const title=secTitle(id)||c.title;
 const rows=p.items.map(i=>`<div class="task ${i.done?'done':''}"><button class="chk ${i.done?'on':''}" data-a="cptog" data-p="${id}" data-id="${i.id}">${i.done?ic('check',16):''}</button><div class="tt"><b>${esc(i.text)}</b></div><button class="icon-btn" data-a="cpdel" data-p="${id}" data-id="${i.id}" aria-label="Удалить">${ic('trash',16)}</button></div>`).join('');
 return secHead('sh3',title,'Свой раздел: заметки и дела. Название, значок и порядок меняются в «Данные и настройки».',c.icon||'sparkle',[[p.items.filter(i=>!i.done).length,'дел'],[p.note.length?'есть':'пусто','заметки']])+
 `<div class="grid"><section class="card fx"><h3>Заметки</h3><textarea data-c="cpnote" data-p="${id}" placeholder="Пиши здесь всё, что нужно">${esc(p.note)}</textarea></section><section class="card fx"><h3>Дела</h3><form class="row mt" data-form="cpadd" data-p="${id}"><input type="text" placeholder="Новое дело" style="flex:1;min-width:0"><button class="btn" type="submit">${ic('plus',16)}</button></form><div class="mt">${rows||'<p class="muted small">Пока пусто</p>'}</div></section></div>`;
}
function ensureViews(){navCfg().custom.forEach(c=>{VIEWS[c.id]=()=>vCustom(c.id)});VIEWS.lists=vLists}
Object.assign(A,{
 cptog:e=>{const i=find2(pageOf(e.p).items,e.id);if(i){i.done=!i.done;commit()}},
 cpdel:e=>{const p=pageOf(e.p);const idx=p.items.findIndex(x=>x.id===e.id);if(idx<0)return;const it=p.items.splice(idx,1)[0];commit();toastUndo('Дело удалено',()=>{p.items.splice(Math.min(idx,p.items.length),0,it);commit()})}
});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-form="cpadd"]');if(!f)return;e.preventDefault();const v=f.querySelector('input').value.trim();if(!v)return;pageOf(f.dataset.p).items.push({id:uid(),text:v,done:false});commit()});
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.c==='cpnote'){pageOf(el.dataset.p).note=el.value;save()}});

/* ===== ДАННЫЕ И НАСТРОЙКИ ===== */
function secSettingsHtml(){
 const secs=allSections(),nv=navCfg();
 const rows=secs.map((s,i)=>`<div class="srow ${s.hidden?'off':''}"><div class="row" style="flex-wrap:nowrap"><span class="lic">${ic(s.icon,20)}</span><input type="text" value="${esc(s.title)}" data-n="secname" data-id="${s.id}" aria-label="Название раздела" maxlength="24"></div><div class="row" style="gap:6px"><button class="icon-btn" data-a="secmv" data-id="${s.id}" data-d="-1" ${i===0?'disabled':''} aria-label="Выше">${ic('up',17)}</button><button class="icon-btn" data-a="secmv" data-id="${s.id}" data-d="1" ${i===secs.length-1?'disabled':''} aria-label="Ниже">${ic('down',17)}</button>${s.id==='home'?'':`<button class="icon-btn ${s.hidden?'':'on'}" data-a="sechide" data-id="${s.id}" aria-label="${s.hidden?'Показать':'Скрыть'}" title="${s.hidden?'Показать':'Скрыть'}">${ic(s.hidden?'eyeoff':'eye',17)}</button>`}${s.custom?`<button class="icon-btn" data-a="secdel" data-id="${s.id}" aria-label="Удалить раздел">${ic('trash',16)}</button>`:''}</div></div>`).join('');
 const tabs=Object.entries(SUBTABS).map(([v,o])=>`<details class="dtl"><summary><span>Вкладки: ${esc(secTitle(v))}</span></summary><div class="col" style="padding:8px 0">${o.tabs.map(([k,l])=>`<input type="text" value="${esc(nv.tabs[o.act+':'+k]||l)}" data-n="tabname" data-key="${o.act}:${k}" data-def="${esc(l)}" aria-label="${esc(l)}" maxlength="24">`).join('')}</div></details>`).join('');
 return`<section class="card fx"><div class="row sp"><h3>Разделы и вкладки</h3><button class="btn sm" data-a="secadd">${ic('plus',15)} Раздел</button></div><p class="muted small">Переименовывай, скрывай (данные сохраняются) и меняй порядок. На iPhone первые четыре видимых раздела попадают в нижнюю панель, остальные в «Ещё».</p><div class="col mt">${rows}</div><div class="mt">${tabs}</div><div class="row mt"><button class="btn sec sm" data-a="secreset">Вернуть исходные названия</button><button class="btn sec sm" data-a="secorder">Вернуть порядок и показать все</button></div></section>`;
}
window.vData=function(){
 const p=S.profile;
 const age=p.lastExport?diffD(today(),p.lastExport):null;
 const warn=age==null?'Копия в файл ещё не делалась.':age>14?`Последняя копия в файл была ${age} дн. назад. Сделай новую.`:`Последняя копия в файл: ${fmtD(p.lastExport)}.`;
 return secHead('sh3','Данные и настройки','Данные хранятся на этом устройстве и сохраняются сами. Копию в файл стоит делать регулярно.','gear',[[S.tasks.length,'задач'],[S.books.length,'книг']])+
 `<div class="grid"><section class="card fx"><h3>Резервная копия</h3><p class="muted small">Файл содержит всё: задачи, календарь, книги, привычки, настройки.</p><p class="small ${age==null||age>14?'badc':'muted'}">${warn}</p><div class="row mt"><button class="btn" data-a="export">${ic('download',16)} Сохранить копию</button><button class="btn sec" data-a="import">${ic('upload',16)} Загрузить копию</button></div><input type="file" id="impfile" accept=".json,application/json" style="display:none"><p class="muted small mt">Хранилище: ${Store.mode==='idb'?'IndexedDB, автосохранение после каждого изменения':'запасное (localStorage)'}.</p></section>
 <section class="card fx"><h3>Автокопии</h3><p class="muted small">Приложение само хранит последние версии данных на устройстве, в том числе перед каждым импортом. Из любой можно вернуться.</p><div id="snaps" class="mt"><p class="muted small">Загрузка…</p></div></section>
 ${secSettingsHtml()}
 <section class="card fx"><div class="row sp"><h3>Профиль</h3><button class="btn sec sm" data-a="pedit">${ic('edit',15)} Изменить</button></div><div class="kv"><span>Имя</span><b>${esc(p.name)}</b></div><div class="kv"><span>Рост / вес</span><b>${p.height} см / ${p.weight} кг</b></div><div class="kv"><span>Норма воды</span><b>${p.waterNorm} мл</b></div><div class="kv"><span>Цикл / менструация</span><b>${p.cycleLen} / ${p.periodLen} дн.</b></div><div class="kv"><span>Цель сна</span><b>${p.sleepGoal} ч</b></div><div class="kv"><span>Утренняя заставка</span><b>${p.splash?'включена':'выключена'}</b></div><div class="mt2"><button class="btn warn sm" data-a="reset">Заменить данные примерами</button></div></section></div>`;
};
VIEWS.data=window.vData;
const _after=window.afterRender;
window.afterRender=function(){_after();
 const box=$('#snaps');
 if(box)Store.snaps().then(l=>{const b=$('#snaps');if(!b)return;b.innerHTML=l.length?l.map(s=>`<div class="kv"><span>${new Date(s.at).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}<br><small class="muted">${esc(s.label)}</small></span><button class="btn sec sm" data-a="snaprest" data-at="${esc(s.at)}">Вернуть</button></div>`).join(''):'<p class="muted small">Пока нет</p>'});
};
Object.assign(A,{
 export:()=>doExport(),
 import:()=>{const i=$('#impfile');if(i){i.value='';i.click()}},
 snaprest:e=>{if(confirm('Вернуть данные на выбранный момент? Текущее состояние тоже сохранится в автокопиях.'))restoreSnap(e.at)},
 reset:()=>{if(confirm('Все ваши данные будут заменены примерами. Продолжить?')&&confirm('Точно заменить? Текущее состояние сохранится в автокопиях.')){Store.snapshot('Перед заменой примерами',S).then(()=>{S=migrate(seed());commit()})}},
 secmv:e=>{const ids=allSections().map(s=>s.id),i=ids.indexOf(e.id),j=i+(+e.d);if(j<0||j>=ids.length)return;[ids[i],ids[j]]=[ids[j],ids[i]];navCfg().order=ids;commit()},
 sechide:e=>{const h=navCfg().hidden;if(h[e.id])delete h[e.id];else h[e.id]=true;commit()},
 secadd:()=>simple('Новый раздел',[{k:'title',l:'Название'},{k:'icon',l:'Значок',t:'select',o:PICK_ICONS.map(i=>[i,ICON_NAMES[i]])}],{icon:'sparkle'},o=>{const t=o.title.trim();if(!t)return;const c={id:'c'+uid(),title:t,title0:t,icon:o.icon};navCfg().custom.push(c);ensureViews();toast('Раздел добавлен')}),
 secdel:e=>{const nv=navCfg(),c=nv.custom.find(x=>x.id===e.id);if(!c)return;if(!confirm('Удалить раздел «'+secTitle(c.id)+'» вместе с его заметками и делами?'))return;
  const page=S.pages&&S.pages[c.id],idx=nv.custom.indexOf(c),ord=nv.order.slice();nv.custom.splice(idx,1);nv.order=nv.order.filter(i=>i!==c.id);if(S.pages)delete S.pages[c.id];if(UI.view===c.id)UI.view='data';commit();
  toastUndo('Раздел удалён',()=>{nv.custom.splice(Math.min(idx,nv.custom.length),0,c);nv.order=ord;if(page){S.pages=S.pages||{};S.pages[c.id]=page}ensureViews();commit()})},
 secreset:()=>{const nv=navCfg();nv.names={};nv.tabs={};nv.custom.forEach(c=>{c.title=c.title0||c.title});commit();toast('Исходные названия возвращены')},
 secorder:()=>{const nv=navCfg();nv.order=[];nv.hidden={};commit();toast('Порядок восстановлен, все разделы показаны')}
});
document.addEventListener('change',e=>{const el=e.target;
 if(el.id==='impfile'){const f=el.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{importDialog(parseBackup(r.result))}catch(x){toast('Это не похоже на копию кабинета. Выбери файл .json, сохранённый в приложении.')}el.value=''};
  r.onerror=()=>toast('Не получилось прочитать файл');r.readAsText(f);return}
 const n=el.dataset&&el.dataset.n;if(!n)return;const nv=navCfg(),v=el.value.trim();
 if(n==='secname'){const id=el.dataset.id,c=nv.custom.find(x=>x.id===id);if(c){c.title=v||c.title0||c.title;if(v)nv.names[id]=v;else delete nv.names[id]}else if(v)nv.names[id]=v;else delete nv.names[id];commit()}
 if(n==='tabname'){const k=el.dataset.key;if(v&&v!==el.dataset.def)nv.tabs[k]=v;else delete nv.tabs[k];commit()}
});
