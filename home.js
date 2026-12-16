/* ===== ГЛАВНАЯ: рукописная заметка, мини-календарь, книга, карта дня, колесо ===== */
const _vHome0=window.vHome;
function cardOfDay(){const t=today();let h=0;for(const ch of t)h=(h*31+ch.charCodeAt(0))|0;const id=Math.abs(h)%78;return CARDS.find(c=>c.id===id)||CARDS[0]}
function miniCal(){
 const t=today(),d0=pdd(t),y=d0.getFullYear(),m=d0.getMonth(),lead=monIdx(new Date(y,m,1)),total=Math.ceil((lead+lastDay(y,m))/7)*7;let cells='';
 for(let i=0;i<total;i++){const d=new Date(y,m,1-lead+i),k=dk(d),out=d.getMonth()!==m,items=tasksOn(k),cols=[...new Set(items.map(catColor))].slice(0,3);
  cells+=`<button class="cd ${out?'out':''} ${k===t?'today':''}" data-a="homecal" data-d="${k}" aria-label="${d.getDate()} ${MONTHS[m]}"><b>${d.getDate()}</b><span class="cdots">${cols.map(x=>`<i style="background:${x}"></i>`).join('')}</span></button>`}
 return`<section class="card fx"><div class="row sp"><h3 style="text-transform:capitalize">${MONTHS[m]} <small class="muted">${y}</small></h3><button class="btn sec sm" data-a="homecal" data-d="${t}">Календарь</button></div><div class="wdl">${WDS.map(w=>`<span>${w}</span>`).join('')}</div><div class="mgrid mini">${cells}</div></section>`}
function readingCard(){bookNorm();const cur=S.books.filter(b=>b.status===READ_),want=S.books.filter(b=>b.status===WANT).length;
 const body=cur.length?cur.slice(0,2).map(b=>`<div class="bkrow"><button class="bk-open nb" data-a="bopen" data-id="${b.id}" style="all:unset;cursor:pointer;display:flex;gap:12px;align-items:center;flex:1;min-width:0">${coverHtml(b,'sm')}<div style="min-width:0"><b>${esc(b.title)}</b><p class="muted small">${esc(b.author||'')}</p>${b.pages?bar(b.read||0,b.pages,'g')+`<p class="small muted">${b.read||0} из ${b.pages} стр.</p>`:''}</div></button>${b.pages?`<button class="btn sec sm" data-a="bpg" data-id="${b.id}">+10</button>`:''}</div>`).join('')
  :`<p class="muted small">Сейчас ничего не читаешь.</p>`;
 return`<section class="card fx"><div class="row sp"><h3>Читаю</h3><button class="icon-btn" data-a="go" data-v="learn" aria-label="Книги">${ic('book',16)}</button></div>${body}${want?`<button class="btn sec sm mt" data-a="bpick">${ic('sparkle',14)} Выбери мне книгу (${want})</button>`:`<button class="btn sec sm mt" data-a="badd">${ic('plus',14)} Добавить книгу</button>`}</section>`}
function dayCardCard(){const c=cardOfDay();
 return`<section class="card fx"><div class="row sp"><h3>Карта дня</h3><button class="btn sec sm" data-a="homecard">Изучить</button></div><div class="row" style="gap:14px;align-items:center"><img src="img/tarot/${c.id}.jpg" alt="${esc(c.name)}" class="dcimg"><div><b style="font-family:var(--serif);font-size:18px">${esc(c.name)}</b><p class="muted small">${esc(c.up||'')}</p></div></div></section>`}
function wheelCard(){const w=wheelState(),l=w.rounds[w.rounds.length-1],days=l?diffD(today(),l.date):null;
 const mini=l?radarSvg(w.spheres,[{scores:l.scores,color:WCOL.a}],{mini:true,size:120,pad:8}):'';
 return`<section class="card fx"><div class="row sp"><h3>Колесо баланса</h3></div><div class="row" style="gap:12px;align-items:center">${l?`<div style="width:96px;flex:none">${mini}</div>`:''}<div><p class="small">${l?(days>=30?`Последний замер был ${days} дн. назад. Пора заглянуть в себя.`:`Последний замер: ${fmtD(l.date)}.`):'Ты ещё не делала замер.'}</p><button class="btn sm mt" data-a="homewheel">${l?'Новый замер':'Сделать замер'}</button></div></div></section>`}
function listsCard(){ensureLists();const L=(S.lists||[]);if(!L.length)return'';
 return`<section class="card fx"><div class="row sp"><h3>Списки</h3><button class="btn sec sm" data-a="go" data-v="lists">Открыть</button></div>${L.slice(0,4).map(l=>`<div class="row sp small" style="padding:6px 0;border-top:1px solid var(--line)"><span>${esc(l.title||l.name||'')}</span><span class="muted">${(l.items||[]).length}</span></div>`).join('')}</section>`}
window.vHome=function(){
 const full=_vHome0(),i=full.indexOf('<section class="cats'),j=full.indexOf('<div class="grid">');
 const head=i>0?full.slice(0,i):'',cat=i>0?full.slice(i,j):'';
 const d=dayGet(today());
 const note=`<div class="hand-note homenote">${d.main?`Сегодня главное: ${esc(d.main)}`:'Выбери одно главное дело на сегодня'}</div>`;
 return head+note+cat+`<div class="grid">${startCard()}${planCard()}${miniCal()}${readingCard()}${dayCardCard()}${wheelCard()}${habitsCard()}${careCard(true)}${focusCard()}${listsCard()}${summaryCard(false)}</div>`};
VIEWS.home=window.vHome;
Object.assign(A,{
 homecal:e=>{const d=pdd(e.d);UI.cal={y:d.getFullYear(),m:d.getMonth(),sel:e.d};UI.view='day';UI.sub.day='cal';render();window.scrollTo(0,0)},
 homewheel:()=>{UI.view='body';UI.sub.body='wheel';UI.wheel={mode:'new'};render();window.scrollTo(0,0)},
 homecard:()=>{UI.view='learn';UI.sub.learn='tarot';render();window.scrollTo(0,0)}
});
