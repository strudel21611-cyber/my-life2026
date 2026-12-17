/* ===== ТАРО: соответствия, нумерология, Древо Жизни, новый экран карты =====
   Система соответствий — Золотая Заря (Golden Dawn), на которой построена колода Райдера — Уэйта.
   В других традициях (Телема, Марсельское Таро) часть соответствий отличается. */
const SEPH_X=[
 {pl:'Перводвигатель (первый импульс)',pil:'средний',no:'Единство, источник, чистая возможность. Туз: семя, дар, начало.',num:1},
 {pl:'Зодиак (небесная сфера)',pil:'правый (Милость)',no:'Динамика, мужское начало, вспышка идеи. Двойка: выбор, пара, баланс двух сил.',num:2},
 {pl:'Сатурн',pil:'левый (Строгость)',no:'Форма, ограничение, понимание. Тройка: первое проявление, рост, коллективное творчество.',num:3},
 {pl:'Юпитер',pil:'правый (Милость)',no:'Щедрость, устойчивость, расширение. Четвёрка: стабильность, основа, пауза.',num:4},
 {pl:'Марс',pil:'левый (Строгость)',no:'Сила, суд, разрушение лишнего. Пятёрка: конфликт, вызов, потеря равновесия.',num:5},
 {pl:'Солнце',pil:'средний',no:'Гармония, сердце, примирение сил. Шестёрка: баланс, обмен, помощь.',num:6},
 {pl:'Венера',pil:'правый (Милость)',no:'Желание, чувства, победа и упорство. Семёрка: проверка, оценка, сомнение.',num:7},
 {pl:'Меркурий',pil:'левый (Строгость)',no:'Ум, слово, анализ, мастерство. Восьмёрка: движение, работа, развитие навыка.',num:8},
 {pl:'Луна',pil:'средний',no:'Основание, подсознание, образы, фильтр между мирами. Девятка: почти завершение, накопленный опыт.',num:9},
 {pl:'Земля (четыре стихии)',pil:'средний',no:'Воплощение, материальный мир. Десятка: завершение цикла, итог, избыток.',num:10}
];
/* Пути: [номер пути, буква, имя буквы, карта, соответствие, сефира А, сефира Б] (индексы SEPH) */
const PATHS=[
 [11,'א','Алеф',0,'Воздух',0,1],[12,'ב','Бет',1,'Меркурий',0,2],[13,'ג','Гимель',2,'Луна',0,5],[14,'ד','Далет',3,'Венера',1,2],
 [15,'ה','Хэ',4,'Овен',1,5],[16,'ו','Вав',5,'Телец',1,3],[17,'ז','Заин',6,'Близнецы',2,5],[18,'ח','Хет',7,'Рак',2,4],
 [19,'ט','Тет',8,'Лев',3,4],[20,'י','Йод',9,'Дева',3,5],[21,'כ','Каф',10,'Юпитер',3,6],[22,'ל','Ламед',11,'Весы',4,5],
 [23,'מ','Мем',12,'Вода',4,7],[24,'נ','Нун',13,'Скорпион',5,6],[25,'ס','Самех',14,'Стрелец',5,8],[26,'ע','Айин',15,'Козерог',5,7],
 [27,'פ','Пэ',16,'Марс',6,7],[28,'צ','Цади',17,'Водолей',6,8],[29,'ק','Куф',18,'Рыбы',6,9],[30,'ר','Реш',19,'Солнце',7,8],
 [31,'ש','Шин',20,'Огонь',7,9],[32,'ת','Тав',21,'Сатурн',8,9]
];
/* Декады младших арканов (2–10): планета в знаке */
const DECAN={W:['Марс в Овне','Солнце в Овне','Венера в Овне','Сатурн во Льве','Юпитер во Льве','Марс во Льве','Меркурий в Стрельце','Луна в Стрельце','Сатурн в Стрельце'],
 C:['Венера в Раке','Меркурий в Раке','Луна в Раке','Марс в Скорпионе','Солнце в Скорпионе','Венера в Скорпионе','Сатурн в Рыбах','Юпитер в Рыбах','Марс в Рыбах'],
 S:['Луна в Весах','Сатурн в Весах','Юпитер в Весах','Венера в Водолее','Меркурий в Водолее','Луна в Водолее','Юпитер в Близнецах','Марс в Близнецах','Солнце в Близнецах'],
 P:['Юпитер в Козероге','Марс в Козероге','Солнце в Козероге','Меркурий в Тельце','Луна в Тельце','Сатурн в Тельце','Солнце в Деве','Венера в Деве','Меркурий в Деве']};
const WORLD={W:'Ацилут (мир эманации): воля, дух',C:'Брия (мир творения): чувства',S:'Йецира (мир формирования): мысль',P:'Асия (мир действия): материя'};
const COURT=['Паж: «земля» масти, ученик, весть, начало','Рыцарь: «воздух» масти, движение, миссия, действие','Королева: «вода» масти, принятие, глубина, внутреннее владение','Король: «огонь» масти, власть, зрелость, внешнее владение'];
const NUMTXT=['Единица: семя, возможность','Двойка: выбор, пара, баланс','Тройка: рост, первое проявление','Четвёрка: опора, устойчивость','Пятёрка: вызов, кризис','Шестёрка: гармония, обмен','Семёрка: проверка, анализ','Восьмёрка: движение, мастерство','Девятка: накопление, почти завершение','Десятка: итог, завершение цикла'];
const SKEY=['W','C','S','P'];
function digitRoot(n){while(n>9)n=String(n).split('').reduce((a,b)=>a+ +b,0);return n}
/* Соответствия для любой карты: список [название, значение] */
function corrOf(c){const r=[];
 if(c.major){const p=PATHS.find(x=>x[3]===c.id);
  r.push(['Стихия / планета / знак',p[4]],['Буква еврейского алфавита',p[1]+' '+p[2]],['Путь на Древе Жизни','№'+p[0]+', от «'+SEPH[p[5]][0]+'» к «'+SEPH[p[6]][0]+'»']);
  r.push(['Число',ROMAN[c.id]+(c.id>9?' (сумма цифр: '+digitRoot(c.id)+')':'')])}
 else{const si=Math.floor((c.id-22)/14),i=(c.id-22)%14,k=SKEY[si];
  r.push(['Мир Каббалы',WORLD[k]]);
  if(i<10){const s=SEPH[i],x=SEPH_X[i];r.push(['Сефира','№'+(i+1)+' «'+s[0]+'» («'+s[1]+'»), планета: '+x.pl],['Колонна Древа',x.pil],['Число',NUMTXT[i]]);if(i>0)r.push(['Декада',DECAN[k][i-1]])}
  else r.push(['Придворная карта',COURT[i-10]])}
 return r}
/* ---------- Экран карты (замена tStudy) ---------- */
function deepOf(c){if(c.major){const d=TD[c.id];if(!d)return null;return{img:d[0],up:d[1],rev:d[2],psy:d[3],plus:d[4],minus:d[5],love:d[6],work:d[7],money:d[8],spirit:d[9],adv:d[10],warn:d[11],ex:d[12],combo:d[13]}}
 const si=Math.floor((c.id-22)/14),i=(c.id-22)%14,d=TM[SKEY[si]][i];if(!d)return null;
 const s=SUITS[si],th=THEME[i];
 return{img:d[0],up:d[1],rev:d[2],love:d[3],work:d[4],money:d[5],adv:d[6],
  psy:'Масть «'+s.nn+'» — стихия «'+s.el+'»: '+s.elm+'. '+(i<10?NUMTXT[i]+'.':'Придворная карта: '+COURT[i-10]+'.')+' Общая тема карты: '+th+'.',
  spirit:s.spirit.charAt(0).toUpperCase()+s.spirit.slice(1)+': в этой карте — через тему «'+th+'».'}}
const dsec=(t,x)=>x?`<div class="sec-t">${t}</div><p class="dtx">${esc(x)}</p>`:'';
window.tStudy=function(){const f=T.flt,fl=[['all','Все'],['maj','Старшие'],['Жезлы','Жезлы'],['Кубки','Кубки'],['Мечи','Мечи'],['Пентакли','Пентакли']];
 const list=CARDS.filter(c=>f==='all'||(f==='maj'?c.major:c.suit===f));const c=CARDS[T.sel],d=deepOf(c);
 const R=T.rev;
 const pos=d?`<div class="sec-t">${R?'Перевёрнутое положение':'Прямое положение'}</div><p class="dtx"><b>${esc(R?d.rev:d.up)}</b></p><div class="sec-t">${R?'Прямое положение':'Перевёрнутое положение'}</div><p class="dtx muted">${esc(R?d.up:d.rev)}</p>`:`<div class="sec-t">${R?'Перевёрнутое положение':'Прямое положение'}</div><p><b>${esc(R?c.rev:c.up)}</b></p>`;
 const sw=d&&d.plus?`<div class="row" style="gap:10px;align-items:stretch"><div class="note" style="flex:1"><b>Сильные стороны</b><br>${esc(d.plus)}</div><div class="note" style="flex:1"><b>Слабые стороны</b><br>${esc(d.minus)}</div></div>`:'';
 const combo=d&&d.combo?`<div class="sec-t">Сочетания с другими картами</div>${d.combo.map(x=>`<div class="kv"><span>${esc(x)}</span></div>`).join('')}`:'';
 return`<section class="panel fx"><div class="tdet"><div class="tvis">${cardSVG(c,{rev:R})}<div class="row mt" style="justify-content:center"><button class="icon-btn" data-a="trprev">${ic('cl',16)}</button><button class="btn sec sm" data-a="trflip">${R?'Прямая':'Перевернуть'}</button><button class="icon-btn" data-a="trnext">${ic('cr',16)}</button></div></div>
 <div><h2 style="font-size:32px">${esc(c.name)}</h2><div class="mt"><span class="badge">${c.arc}</span><span class="badge c">масть: ${c.suit}</span><span class="badge p">номер: ${esc(c.num)}</span><span class="badge s">${c.major?'стихия/планета':'стихия'}: ${c.el}</span></div>
 ${d?dsec('Что изображено',d.img):''}
 <div class="sec-t">Ключевые символы</div><div>${c.sym.map(y=>`<span class="badge" style="display:inline-flex;align-items:center;gap:5px">${gly(y[0],16)}${esc(y[1])}</span>`).join('')}</div>
 ${pos}${d?dsec('Психология карты',d.psy):''}${sw}
 ${dsec('Любовь и отношения',d?d.love:c.love)}${dsec('Работа и призвание',d?d.work:c.work)}${dsec('Деньги',d?d.money:c.money)}${dsec('Самореализация и духовный рост',d?d.spirit:c.spirit)}
 ${d?dsec('Совет карты',d.adv)+dsec('Предостережение',d.warn)+dsec('Пример из жизни',d.ex):''}${combo}
 <div class="sec-t">Соответствия</div>${corrOf(c).map(x=>`<div class="kv"><span>${esc(x[0])}</span><span style="text-align:right">${esc(x[1])}</span></div>`).join('')}
 ${c.major?`<button class="btn sec sm mt" data-a="trtree" data-i="${PATHS.findIndex(p=>p[3]===c.id)}">Показать на Древе Жизни</button>`:''}
 <div class="row mt"><button class="btn ${S.tarot.learned[c.id]?'sec':''}" data-a="trlearn" data-id="${c.id}">${ic('check',16)} ${S.tarot.learned[c.id]?'Изучена':'Отметить изученной'}</button></div></div></div></section>
 <div class="tabs">${fl.map(([k,l])=>`<button class="tab ${f===k?'on':''}" data-a="trflt" data-k="${k}">${l}</button>`).join('')}</div><div class="tgrid">${list.map(x=>`<div class="tile ${x.id===T.sel?'on':''}" data-a="trpick" data-id="${x.id}">${S.tarot.learned[x.id]?'<i class="dot"></i>':''}<span class="n">${esc(x.num)}</span>${esc(x.name)}</div>`).join('')}</div>`};
/* ---------- Вкладка «Древо Жизни» ---------- */
const TREE_UI=()=>UI.tree=UI.tree||{k:'s',i:5};
const NX=[100,160,40,160,40,100,160,40,100,100],NY=[24,70,70,140,140,100,205,205,255,300];
function tTree(){const u=TREE_UI();let det='';
 const nodePt=i=>[NX[i],NY[i]];
 const lines=PATHS.map((p,k)=>{const a=nodePt(p[5]),b=nodePt(p[6]),on=u.k==='p'&&u.i===k;return`<g data-a="trpa" data-i="${k}" style="cursor:pointer"><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${on?'#e3a3b0':'#c6a56f'}" stroke-width="${on?3:1.4}" opacity="${on?1:.7}"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="transparent" stroke-width="16"/><text x="${(a[0]+b[0])/2}" y="${(a[1]+b[1])/2+4}" text-anchor="middle" font-size="10" fill="${on?'#fff':'#f0e7eb'}" style="paint-order:stroke;stroke:#1b1621;stroke-width:3px">${p[1]}</text></g>`}).join('');
 const nodes=SEPH.map((s,i)=>{const on=u.k==='s'&&u.i===i;return`<g data-a="trsa" data-i="${i}" style="cursor:pointer"><circle cx="${NX[i]}" cy="${NY[i]}" r="17" fill="${on?'#c99aa4':'#2c2335'}" stroke="#c6a56f" stroke-width="2"/><text x="${NX[i]}" y="${NY[i]+4}" text-anchor="middle" font-size="12" font-weight="700" fill="${on?'#1b1621':'#f0e7eb'}">${i+1}</text></g>`}).join('');
 if(u.k==='s'){const s=SEPH[u.i],x=SEPH_X[u.i],cards=u.i<10?[0,1,2,3].map(si=>22+si*14+u.i):[];
  det=`<h3>${u.i+1}. ${s[0]} — ${s[1]}</h3><p class="dtx">${esc(s[2])}</p><div class="kv"><span>Планета / сфера</span><span style="text-align:right">${esc(x.pl)}</span></div><div class="kv"><span>Колонна</span><span>${esc(x.pil)}</span></div><p class="dtx">${esc(x.no)}</p><div class="sec-t">Карты этого числа</div><div class="row" style="gap:8px;flex-wrap:wrap">${cards.map(id=>`<button class="nb" data-a="trpick" data-id="${id}" style="all:unset;cursor:pointer;text-align:center;width:23%"><img src="img/tarot/${id}.jpg" alt="${esc(CARDS[id].name)}" style="width:100%;border-radius:6px"><small>${esc(CARDS[id].name)}</small></button>`).join('')}</div>`}
 else{const p=PATHS[u.i],c=CARDS[p[3]];
  det=`<div class="row" style="gap:14px;align-items:flex-start"><img src="img/tarot/${c.id}.jpg" alt="${esc(c.name)}" style="width:96px;border-radius:8px;flex:none"><div><h3>Путь ${p[0]}: ${p[1]} ${p[2]}</h3><p class="dtx"><b>${esc(c.name)}</b> (${esc(c.num)})</p><div class="kv"><span>Соответствие</span><span>${esc(p[4])}</span></div><div class="kv"><span>Связывает</span><span style="text-align:right">${esc(SEPH[p[5]][0])} и ${esc(SEPH[p[6]][0])}</span></div><button class="btn sm mt" data-a="trpick" data-id="${c.id}">Изучить карту</button></div></div>`}
 return`<section class="card fx"><h3>Древо Жизни</h3><p class="muted small">Десять сфер (сефирот) и 22 пути между ними. Кружки — числа от Туза до Десятки, буквы на линиях — старшие арканы. Нажимай на сферу или на линию.</p>
 <svg viewBox="0 0 200 326" style="width:100%;max-width:340px;display:block;margin:6px auto" role="img" aria-label="Древо Жизни">${lines}${nodes}</svg></section>
 <section class="card fx mt">${det}</section>
 <section class="card fx mt"><h3>Как читать Древо</h3><p class="dtx">Древо Жизни — схема каббалы: путь от тонкого к плотному, сверху вниз, от Кетера («Короны») к Малкут («Царству»). Три колонны: слева строгость (форма), справа милость (энергия), в середине равновесие. Младшие арканы привязаны к сферам по числу (Туз — Кетер, Двойка — Хохма и так далее), масти — к четырём мирам, а старшие арканы — к 22 путям с еврейскими буквами. Для Таро Райдера — Уэйта используется система Золотой Зари. В других колодах и школах соответствия могут отличаться.</p></section>`}
const _vTarot0=window.vTarot;
window.vTarot=function(){const tabs=[['prog','Прогресс'],['study','Изучение'],['tree','Древо Жизни'],['sym','Символика'],['learn','Обучение'],['dict','Словарь'],['cards','Карточки'],['spread','Расклады'],['combo','Сочетания'],['intu','Интуиция'],['test','Тесты'],['mat','Мой материал']];
 if(UI.tarot==='tree')return tabsHtml(tabs,UI.tarot,'ttab')+tTree();
 const h=_vTarot0();return h.replace(/<div class="tabs[\s\S]*?<\/div>/,tabsHtml(tabs,UI.tarot,'ttab'))};
VIEWS.tarot&&(VIEWS.tarot=window.vTarot);
Object.assign(A,{trsa:e=>{UI.tree={k:'s',i:+e.i};render()},trpa:e=>{UI.tree={k:'p',i:+e.i};render()},trtree:e=>{UI.tree={k:'p',i:+e.i};UI.tarot='tree';render();window.scrollTo(0,0)}});
