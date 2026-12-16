/* ===== КОЛЕСО ЖИЗНЕННОГО БАЛАНСА ===== */
const DEF_SPHERES=['Здоровье и тело','Отношения','Семья и дом','Друзья и общение','Дело и карьера','Деньги','Развитие и учёба','Отдых и радость','Смысл и духовность'];
function wheelState(){
 let w=S.wheel;
 if(!w||typeof w!=='object'){w=S.wheel={};}
 if(!Array.isArray(w.spheres)||!w.spheres.length){w.spheres=DEF_SPHERES.map(n=>({id:uid(),name:n}))}
 if(!Array.isArray(w.rounds))w.rounds=[];
 if(!w.draft){const last=w.rounds[w.rounds.length-1];w.draft={scores:Object.assign({},last?last.scores:{}),notes:{},wishes:{}}}
 return w;
}
const WCOL={a:'#c6a56f',b:'#c99aa4'};
function radarSvg(spheres,series,opts={}){
 const n=spheres.length,S0=opts.size||340,c=S0/2,R=S0/2-(opts.pad||78),lab=!opts.mini;
 const pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n,r=R*v/10;return[c+r*Math.cos(a),c+r*Math.sin(a)]};
 let g='';
 for(let k=2;k<=10;k+=2){g+=`<polygon points="${spheres.map((_,i)=>pt(i,k).join(',')).join(' ')}" fill="none" stroke="rgba(198,165,111,${k===10?.45:.2})" stroke-width="1"/>`}
 spheres.forEach((s,i)=>{const[x,y]=pt(i,10);g+=`<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="rgba(198,165,111,.2)"/>`});
 series.forEach(se=>{
  const pts=spheres.map((s,i)=>pt(i,se.scores[s.id]||0));
  g+=`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${se.color}" fill-opacity="${se.fill==null?.28:se.fill}" stroke="${se.color}" stroke-width="${se.w||2.2}" stroke-linejoin="round" ${se.dash?'stroke-dasharray="5 4"':''}/>`;
  if(lab&&!se.dash)pts.forEach(p=>{g+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="${se.color}"/>`});
 });
 if(lab)spheres.forEach((s,i)=>{
  const a=-Math.PI/2+i*2*Math.PI/n,x=c+(R+16)*Math.cos(a),y=c+(R+16)*Math.sin(a),anch=Math.cos(a)>.25?'start':Math.cos(a)<-.25?'end':'middle';
  const words=s.name.split(' ');let l1=words[0],l2=words.slice(1).join(' ');if(s.name.length<=9){l1=s.name;l2=''}
  g+=`<text x="${x}" y="${y+(Math.sin(a)>.5?8:Math.sin(a)<-.5?-4:0)}" text-anchor="${anch}" font-size="11" font-weight="700" fill="#a99dac" font-family="Manrope,sans-serif"><tspan x="${x}" dy="0">${esc(l1)}</tspan>${l2?`<tspan x="${x}" dy="12.5">${esc(l2)}</tspan>`:''}</text>`;
 });
 return`<svg viewBox="0 0 ${S0} ${S0}" class="radar" role="img" aria-label="Колесо баланса">${g}</svg>`;
}
const avgOf=(sc,sph)=>{const v=sph.map(s=>sc[s.id]||0).filter(x=>x);return v.length?v.reduce((a,b)=>a+b,0)/v.length:0};
const fmt1=x=>x.toFixed(1).replace('.',',');
function wheelAnalysis(sph,cur,prev){
 const rows=sph.map(s=>({s,v:cur[s.id]||0,p:prev?prev[s.id]||0:null})).filter(r=>r.v);
 if(!rows.length)return'';
 const low=rows.slice().sort((a,b)=>a.v-b.v).filter(r=>r.v<=6).slice(0,3);
 const hi=rows.slice().sort((a,b)=>b.v-a.v).filter(r=>r.v>=8).slice(0,3);
 const drop=prev?rows.filter(r=>r.p&&r.v-r.p<=-1).sort((a,b)=>(a.v-a.p)-(b.v-b.p)):[];
 const grow=prev?rows.filter(r=>r.p&&r.v-r.p>=1).sort((a,b)=>(b.v-b.p)-(a.v-a.p)):[];
 const gap=Math.max(...rows.map(r=>r.v))-Math.min(...rows.map(r=>r.v));
 let h='';
 if(low.length)h+=`<div class="an warn"><b>Требуют внимания</b>${low.map(r=>`<div>${esc(r.s.name)}: <b>${r.v}</b>${r.p!=null&&r.p!==r.v?` (было ${r.p})`:''}</div>`).join('')}</div>`;
 if(drop.length)h+=`<div class="an warn"><b>Просели с прошлого раза</b>${drop.map(r=>`<div>${esc(r.s.name)}: ${r.p} → ${r.v}</div>`).join('')}</div>`;
 if(hi.length)h+=`<div class="an ok"><b>Опоры</b>${hi.map(r=>`<div>${esc(r.s.name)}: <b>${r.v}</b></div>`).join('')}</div>`;
 if(grow.length)h+=`<div class="an ok"><b>Выросли</b>${grow.map(r=>`<div>${esc(r.s.name)}: ${r.p} → ${r.v}</div>`).join('')}</div>`;
 h+=`<p class="muted small">${gap>=5?'Колесо сильно перекошено: разница между сферами '+gap+'. Начни с одной самой низкой, не со всех сразу.':gap>=3?'Есть заметный перекос. Выбери одну сферу и один маленький шаг на неделю.':'Колесо довольно ровное. Можно усиливать то, что даёт больше всего энергии.'}</p>`;
 return h;
}
window.wheelView=function(){
 const w=wheelState(),sph=w.spheres,d=w.draft,V=UI.wheel=UI.wheel||{mode:'new'},mode=V.mode;
 const tabs=[['new','Новое колесо'],['hist','История'],['cmp','Сравнение']];
 const nav=`<div class="tabs sub">${tabs.map(([k,l])=>`<button class="tab ${mode===k?'on':''}" data-a="wmode" data-k="${k}">${l}</button>`).join('')}</div>`;
 if(mode==='hist')return nav+wheelHist();
 if(mode==='cmp')return nav+wheelCmp();
 const last=w.rounds[w.rounds.length-1];
 const rows=sph.map(s=>{const v=d.scores[s.id]||0;return`<div class="wrow" data-s="${s.id}"><div class="row sp"><b>${esc(s.name)}</b><span class="wval" data-v="${s.id}">${v||'—'}</span></div>
  <input type="range" min="1" max="10" step="1" value="${v||5}" class="wr ${v?'':'unset'}" data-c="wscore" data-id="${s.id}" aria-label="${esc(s.name)}">
  <div class="wscale"><span>1</span><span>5</span><span>10</span></div>
  <textarea rows="1" data-c="wnote" data-id="${s.id}" placeholder="Заметка: почему такая оценка">${esc(d.notes[s.id]||'')}</textarea>
  <textarea rows="1" data-c="wwish" data-id="${s.id}" placeholder="Что хочу изменить">${esc(d.wishes[s.id]||'')}</textarea></div>`}).join('');
 const prev=last?last.scores:null;
 return nav+`<div class="grid"><section class="card fx wheelc"><div class="row sp"><h3>Колесо сейчас</h3><span class="chip" id="wavg">среднее ${fmt1(avgOf(d.scores,sph))}</span></div>
 <div id="wchart">${radarSvg(sph,[...(prev?[{scores:prev,color:WCOL.b,fill:.0,dash:true,w:1.6}]:[]),{scores:d.scores,color:WCOL.a}])}</div>
 ${prev?`<p class="muted small">Пунктиром показан прошлый замер от ${fmtD(last.date)}.</p>`:'<p class="muted small">Двигай ползунки: колесо строится само.</p>'}
 <div id="wan" class="mt">${wheelAnalysis(sph,d.scores,prev)}</div></section>
 <section class="card fx"><div class="row sp"><h3>Оценки по сферам</h3><button class="btn sec sm" data-a="wsph">${ic('edit',14)} Сферы</button></div><p class="muted small">От 1 (совсем плохо) до 10 (отлично). Всё сохраняется само, пока ты думаешь.</p>${rows}
 <div class="row mt"><button class="btn" data-a="wsave">${ic('check',16)} Сохранить в историю</button><button class="btn sec" data-a="wreset">Начать заново</button></div></section></div>`;
};
function wheelHist(){
 const w=wheelState(),r=w.rounds.slice().reverse();
 if(!r.length)return`<section class="card mt">${empty('sparkle','Истории пока нет','Заполни колесо и сохрани его: здесь появятся все замеры по датам.','К колесу','wnew')}</section>`;
 return`<div class="grid">${r.map(x=>{const prev=w.rounds[w.rounds.indexOf(x)-1];const a=avgOf(x.scores,x.sph),pa=prev?avgOf(prev.scores,prev.sph):null,df=pa==null?'':a-pa;
  return`<section class="card fx"><div class="row sp"><h3>${fmtD(x.date)}</h3><span class="chip">${fmt1(a)}${df!==''?' '+(df>0?'↑':df<0?'↓':'=')+fmt1(Math.abs(df)):''}</span></div>
  <div style="max-width:220px;margin:0 auto">${radarSvg(x.sph,[{scores:x.scores,color:WCOL.a}],{mini:true,size:220,pad:12})}</div>
  ${x.sph.filter(s=>x.wishes&&x.wishes[s.id]).slice(0,3).map(s=>`<div class="note small"><b>${esc(s.name)}:</b> ${esc(x.wishes[s.id])}</div>`).join('')}
  <div class="row mt"><button class="btn sec sm" data-a="wcmpwith" data-id="${x.id}">Сравнить</button><button class="btn sec sm" data-a="wopen" data-id="${x.id}">Подробно</button><button class="icon-btn" data-a="wdel" data-id="${x.id}" aria-label="Удалить">${ic('trash',15)}</button></div></section>`}).join('')}</div>`;
}
function wheelCmp(){
 const w=wheelState(),R=w.rounds;
 if(R.length<2)return`<section class="card mt">${empty('sparkle','Нужно два замера','Сохрани колесо хотя бы дважды, чтобы увидеть изменения.','К колесу','wnew')}</section>`;
 const V=UI.wheel;let ia=R.findIndex(x=>x.id===V.a),ib=R.findIndex(x=>x.id===V.b);
 if(ib<0)ib=R.length-1;if(ia<0)ia=Math.max(0,ib-1);if(ia===ib)ia=ib>0?ib-1:1;
 const A1=R[ia],B1=R[ib],sph=B1.sph;
 const opts=sel=>R.map((x,i)=>`<option value="${x.id}" ${i===sel?'selected':''}>${fmtD(x.date)}</option>`).join('');
 const rows=sph.map(s=>{const a=A1.scores[s.id]||0,b=B1.scores[s.id]||0,d=b-a;return`<div class="cmpr"><span>${esc(s.name)}</span><span class="muted">${a||'—'} → <b style="color:var(--plum)">${b||'—'}</b></span><span class="dlt ${d>0?'up':d<0?'dn':''}">${a&&b?(d>0?'+'+d:d<0?'−'+Math.abs(d):'0'):''}</span></div>`}).join('');
 return`<div class="grid"><section class="card fx"><div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><label class="lbl">Было</label><select data-c="wcmpa">${opts(ia)}</select></div><div style="flex:1;min-width:0"><label class="lbl">Стало</label><select data-c="wcmpb">${opts(ib)}</select></div></div>
 ${radarSvg(sph,[{scores:A1.scores,color:WCOL.b,fill:.12,dash:true,w:1.8},{scores:B1.scores,color:WCOL.a}])}
 <div class="legend"><span class="lg"><i style="background:${WCOL.b}"></i>Было · ${fmtD(A1.date)}</span><span class="lg"><i style="background:${WCOL.a}"></i>Стало · ${fmtD(B1.date)}</span></div></section>
 <section class="card fx"><h3>Что изменилось</h3><p class="muted small">Среднее: ${fmt1(avgOf(A1.scores,sph))} → <b>${fmt1(avgOf(B1.scores,sph))}</b></p>${rows}<div class="mt">${wheelAnalysis(sph,B1.scores,A1.scores)}</div></section></div>`;
}
/* живое обновление без полной перерисовки */
function wheelLive(){
 const w=wheelState(),last=w.rounds[w.rounds.length-1],prev=last?last.scores:null;
 const c=$('#wchart');if(!c)return;
 c.innerHTML=radarSvg(w.spheres,[...(prev?[{scores:prev,color:WCOL.b,fill:0,dash:true,w:1.6}]:[]),{scores:w.draft.scores,color:WCOL.a}]);
 const a=$('#wavg');if(a)a.textContent='среднее '+fmt1(avgOf(w.draft.scores,w.spheres));
 const an=$('#wan');if(an)an.innerHTML=wheelAnalysis(w.spheres,w.draft.scores,prev);
}
document.addEventListener('input',e=>{const el=e.target,c=el.dataset&&el.dataset.c;if(!c||c[0]!=='w')return;
 const w=wheelState();
 if(c==='wscore'){w.draft.scores[el.dataset.id]=+el.value;el.classList.remove('unset');const v=document.querySelector(`[data-v="${el.dataset.id}"]`);if(v)v.textContent=el.value;wheelLive();save()}
 else if(c==='wnote'){w.draft.notes[el.dataset.id]=el.value;save()}
 else if(c==='wwish'){w.draft.wishes[el.dataset.id]=el.value;save()}
});
document.addEventListener('change',e=>{const el=e.target,c=el.dataset&&el.dataset.c;if(c==='wcmpa'){UI.wheel.a=el.value;render()}if(c==='wcmpb'){UI.wheel.b=el.value;render()}});
Object.assign(A,{
 wmode:e=>{UI.wheel=UI.wheel||{};UI.wheel.mode=e.k;render()},
 wnew:()=>{UI.wheel=UI.wheel||{};UI.wheel.mode='new';render()},
 wcmpwith:e=>{const R=wheelState().rounds;UI.wheel={mode:'cmp',b:e.id,a:(R[R.findIndex(x=>x.id===e.id)-1]||R[0]).id};render();scrollTo(0,0)},
 wopen:e=>{const x=find(wheelState().rounds,e.id);if(!x)return;
  const m=mkModal(`<div class="row sp"><h3>${fmtD(x.date)}</h3><button class="icon-btn" data-x="1">${ic('x',16)}</button></div>${radarSvg(x.sph,[{scores:x.scores,color:WCOL.a}])}${x.sph.map(s=>`<div class="kv"><span>${esc(s.name)}</span><b>${x.scores[s.id]||'—'}</b></div>${x.notes&&x.notes[s.id]?`<p class="small muted">Заметка: ${esc(x.notes[s.id])}</p>`:''}${x.wishes&&x.wishes[s.id]?`<p class="small" style="color:var(--acc)">Хочу изменить: ${esc(x.wishes[s.id])}</p>`:''}`).join('')}`,'catm');
  m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-x]'))m.remove()})},
 wdel:e=>{const w=wheelState(),x=find(w.rounds,e.id);if(!x)return;const idx=w.rounds.indexOf(x);w.rounds.splice(idx,1);commit();toastUndo('Замер удалён',()=>{w.rounds.splice(Math.min(idx,w.rounds.length),0,x);commit()})},
 wsave:()=>{const w=wheelState(),d=w.draft,sph=w.spheres;
  if(sph.some(s=>!d.scores[s.id])){toast('Поставь оценку каждой сфере');return}
  const t=today(),ex=w.rounds.find(x=>x.date===t);
  const rec={id:ex?ex.id:uid(),date:t,sph:sph.map(s=>({id:s.id,name:s.name})),scores:Object.assign({},d.scores),notes:Object.assign({},d.notes),wishes:Object.assign({},d.wishes)};
  if(ex){Object.assign(ex,rec);toast('Замер за сегодня обновлён')}else{w.rounds.push(rec);w.rounds.sort((a,b)=>a.date.localeCompare(b.date));toast('Колесо сохранено в историю')}
  w.draft={scores:Object.assign({},rec.scores),notes:{},wishes:{}};UI.wheel={mode:'hist'};commit()},
 wreset:()=>{if(!confirm('Очистить текущие оценки и заметки? Сохранённая история останется.'))return;const w=wheelState();w.draft={scores:{},notes:{},wishes:{}};commit()},
 wsph:()=>wheelSpheres()
});
function wheelSpheres(){
 const m=mkModal('','catm'),sh=m.firstElementChild;
 const draw=()=>{const w=wheelState();sh.innerHTML=`<div class="row sp"><h3>Сферы жизни</h3><button class="icon-btn" data-x="1">${ic('x',16)}</button></div><p class="muted small">Переименуй, удали лишнее или добавь свою сферу. Старые замеры сохранят прежние названия.</p><div class="col mt">${w.spheres.map(s=>`<div class="catrow"><div class="row" style="flex-wrap:nowrap"><input type="text" value="${esc(s.name)}" data-sn="${s.id}" maxlength="30"><button class="icon-btn" data-sd="${s.id}" aria-label="Удалить">${ic('trash',15)}</button></div></div>`).join('')}</div><div class="row mt"><input type="text" id="newsph" placeholder="Новая сфера" style="flex:1;min-width:0" maxlength="30"><button class="btn" data-sa="1">${ic('plus',15)}</button></div><div class="row mt"><button class="btn sec sm" data-srs="1">Вернуть стандартный набор</button></div>`};
 draw();
 const close=()=>{m.remove();commit()};
 sh.addEventListener('click',e=>{const w=wheelState();
  const sd=e.target.closest('[data-sd]');if(sd){if(w.spheres.length<=3){toast('Нужно хотя бы три сферы');return}const s=find(w.spheres,sd.dataset.sd);if(!confirm('Убрать сферу «'+s.name+'» из нового колеса? Старые замеры не изменятся.'))return;w.spheres=w.spheres.filter(x=>x!==s);draw();return}
  if(e.target.closest('[data-sa]')){const v=$('#newsph').value.trim();if(!v)return;if(w.spheres.length>=14){toast('Больше 14 сфер не поместится');return}w.spheres.push({id:uid(),name:v});draw();return}
  if(e.target.closest('[data-srs]')){if(confirm('Заменить список сфер стандартным? Старые замеры не изменятся.')){w.spheres=DEF_SPHERES.map(n=>({id:uid(),name:n}));w.draft={scores:{},notes:{},wishes:{}};draw()}return}
  if(e.target.closest('[data-x]'))close()});
 m.addEventListener('click',e=>{if(e.target===m)close()});
 sh.addEventListener('change',e=>{const id=e.target.dataset.sn;if(id){const s=find(wheelState().spheres,id);s.name=e.target.value.trim()||s.name;save()}});
}
document.addEventListener('pointerup',e=>{const el=e.target.closest&&e.target.closest('.wr.unset');if(el)setTimeout(()=>el.dispatchEvent(new Event('input',{bubbles:true})),0)});
