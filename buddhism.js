/* ===== БУДДИЗМ: учебник (оглавление, темы, словарь, тест, литература) ===== */
const _lBud0=window.lBud;
function bd2(){if(!S.bud2)S.bud2={read:{},ex:{},test:{best:0,runs:0}};const b=S.bud2;b.read=b.read||{};b.ex=b.ex||{};b.test=b.test||{best:0,runs:0};return b}
const BDU=()=>UI.bd=UI.bd||{tab:'book',open:null,show:{},test:null};
const bdPages=()=>{let n=0;BUD2.forEach(t=>t.p.forEach(p=>n+=p.length));return n};
function bdTerms(){const m=new Map();BUD2.forEach(t=>t.terms.forEach(x=>{if(!m.has(x[0]))m.set(x[0],{d:x[1],t:t.id})}));BUD2_GLOSS_EXTRA.forEach(x=>{if(!m.has(x[0]))m.set(x[0],{d:x[1],t:0})});return[...m.entries()].sort((a,b)=>a[0].localeCompare(b[0],'ru'))}
window.lBud=function(){
 const U=BDU(),b=bd2(),tabs=[['book','Учебник'],['gloss','Словарь'],['test','Тест'],['read','Что читать'],['old','Короткая программа']];
 let body;
 if(U.tab==='gloss')body=bdGloss();else if(U.tab==='test')body=bdTest();else if(U.tab==='read')body=bdRead();else if(U.tab==='old')body=_lBud0();else body=U.open?bdTopic(U.open):bdToc();
 return tabsHtml(tabs,U.tab,'bd2tab')+body};
function bdToc(){const b=bd2(),n=Object.keys(b.read).length;
 return`<section class="card fx"><div class="row sp"><h3>Учебник по буддизму</h3><span class="chip">${n}/15</span></div>${bar(n,15)}<p class="muted small">Пятнадцать тем с нуля: объяснение, термины, примеры из жизни, вопросы для самопроверки и упражнение. Там, где школы расходятся, это отмечено отдельно. Всё работает без интернета.</p>
 <p class="small muted">Общий объём — около ${Math.round(bdPages()/1800)} страниц текста. Читай по одной теме в день.</p></section>
 <section class="card fx mt">${BUD2.map(t=>{const r=b.read[t.id];return`<button class="lesson ${r?'done':''}" data-a="bd2open" data-id="${t.id}" style="width:100%;text-align:left"><div class="num">${r?ic('check',16):t.id}</div><div class="grow"><b>${esc(t.t)}</b><div class="small muted">${t.min} мин${b.ex[t.id]?' · упражнение ✓':''}</div></div>${ic('cr',16)}</button>`}).join('')}</section>`}
function bdTopic(id){const t=BUD2.find(x=>x.id===id),b=bd2(),U=BDU(),i=BUD2.indexOf(t);
 const prev=BUD2[i-1],next=BUD2[i+1];
 return`<section class="card fx"><button class="btn sec sm" data-a="bd2back">${ic('cl',15)} К оглавлению</button><span class="eyebrow" style="display:block;margin-top:14px">Тема ${t.id} из 15 · ${t.min} мин</span><h2 style="font-size:28px;margin:4px 0 10px">${esc(t.t)}</h2>${t.p.map(p=>`<p class="bdp">${esc(p)}</p>`).join('')}
 <div class="sec-t">Термины</div>${t.terms.map(x=>`<div class="kv"><b>${esc(x[0])}</b><span style="text-align:right">${esc(x[1])}</span></div>`).join('')}
 <div class="sec-t">Примеры из жизни</div>${t.ex.map(e=>`<div class="note bdex">${esc(e)}</div>`).join('')}
 <div class="sec-t">Вопросы для самопроверки</div>${t.q.map((q,k)=>{const key=t.id+'-'+k,sh=U.show[key];return`<div class="bdq"><b>${k+1}. ${esc(q[0])}</b>${sh?`<p class="bda">${esc(q[1])}</p>`:''}<button class="btn sec sm" data-a="bd2show" data-k="${key}">${sh?'Скрыть ответ':'Показать ответ'}</button></div>`}).join('')}
 <div class="sec-t">Упражнение</div><div class="task ${b.ex[t.id]?'done':''}"><button class="chk ${b.ex[t.id]?'on':''}" data-a="bd2ex" data-id="${t.id}" aria-label="Упражнение выполнено">${b.ex[t.id]?ic('check',16):''}</button><div class="tt"><b>${esc(t.pr)}</b><small>Отметь, когда выполнишь</small></div></div>
 <div class="row mt"><button class="btn ${b.read[t.id]?'sec':''}" data-a="bd2read" data-id="${t.id}">${ic('check',16)} ${b.read[t.id]?'Тема изучена (снять)':'Отметить как изученную'}</button></div>
 <div class="row sp mt">${prev?`<button class="btn sec sm" data-a="bd2open" data-id="${prev.id}">${ic('cl',14)} ${esc(prev.t)}</button>`:'<span></span>'}${next?`<button class="btn sec sm" data-a="bd2open" data-id="${next.id}">${esc(next.t)} ${ic('cr',14)}</button>`:''}</div></section>`}
function bdGloss(){const L=bdTerms();
 return`<section class="card fx"><h3>Словарь терминов</h3><p class="muted small">${L.length} понятий по алфавиту. Нажми на термин с номером темы, чтобы перейти к ней.</p><input type="text" id="bd2q" placeholder="Найти термин" autocomplete="off" aria-label="Поиск по словарю">
 <div id="bd2list">${L.map(([k,v])=>`<div class="kv bdg" data-s="${esc((k+' '+v.d).toLowerCase())}"><b>${v.t?`<button class="lnk" data-a="bd2open" data-id="${v.t}">${esc(k)}</button>`:esc(k)}</b><span style="text-align:right">${esc(v.d)}</span></div>`).join('')}</div></section>`}
function bdTest(){const U=BDU(),b=bd2(),z=U.test;
 if(!z)return`<section class="card fx"><h3>Итоговый тест</h3><p class="muted small">${BUD2_TEST.length} вопросов по всему учебнику. Варианты ответов перемешиваются каждый раз. Лучший результат: ${b.test.best?b.test.best+'/'+BUD2_TEST.length:'—'}. Пройдено раз: ${b.test.runs}.</p><button class="btn" data-a="bd2tstart">Начать тест</button></section>`;
 if(z.done){const pc=Math.round(z.score/z.qs.length*100);return`<section class="card fx"><div class="stat"><b>${z.score}/${z.qs.length}</b><span>${pc>=80?'Отличный результат!':pc>=60?'Хорошо, есть что повторить.':'Стоит перечитать темы и попробовать снова.'}</span></div>${z.wrong.length?`<div class="sec-t">Повтори темы</div><p class="small muted">${z.wrong.map(w=>esc(w)).join('<br>')}</p>`:''}<div class="row mt"><button class="btn" data-a="bd2tstart">Ещё раз</button><button class="btn sec" data-a="bd2tquit">Закрыть</button></div></section>`}
 const q=z.qs[z.i];
 return`<section class="card fx"><div class="row sp"><span class="eyebrow">Вопрос ${z.i+1} из ${z.qs.length}</span><button class="btn sec sm" data-a="bd2tquit">Выйти</button></div>${bar(z.i,z.qs.length)}<div class="qq">${esc(q.q)}</div>${q.o.map((o,i)=>`<button class="opt ${z.checked?(o===q.right?'ok':z.sel===i?'bad':''):''}" data-a="bd2ta" data-i="${i}">${esc(o)}</button>`).join('')}${z.checked?`<button class="btn mt" data-a="bd2tn">${z.i+1<z.qs.length?'Дальше':'Результат'}</button>`:''}</section>`}
function bdRead(){return`<section class="card fx"><h3>Что читать дальше</h3><p class="muted small">Названия даны по русским изданиям. Переводы и издания бывают разные, поэтому сверяйся с каталогом библиотеки или магазина.</p>${BUD2_READ.map(g=>`<div class="sec-t">${esc(g.h)}</div>${g.l.map(x=>`<div class="bdq"><b>${esc(x[0])}</b><p class="small muted">${esc(x[1])}</p></div>`).join('')}`).join('')}</section>`}
Object.assign(A,{
 bd2tab:e=>{BDU().tab=e.k;render()},
 bd2open:e=>{const U=BDU();U.tab='book';U.open=+e.id;render();window.scrollTo(0,0)},
 bd2back:()=>{BDU().open=null;render();window.scrollTo(0,0)},
 bd2show:e=>{const s=BDU().show;s[e.k]=!s[e.k];render()},
 bd2ex:e=>{const b=bd2();b.ex[e.id]=!b.ex[e.id];if(!b.ex[e.id])delete b.ex[e.id];commit()},
 bd2read:e=>{const b=bd2();if(b.read[e.id])delete b.read[e.id];else{b.read[e.id]=today();toast('Тема отмечена как изученная')}commit()},
 bd2tstart:()=>{const U=BDU();U.tab='test';U.test={qs:shuf(BUD2_TEST).map(r=>({q:r[0],right:r[1],o:shuf(r.slice(1))})),i:0,score:0,sel:null,checked:false,done:false,wrong:[]};render()},
 bd2ta:e=>{const z=BDU().test;if(z.checked)return;const q=z.qs[z.i];z.sel=+e.i;z.checked=true;if(q.o[z.sel]===q.right)z.score++;else z.wrong.push(q.q);render()},
 bd2tn:()=>{const z=BDU().test;if(z.i+1<z.qs.length){z.i++;z.sel=null;z.checked=false}else{z.done=true;const b=bd2();b.test.runs++;if(z.score>b.test.best)b.test.best=z.score;save();if(z.score===z.qs.length)confetti()}render()},
 bd2tquit:()=>{BDU().test=null;render()}
});
document.addEventListener('input',e=>{if(e.target&&e.target.id==='bd2q'){const q=e.target.value.trim().toLowerCase();document.querySelectorAll('#bd2list .bdg').forEach(r=>{r.hidden=!!q&&!r.dataset.s.includes(q)})}});
