/* ===== ПРИВЫЧКИ: добавление, редактирование, гибкий график ===== */
window.isDue=function(h,d){
 if(h.days&&h.days.length)return h.days.includes(monIdx(pdd(d)));
 const e=h.every||1;if(e<2)return true;const x=diffD(d,h.start);return((x%e)+e)%e===0};
window.habSched=function(h){
 if(h.days&&h.days.length)return h.days.slice().sort().map(i=>WDS2[i]).join(', ');
 const e=h.every||1;return e>1?'каждые '+e+' дн.':'каждый день'};
function habitAnchors(){return[...new Set([...ANCH,...S.habits.map(h=>h.anchor).filter(Boolean)])]}
function habitForm(h){
 const ed=!!h;
 const st={kind:ed&&h.days&&h.days.length?'days':(ed&&(h.every||1)>1?'every':'daily'),n:ed?(h.every||1):2,days:ed&&h.days&&h.days.length?h.days.slice():[0,2,4]};
 if(st.kind==='every'&&st.n<2)st.n=2;
 const html=()=>`<form><div class="row sp"><h3>${ed?'Изменить привычку':'Новая привычка'}</h3><button type="button" class="icon-btn" data-x="1" aria-label="Закрыть">${ic('x',16)}</button></div>
 <label class="lbl">Привычка</label><input type="text" name="title" value="${esc(ed?h.title:'')}" placeholder="Например: 10 минут растяжки" autocomplete="off">
 <label class="lbl">Якорь: после чего (можно написать своё)</label><input type="text" name="anchor" value="${esc(ed?h.anchor:ANCH[0])}" list="dl_anchor" autocomplete="off"><datalist id="dl_anchor">${habitAnchors().map(a=>`<option value="${esc(a)}">`).join('')}</datalist>
 <label class="lbl">Как часто</label><select name="kind">${[['daily','Каждый день'],['every','Через несколько дней'],['days','По дням недели']].map(([v,l])=>`<option value="${v}" ${st.kind===v?'selected':''}>${l}</option>`).join('')}</select>
 <div data-r="every" ${st.kind==='every'?'':'hidden'}><div class="row" style="flex-wrap:nowrap;margin-top:8px"><span class="muted">Каждые</span><input type="number" name="n" min="2" max="365" value="${st.n}" style="width:90px"><span class="muted">дн.</span></div><label class="lbl">Считать с даты</label><input type="date" name="start" value="${ed&&h.start?h.start:today()}"></div>
 <div data-r="days" ${st.kind==='days'?'':'hidden'}><div class="wdchips">${WDS.map((w,i)=>`<button type="button" class="wd ${st.days.includes(i)?'on':''}" data-day="${i}">${w}</button>`).join('')}</div></div>
 <div class="row mt2"><button class="btn" type="submit">Сохранить</button>${ed?'<button type="button" class="btn warn" data-del="1">Удалить</button>':''}</div></form>`;
 const m=mkModal(html()),sheet=m.firstElementChild,form=()=>sheet.querySelector('form');
 sheet.addEventListener('change',()=>{const f=form();st.kind=f.kind.value;f.querySelector('[data-r=every]').hidden=st.kind!=='every';f.querySelector('[data-r=days]').hidden=st.kind!=='days'});
 sheet.addEventListener('click',e=>{
  const d=e.target.closest('[data-day]');if(d){const i=+d.dataset.day;st.days=st.days.includes(i)?st.days.filter(x=>x!==i):st.days.concat(i);d.classList.toggle('on');return}
  if(e.target.closest('[data-x]')){m.remove();return}
  if(e.target.closest('[data-del]')){m.remove();A.hdel({id:h.id});return}
 });
 m.addEventListener('click',e=>{if(e.target===m)m.remove()});
 sheet.addEventListener('submit',e=>{
  e.preventDefault();const f=form(),title=f.title.value.trim();
  if(!title){toast('Напиши название привычки');f.title.focus();return}
  if(st.kind==='days'&&!st.days.length){toast('Выбери хотя бы один день недели');return}
  const o={title,anchor:f.anchor.value.trim()||ANCH[0],every:st.kind==='every'?Math.max(2,+f.n.value||2):1,days:st.kind==='days'?st.days.slice().sort():undefined,start:st.kind==='every'?(f.start.value||today()):(ed&&h.start?h.start:today())};
  if(!o.days)delete o.days;
  m.remove();
  if(ed)Object.assign(h,o);else S.habits.push(Object.assign({id:uid()},o));
  if(ed&&!o.days)delete h.days;
  commit();toast(ed?'Привычка сохранена':'Привычка добавлена');
 });
 setTimeout(()=>{if(!ed)form().title.focus()},60);
}
Object.assign(A,{
 hadd:()=>habitForm(null),
 hedit:e=>{const h=find(S.habits,e.id);if(h)habitForm(h)},
 hdel:e=>{const h=find(S.habits,e.id);if(!h)return;const idx=S.habits.indexOf(h);S.habits.splice(idx,1);commit();toastUndo('Привычка «'+h.title+'» удалена',()=>{S.habits.splice(Math.min(idx,S.habits.length),0,h);commit()})}
});
