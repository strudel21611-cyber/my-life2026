/* ===== ХРАНИЛИЩЕ: IndexedDB, автосохранение, автокопии, миграция ===== */
const IDB_NAME='kabinet-db',IDB_VER=1,SCHEMA=2;
const Store={db:null,last:{},timer:0,busy:false,again:false,failed:false,mode:'idb',
 open(){return new Promise((res,rej)=>{
  if(!window.indexedDB)return rej(new Error('no idb'));
  const r=indexedDB.open(IDB_NAME,IDB_VER);
  r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('data'))d.createObjectStore('data');if(!d.objectStoreNames.contains('snaps'))d.createObjectStore('snaps',{keyPath:'at'})};
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('blocked'))})},
 tx(store,mode,fn){return new Promise((res,rej)=>{const t=this.db.transaction(store,mode);const out=fn(t.objectStore(store));t.oncomplete=()=>res(out&&out.result!==undefined?out.result:out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
 async init(){
  try{this.db=await this.open();this.mode='idb'}catch(e){this.mode='ls';console.warn('IndexedDB недоступна, запасной режим localStorage',e)}
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
 },
 async readAll(){
  if(this.mode==='ls'){try{const r=localStorage.getItem(KEY+'-v2');return r?JSON.parse(r):null}catch(e){return null}}
  const keys=await this.tx('data','readonly',s=>s.getAllKeys());
  if(!keys.length)return null;
  const vals=await this.tx('data','readonly',s=>s.getAll());
  const o={};keys.forEach((k,i)=>o[k]=vals[i]);
  return o;
 },
 /* пишем только изменившиеся разделы данных */
 async writeNow(){
  if(this.busy){this.again=true;return}
  this.busy=true;
  try{
   if(this.mode==='ls'){localStorage.setItem(KEY+'-v2',JSON.stringify(S))}
   else{
    const changed=[];
    for(const k of Object.keys(S)){const j=JSON.stringify(S[k]);if(this.last[k]!==j)changed.push([k,j])}
    if(changed.length){
     await this.tx('data','readwrite',s=>{changed.forEach(([k,j])=>s.put(JSON.parse(j),k))});
     changed.forEach(([k,j])=>this.last[k]=j);
    }
   }
   this.failed=false;
  }catch(e){
   console.error(e);
   if(!this.failed){this.failed=true;toast('Не удалось сохранить данные. Сделай копию в файл на вкладке «Данные».')}
  }
  this.busy=false;
  if(this.again){this.again=false;this.writeNow()}
 },
 schedule(){clearTimeout(this.timer);this.timer=setTimeout(()=>this.writeNow(),120)},
 flush(){clearTimeout(this.timer);return this.writeNow()},
 async snapshot(label,data){
  if(this.mode!=='idb')return;
  try{
   const at=new Date().toISOString();
   await this.tx('snaps','readwrite',s=>{s.put({at,label,size:JSON.stringify(data).length,data:JSON.parse(JSON.stringify(data))})});
   const all=await this.tx('snaps','readonly',s=>s.getAllKeys());
   const extra=all.slice().sort().slice(0,Math.max(0,all.length-12));
   if(extra.length)await this.tx('snaps','readwrite',s=>{extra.forEach(k=>s.delete(k))});
  }catch(e){console.warn('snapshot',e)}
 },
 async snaps(){if(this.mode!=='idb')return[];try{const l=await this.tx('snaps','readonly',s=>s.getAll());return l.sort((a,b)=>b.at.localeCompare(a.at))}catch(e){return[]}},
 /* полная замена состояния (импорт, восстановление) */
 async replaceAll(next){
  if(this.mode==='idb'){await this.tx('data','readwrite',s=>{s.clear()});this.last={}}
  S=normalize(next);await this.flush();
 }
};

function save(){Store.schedule()}
function save0(s){}
window.addEventListener('pagehide',()=>{Store.flush()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')Store.flush()});

/* ===== МИГРАЦИЯ ===== */
function migrate(o){
 const r=normalize(o);
 const v=o.v||1;
 if(v<2){/* v1 → v2: добавлены nav, lists; старые данные не трогаем */}
 r.v=SCHEMA;
 if(!r.nav||typeof r.nav!=='object')r.nav={};
 r.nav=Object.assign({order:[],hidden:{},names:{},tabs:{},custom:[]},r.nav);
 if(!Array.isArray(r.lists))r.lists=[];
 if(!Array.isArray(r.cats))r.cats=[];
 r.tasks.forEach(t=>{if(t.rep&&!t.ex){t.ex=t.ex||{};t.ov=t.ov||{};t.doneOn=t.doneOn||{};t.paidOn=t.paidOn||{}}});
 return r;
}

async function loadState(){
 let o=await Store.readAll();
 let how='idb';
 if(!o){
  let legacy=null;
  try{const raw=localStorage.getItem(KEY);if(raw){const p=JSON.parse(raw);if(p&&p.v)legacy=p}}catch(e){}
  if(legacy){
   await Store.snapshot('Перед переносом из старой версии',legacy);
   o=legacy;how='migrated';
  }
 }
 if(o){
  const before=o.v||1;
  S=migrate(o);
  if(before<SCHEMA||how==='migrated'){await Store.snapshot('До обновления структуры данных (v'+before+')',o)}
 }else{
  S=seed();S=migrate(S);how='seed';
 }
 await Store.flush();
 /* ежедневная автокопия */
 try{
  const sn=await Store.snaps();const t=today();
  if(!sn.some(x=>x.at.slice(0,10)===t&&x.label==='Автокопия'))await Store.snapshot('Автокопия',S);
 }catch(e){}
 return how;
}

/* ===== ЭКСПОРТ / ИМПОРТ ===== */
function exportObject(){return{app:'kabinet',schema:SCHEMA,exportedAt:new Date().toISOString(),data:S}}
async function doExport(){
 const json=JSON.stringify(exportObject(),null,1),name='kabinet-'+today()+'.json';
 const file=new File([json],name,{type:'application/json'});
 try{
  if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Копия кабинета'});toast('Копия готова');return}
 }catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Файл сохранён: '+name);
 S.profile.lastExport=today();save();
}
function parseBackup(text){
 const o=JSON.parse(text);
 const d=o&&o.app==='kabinet'&&o.data?o.data:o;
 if(!d||typeof d!=='object'||!d.v||!Array.isArray(d.tasks)||!d.profile)throw new Error('format');
 return d;
}
function countsOf(d){return[['задач',(d.tasks||[]).length],['привычек',(d.habits||[]).length],['книг',(d.books||[]).length],['дней в дневнике',Object.keys(d.day||{}).length],['дел по уходу',(d.care||[]).length],['списков',(d.lists||[]).length]]}
function deepMerge(a,b){
 if(Array.isArray(a)&&Array.isArray(b)){
  if(b.length&&typeof b[0]==='object'&&b[0]!==null&&'id' in b[0]){const ids=new Set(a.map(x=>x&&x.id));const r=a.slice();b.forEach(x=>{if(!ids.has(x.id))r.push(x)});return r}
  const r=a.slice();b.forEach(x=>{if(!r.some(y=>JSON.stringify(y)===JSON.stringify(x)))r.push(x)});return r}
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const r=Object.assign({},a);Object.keys(b).forEach(k=>{r[k]=k in a?deepMerge(a[k],b[k]):b[k]});return r}
 return a===undefined||a===null||a===''?b:a;
}
function importDialog(d){
 const m=document.createElement('div');m.className='modal';
 const c=countsOf(d).filter(x=>x[1]>0).map(x=>`<div class="kv"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
 const cur=countsOf(S).filter(x=>x[1]>0).map(x=>`${x[1]} ${x[0]}`).join(', ');
 m.innerHTML=`<div class="sheet fx"><h3>Загрузить копию</h3><p class="muted small">В файле:</p>${c||'<p class="muted">Пусто</p>'}<p class="muted small mt">Сейчас в приложении: ${cur||'пусто'}.</p>
 <div class="note"><b>Объединить</b>: добавить из файла то, чего ещё нет, ничего не стирая. <b>Заменить</b>: полностью заменить текущие данные содержимым файла. Перед любым вариантом автоматически создаётся копия текущих данных, из неё можно вернуться.</div>
 <div class="col mt"><button class="btn" data-k="merge">Объединить</button><button class="btn sec" data-k="replace">Заменить всё</button><button class="btn sec" data-k="x">Отмена</button></div></div>`;
 document.body.appendChild(m);
 m.addEventListener('click',async e=>{
  const k=e.target.closest('[data-k]');if(e.target===m||(k&&k.dataset.k==='x')){m.remove();return}
  if(!k)return;m.remove();
  await Store.snapshot('Перед импортом ('+k.dataset.k+')',S);
  if(k.dataset.k==='merge'){await Store.replaceAll(migrate(deepMerge(JSON.parse(JSON.stringify(S)),migrate(d))));toast('Данные объединены')}
  else{await Store.replaceAll(migrate(d));toast('Данные заменены')}
  render();
 });
}
async function restoreSnap(at){
 const l=await Store.snaps();const s=l.find(x=>x.at===at);if(!s)return;
 await Store.snapshot('Перед восстановлением',S);
 await Store.replaceAll(migrate(s.data));render();toast('Данные восстановлены');
}
