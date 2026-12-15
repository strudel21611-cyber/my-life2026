(async function(){
 await Store.init();
 const how=await loadState();
 ensureLists();ensureViews();
 await Store.flush();
 if(!VIEWS[UI.view])UI.view='home';
 render();splash();
 if(how==='migrated')setTimeout(()=>toast('Данные из прежней версии перенесены без потерь'),600);
 if(Store.mode!=='idb')setTimeout(()=>toast('Браузер не даёт постоянного хранилища. Делай копии в файл.'),1500);
 if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(e=>console.warn('sw',e))}
 window.__ready=true;
})();
