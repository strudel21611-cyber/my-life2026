/* ===== КНИГИ: общая библиотека, полка, случайный выбор ===== */
const SPINES=['#6b3f5a','#4f5f4a','#8a5a52','#3f4a63','#7a6a3e','#5a3f6b','#3e5a5a','#8a4a5e','#a07a4e','#556b4f','#6a4a3a','#45506e'];
const hashStr=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h)};
const spineColor=b=>b.color||SPINES[hashStr(b.title||'')%SPINES.length];
const WANT='Хочу прочитать',READ_='Читаю',DONE='Прочитано';
function bookNorm(){S.books.forEach(b=>{if(b.cover==null)b.cover='';if(b.start==null)b.start='';if(b.end==null)b.end=''});if(!S.bookPick)S.bookPick={seen:[],cur:null}}
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const coverHtml=(b,cls='')=>b.cover?`<img class="bcov ${cls}" src="${b.cover}" alt="Обложка: ${esc(b.title)}">`:`<div class="bcov gen ${cls}" style="--c:${spineColor(b)}"><span>${esc(b.title)}</span><small>${esc(b.author||'')}</small></div>`;

/* уменьшаем обложку, чтобы не раздувать хранилище */
function readCover(file){return new Promise((res,rej)=>{
 const fr=new FileReader();fr.onerror=()=>rej();
 fr.onload=()=>{const im=new Image();im.onerror=()=>rej();im.onload=()=>{const W=360,k=Math.min(1,W/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.82))};im.src=fr.result};
 fr.readAsDataURL(file)})}

function bookForm(b){
 bookNorm();const ed=!!b,v=ed?Object.assign({},b):{title:'',author:'',status:WANT,pages:'',read:0,rating:0,note:'',cover:'',start:'',end:''};
 const html=()=>`<form><div class="row sp"><h3>${ed?'Книга':'Новая книга'}</h3><button type="button" class="icon-btn" data-x="1" aria-label="Закрыть">${ic('x',16)}</button></div>
 <div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:14px;margin-top:8px"><div class="cvpick">${coverHtml(v,'sm')}<label class="btn sec sm cvbtn">${v.cover?'Сменить':'Обложка'}<input type="file" accept="image/*" id="cvfile" style="display:none"></label>${v.cover?'<button type="button" class="btn sec sm" data-nocover="1">Убрать</button>':''}</div>
 <div style="flex:1;min-width:0"><label class="lbl">Название</label><input type="text" name="title" value="${esc(v.title)}" list="dl_bt" autocomplete="off"><datalist id="dl_bt">${listSuggest('К прочтению').map(x=>`<option value="${esc(x)}">`).join('')}</datalist><label class="lbl">Автор</label><input type="text" name="author" value="${esc(v.author||'')}"></div></div>
 <label class="lbl">Статус</label><select name="status">${[WANT,READ_,DONE].map(s=>`<option ${v.status===s?'selected':''}>${s}</option>`).join('')}</select>
 <div class="row" style="flex-wrap:nowrap;gap:10px"><div style="flex:1;min-width:0"><label class="lbl">Начала читать</label><input type="date" name="start" value="${v.start||''}"></div><div style="flex:1;min-width:0"><label class="lbl">Закончила</label><input type="date" name="end" value="${v.end||''}"></div></div>
 <div class="row" style="flex-wrap:nowrap;gap:10px"><div style="flex:1;min-width:0"><label class="lbl">Страниц всего</label><input type="number" name="pages" value="${v.pages||''}"></div><div style="flex:1;min-width:0"><label class="lbl">Прочитано</label><input type="number" name="read" value="${v.read||0}"></div></div>
 <label class="lbl">Моя оценка</label><div class="starrow">${[1,2,3,4,5].map(i=>`<button type="button" class="star ${v.rating>=i?'on':''}" data-star="${i}" aria-label="${i}">★</button>`).join('')}<button type="button" class="btn sec sm" data-star="0">Сбросить</button></div>
 <label class="lbl">Заметки и впечатления</label><textarea name="note" rows="4">${esc(v.note||'')}</textarea>
 <div class="row mt2"><button class="btn" type="submit">Сохранить</button>${ed?'<button type="button" class="btn warn" data-del="1">Удалить</button>':''}</div></form>`;
 const m=mkModal(html(),'catm'),sh=m.firstElementChild,F=()=>sh.querySelector('form');
 const grab=()=>{const f=F();return{title:f.title.value,author:f.author.value,status:f.status.value,start:f.start.value,end:f.end.value,pages:f.pages.value,read:f.read.value,note:f.note.value}};
 const redraw=()=>{Object.assign(v,grab());sh.innerHTML=html()};
 sh.addEventListener('change',async e=>{
  if(e.target.id==='cvfile'){const f=e.target.files[0];if(!f)return;try{const d=await readCover(f);Object.assign(v,grab());v.cover=d;redraw()}catch(x){toast('Не получилось открыть картинку')}return}
  if(e.target.name==='status'){const f=F(),s=f.status.value;if(s===READ_&&!f.start.value)f.start.value=today();if(s===DONE){if(!f.end.value)f.end.value=today();if(!f.start.value)f.start.value=today();if(f.pages.value)f.read.value=f.pages.value}}
 });
 sh.addEventListener('click',e=>{
  const st=e.target.closest('[data-star]');if(st){v.rating=+st.dataset.star;sh.querySelectorAll('.star').forEach(x=>x.classList.toggle('on',v.rating>=+x.dataset.star));return}
  if(e.target.closest('[data-nocover]')){Object.assign(v,grab());v.cover='';redraw();return}
  if(e.target.closest('[data-x]')){m.remove();return}
  if(e.target.closest('[data-del]')){m.remove();A.bdel({id:b.id});return}
 });
 m.addEventListener('click',e=>{if(e.target===m)m.remove()});
 sh.addEventListener('submit',e=>{e.preventDefault();const g=grab();if(!g.title.trim()){toast('Напиши название книги');return}
  const o={title:g.title.trim(),author:g.author.trim(),status:g.status,start:g.start,end:g.end,pages:+g.pages||0,read:+g.read||0,rating:v.rating,note:g.note,cover:v.cover||''};
  if(o.status===DONE&&o.pages)o.read=o.pages;
  m.remove();if(ed)Object.assign(b,o);else S.books.push(Object.assign({id:uid()},o));commit();toast(ed?'Книга сохранена':'Книга добавлена');
 });
}
window.bookForm=bookForm;

/* ===== карточка книги с полки ===== */
function bookCard(id){
 const b=find(S.books,id);if(!b)return;
 const done=S.books.filter(x=>x.status===DONE),i=done.indexOf(b);
 const dates=[b.start&&'начала '+fmtD(b.start),b.end&&'закончила '+fmtD(b.end)].filter(Boolean).join(' · ');
 const m=mkModal(`<div class="row sp"><span class="badge c">${esc(b.status)}</span><button class="icon-btn" data-x="1" aria-label="Закрыть">${ic('x',16)}</button></div>
 <div class="bk-open">${coverHtml(b)}<div><h2 style="font-size:24px;line-height:1.2">${esc(b.title)}</h2><p class="muted">${esc(b.author||'')}</p>${b.rating?`<div class="starrow ro">${stars(b.rating)}</div>`:''}${dates?`<p class="small muted">${dates}</p>`:''}${b.pages?`<p class="small muted">${b.read||0} из ${b.pages} стр.</p>`:''}</div></div>
 ${b.note?`<div class="note hand-note">${esc(b.note)}</div>`:'<p class="muted small">Заметок пока нет. Добавь впечатления через «Изменить».</p>'}
 <div class="row mt"><button class="btn" data-k="edit">Изменить</button>${b.status===DONE?`<button class="icon-btn" data-k="left" ${i<=0?'disabled':''} aria-label="Сдвинуть влево">${ic('cl',16)}</button><button class="icon-btn" data-k="right" ${i>=done.length-1?'disabled':''} aria-label="Сдвинуть вправо">${ic('cr',16)}</button>`:''}</div>`,'catm');
 m.addEventListener('click',e=>{
  if(e.target===m||e.target.closest('[data-x]')){m.remove();return}
  const k=e.target.closest('[data-k]');if(!k||k.disabled)return;
  if(k.dataset.k==='edit'){m.remove();bookForm(b);return}
  const j=done[i+(k.dataset.k==='left'?-1:1)];if(!j)return;
  const a=S.books.indexOf(b),c=S.books.indexOf(j);[S.books[a],S.books[c]]=[S.books[c],S.books[a]];commit();m.remove();bookCard(id);
 });
}

/* ===== раздел «Книги» ===== */
function shelfRows(list){
 const per=Math.max(5,Math.floor((Math.min(window.innerWidth,900)-84)/41));
 const rows=[];for(let i=0;i<list.length;i+=per)rows.push(list.slice(i,i+per));
 return rows.map(r=>`<div class="shelfrow"><div class="books">${r.map(b=>{
  const h=hashStr(b.title+'h'),w=b.pages?Math.max(26,Math.min(46,Math.round(b.pages/12)+16)):26+h%18,ht=132+(hashStr(b.title+'x')%60),tilt=0;
  const col=spineColor(b);
  return`<button class="spine" data-a="bopen" data-id="${b.id}" style="--c:${col};width:${w}px;height:${ht}px" aria-label="${esc(b.title)}"><i class="band t"></i><span class="st">${esc(b.title)}</span><i class="band b"></i></button>`}).join('')}</div><div class="plank"></div></div>`).join('');
}
window.lBooks=function(){
 bookNorm();
 const B=S.books,want=B.filter(b=>b.status===WANT),now=B.filter(b=>b.status===READ_),done=B.filter(b=>b.status===DONE);
 const top=`<div class="row sp mt"><span class="muted small">Общая библиотека: полка, список и «Выбери мне книгу» работают с одними и теми же книгами.</span></div>
 <div class="row mt"><button class="btn" data-a="bpick">${ic('sparkle',16)} Выбери мне книгу</button><button class="btn sec" data-a="badd">${ic('plus',16)} Добавить книгу</button></div>`;
 const reading=now.length?`<section class="card fx mt"><h3>Читаю сейчас</h3>${now.map(b=>`<div class="bkrow">${coverHtml(b,'sm')}<div class="tt"><b>${esc(b.title)}</b><small>${esc(b.author||'')}${b.start?' · с '+fmtD(b.start):''}</small>${b.pages?`${bar(b.read||0,b.pages,'g')}<small>${b.read||0} из ${b.pages} стр.</small>`:''}<div class="row" style="margin-top:8px"><button class="btn sm sec" data-a="bpg" data-id="${b.id}">+10 стр.</button><button class="btn sm sec" data-a="bfin" data-id="${b.id}">Дочитала</button><button class="icon-btn" data-a="bedit" data-id="${b.id}" aria-label="Изменить">${ic('edit',15)}</button></div></div></div>`).join('')}</section>`:'';
 const shelf=`<section class="card fx mt shelfcard"><div class="row sp"><h3>Моя полка</h3><span class="chip">${done.length}</span></div>${done.length?`<p class="muted small">Прочитанные книги появляются здесь сами. Нажми на корешок, чтобы открыть карточку и заметки.</p>${shelfRows(done)}`:empty('book','Полка пока пустая','Когда отметишь книгу прочитанной, она встанет сюда корешком.')}</section>`;
 const wants=`<section class="card fx mt"><div class="row sp"><h3>Хочу прочитать</h3><span class="chip">${want.length}</span></div>${want.length?want.map(b=>`<div class="bkrow">${coverHtml(b,'sm')}<div class="tt"><b>${esc(b.title)}</b><small>${esc(b.author||'')}</small><div class="row" style="margin-top:8px"><button class="btn sm sec" data-a="bstart" data-id="${b.id}">Начать читать</button><button class="icon-btn" data-a="bedit" data-id="${b.id}" aria-label="Изменить">${ic('edit',15)}</button><button class="icon-btn" data-a="bdel" data-id="${b.id}" aria-label="Удалить">${ic('trash',15)}</button></div></div></div>`).join(''):'<p class="muted small">Список пуст. Добавь книги, и кнопка «Выбери мне книгу» сделает сюрприз.</p>'}</section>`;
 return top+reading+shelf+wants;
};
Object.assign(A,{
 badd:()=>bookForm(null),bedit:e=>bookForm(find(S.books,e.id)),
 bopen:e=>bookCard(e.id),
 bdel:e=>{const b=find(S.books,e.id);if(!b)return;const idx=S.books.indexOf(b);S.books.splice(idx,1);commit();toastUndo('Книга «'+b.title+'» удалена',()=>{S.books.splice(Math.min(idx,S.books.length),0,b);commit()})},
 bpg:e=>{const b=find(S.books,e.id);b.read=Math.min(b.pages||1e9,(+b.read||0)+10);if(b.pages&&b.read>=b.pages){b.status=DONE;b.end=b.end||today();toast('Книга дочитана: она встала на полку')}else if(b.read>0){b.status=READ_;b.start=b.start||today()}commit()},
 bfin:e=>{const b=find(S.books,e.id);b.status=DONE;b.end=today();if(b.pages)b.read=b.pages;commit();toast('Книга на полке'); setTimeout(()=>bookCard(b.id),200)},
 bstart:e=>{const b=find(S.books,e.id);b.status=READ_;b.start=b.start||today();commit()},
 bpick:()=>pickBook()
});

/* ===== «Выбери мне книгу» ===== */
function pickPool(){bookNorm();const p=S.bookPick,want=S.books.filter(b=>b.status===WANT);p.seen=p.seen.filter(id=>want.some(b=>b.id===id));
 let cand=want.filter(b=>!p.seen.includes(b.id));let cycle=false;
 if(!cand.length&&want.length){p.seen=[];cand=want.slice();cycle=true}
 return{want,cand,cycle}}
function pickBook(){
 const{want}=pickPool();
 if(!want.length){const m=mkModal(`<h3>Пока нечего выбирать</h3><p class="muted">В списке «Хочу прочитать» нет книг. Добавь несколько, и я выберу одну случайно.</p><div class="col mt"><button class="btn" data-k="add">Добавить книгу</button><button class="btn sec" data-k="x">Закрыть</button></div>`);
  m.addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(e.target===m||(k&&k.dataset.k==='x')){m.remove();return}if(k){m.remove();bookForm(null)}});return}
 const m=mkModal('','pickm'),sh=m.firstElementChild;let timer=0,cur=null;
 const close=()=>{clearInterval(timer);m.remove();save()};
 const spin=()=>{
  const{want,cand,cycle}=pickPool();if(!cand.length){sh.innerHTML=`<p class="muted">Больше нечего предложить.</p><button class="btn sec" data-k="x">Закрыть</button>`;return}
  cur=cand[Math.floor(Math.random()*cand.length)];
  sh.innerHTML=`<div class="pk-stage"><div class="pk-stars">${Array.from({length:14},(_,i)=>`<i style="--x:${(i*53)%100}%;--d:${(i%7)*.18}s"></i>`).join('')}</div><div class="pk-book" id="pkb"><div class="pk-front"><span id="pkt">…</span></div></div></div><p class="muted small" id="pkm" style="text-align:center;margin-top:10px">${cycle?'Новый круг: все книги снова в игре.':'Выбираю…'}</p>`;
  const titles=want.map(b=>b.title);let n=0;const t0=$('#pkt');
  clearInterval(timer);timer=setInterval(()=>{n++;if(t0)t0.textContent=titles[n%titles.length];if(n>=14){clearInterval(timer);reveal()}},95);
 };
 const reveal=()=>{
  const b=cur;S.bookPick.seen.push(b.id);S.bookPick.cur=b.id;save();
  const rest=pickPool().cand.length;
  sh.innerHTML=`<div class="pk-stage open"><div class="pk-stars on">${Array.from({length:14},(_,i)=>`<i style="--x:${(i*53)%100}%;--d:${(i%7)*.18}s"></i>`).join('')}</div><div class="pk-reveal">${coverHtml(b,'big')}</div></div>
  <h2 class="pk-title">${esc(b.title)}</h2><p class="muted" style="text-align:center">${esc(b.author||'')}${b.pages?' · '+b.pages+' стр.':''}</p>
  <div class="col mt"><button class="btn" data-k="ok">Читаю!</button><button class="btn sec" data-k="again" ${rest?'':'disabled'}>${rest?'Другую':'Это последняя в круге'}</button><button class="btn sec" data-k="x">Не сейчас</button></div>`;
 };
 sh.addEventListener('click',e=>{const k=e.target.closest('[data-k]');if(!k||k.disabled)return;
  if(k.dataset.k==='x')close();
  else if(k.dataset.k==='again')spin();
  else if(k.dataset.k==='ok'){const b=cur;b.status=READ_;b.start=b.start||today();S.bookPick.cur=null;close();commit();toast('Приятного чтения! Книга теперь в «Читаю»')}});
 m.addEventListener('click',e=>{if(e.target===m)close()});
 spin();
}
window.addEventListener('resize',()=>{clearTimeout(window.__rz);window.__rz=setTimeout(()=>{if(UI.view==='learn'&&UI.sub.learn==='books'&&!document.querySelector('.modal'))render()},250)});
