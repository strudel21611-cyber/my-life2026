/* ===== УДОБСТВО: удаление с отменой вместо окон «подтвердить» ===== */
function undoable(keys,msg,fn){const snap=keys.map(k=>JSON.parse(JSON.stringify(S[k])));fn();commit();toastUndo(msg,()=>{keys.forEach((k,i)=>S[k]=snap[i]);commit()})}
Object.assign(A,{
 cdelc:e=>undoable(['care'],'Дело удалено',()=>{S.care=S.care.filter(x=>x.id!==e.id)}),
 gdel:e=>undoable(['goals'],'Цель удалена',()=>{S.goals=S.goals.filter(x=>x.id!==e.id)}),
 fdel:e=>undoable(['focus'],'Сессия удалена',()=>{S.focus=S.focus.filter(x=>x.id!==e.id)}),
 mdel:e=>undoable(['meals'],'Запись удалена',()=>{S.meals=S.meals.filter(x=>x.id!==e.id)}),
 rdel:e=>undoable(['game'],'Награда удалена',()=>{S.game.rewards=S.game.rewards.filter(x=>x.id!==e.id)}),
 wsdel:e=>undoable(['game'],'Желание удалено',()=>{S.game.wishes=S.game.wishes.filter(x=>x.id!==e.id)}),
 matdel:e=>undoable(['tarot'],'Материал удалён',()=>{S.tarot.mats=S.tarot.mats.filter(x=>x.id!==e.id)})
});
