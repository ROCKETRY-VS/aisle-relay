'use strict';
(()=>{
const $=id=>document.getElementById(id),saveKey='warehouse-shift-v4';
const pad=n=>String(n).padStart(2,'0'),fmt=n=>(n>=3600?Math.floor(n/3600)+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60);
const fresh=(map,number=1,history=[],previousQuota)=>({number,quota:dailyQuota(previousQuota),stage:'security',plan:{put:[],pick:[]},mode:'put',put:{done:0,line:0,loaded:false},pick:{done:0,line:0,sealed:false},seconds:0,errors:0,scans:0,xp:0,pos:{...entrance},logs:[{t:0,key:'Show your pass at the security checkpoint.'}],history});
const sessions={};let map=layouts[0],sound=false,seenWelcome=false;
const valid=s=>s&&['put','pick'].includes(s.mode)&&Number.isSafeInteger(s.number)&&s.number>0&&['seconds','errors','scans','xp'].every(k=>Number.isInteger(s[k])&&s[k]>=0)&&Array.isArray(s.logs)&&Array.isArray(s.history);
const validLegacy=s=>valid(s)&&[s.put,s.pick].every((p,i)=>p&&Number.isInteger(p.done)&&p.done>=0&&p.done<=3&&Number.isInteger(p.phase)&&p.phase>=0&&p.phase<=(i?3:1));
function loadSave(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
const latest=loadSave(saveKey),v3=loadSave('warehouse-shift-v3'),previous=loadSave('warehouse-shift-v2'),original=loadSave('warehouse-shift-v1');
const settings=latest?.version===4?latest:v3?.version===3?v3:previous?.version===2?previous:original?.version===1?original:{};
map=layouts.find(m=>m.id===settings.active)||map;sound=!!settings.sound;seenWelcome=settings.seenWelcome===true;
for(const [i,m] of layouts.entries()){
 const saved=latest?.version===4?latest.maps?.[m.id]:v3?.maps?.[m.id];
 const legacy=previous?.version===2?previous.maps?.[m.id]:i===0&&original?.version===1?original:null;
 const shift=valid(saved)&&validWorkload(saved)?saved:validLegacy(legacy)?migrateShift(legacy,i):null;
 if(shift){
  shift.logs=shift.logs.filter(entry=>Number.isFinite(entry?.t)&&(typeof entry.key==='string'||typeof entry.txt==='string'));
  shift.history=shift.history.filter(entry=>Number.isFinite(entry?.seconds)&&entry.seconds>=0);
  if(!shift.stage&&shift[shift.mode].done===shift.plan[shift.mode].length)shift.mode=shift.mode==='put'?'pick':'put';
  sessions[m.id]=!shift.stage&&!shift.scans&&!shift.xp&&!shiftDone(shift)&&!shift.put.loaded&&!shift.pick.line ? fresh(m,shift.number,shift.history) : shift;
 }
}
const career = {
 coins: Number.isSafeInteger(latest?.career?.coins) ? latest.career.coins : 0,
 xp: Number.isSafeInteger(latest?.career?.xp) ? latest.career.xp : Object.values(sessions).reduce((sum,s)=>sum+s.xp+s.history.reduce((n,h)=>n+(Number.isSafeInteger(h.xp)?h.xp:0),0),0)
};
let state=sessions[map.id]||fresh(map),audio=null,toastHandle,lastAct=-1000,lastTime=performance.now(),fraction=0,lastSave=lastTime,routeState='';
const dialog=$('dialog'),total=()=>shiftDone(state);
function save(){state.pos=Warehouse.position();sessions[map.id]=state;try{localStorage.setItem(saveKey,JSON.stringify({version:4,career,active:map.id,sound,seenWelcome,maps:sessions}))}catch{}}
function beep(ok=true){if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const t=audio.currentTime;for(const [i,f] of (ok?[680,990]:[230,180]).entries()){const tone=audio.createOscillator(),gain=audio.createGain();tone.frequency.value=f;gain.gain.setValueAtTime(.001,t+i*.07);gain.gain.exponentialRampToValueAtTime(.055,t+i*.07+.01);gain.gain.exponentialRampToValueAtTime(.001,t+i*.07+.09);tone.connect(gain).connect(audio.destination);tone.start(t+i*.07);tone.stop(t+i*.07+.1)}}catch{}}
function say(txt,warn=false){const el=$('toast');el.textContent=txt;el.className=warn?'show warn':'show';clearTimeout(toastHandle);toastHandle=setTimeout(()=>el.className='',2500)}
function log(key, values, warn=false){
 const entry={t:state.seconds,key,values,warn};state.logs.unshift(entry);state.logs=state.logs.slice(0,80);drawLog();return logText(entry)
}
function logText(entry){
 if(entry.key){const suffix=entry.values?.xp?' · +'+entry.values.xp+' XP':'';return translate(entry.key,entry.values)+suffix+(entry.values?.pay?' · '+translate('+{pay} coins',entry.values):'')}
 return translateOldLog(entry.txt);
}
function drawLog(){$('logCount').textContent=pad(state.logs.length);const list=$('entries');list.replaceChildren();for(const entry of state.logs){const li=document.createElement('li'),time=document.createElement('time'),txt=document.createElement('span');time.textContent=fmt(entry.t);txt.textContent=logText(entry);li.className=entry.warn?'warning':'';li.append(time,txt);list.append(li)}}
const jobItems=kind=>jobLines(state,kind).map(id=>Goods[id]);
const orderNo=()=>String(state.quota ? state.number+'-'+pad(state.pick.done+1) : 1040+state.number*10+state.pick.done+100*layouts.indexOf(map));
const cartNo=()=>pad(state.plan.put.length===1?state.number:state.quota ? state.put.done+1 : (state.number-1)*3+state.put.done+1);
function task(){
 if(state.stage && state.stage!=='work'){
  const steps={
   security:['Security','Show your pass at the security checkpoint.','Show pass','Staff pass'],
   desk:['Scanner desk','Give the administrator your pass in exchange for a handheld scanner.','Exchange pass','Staff pass'],
   role:['Choose your assignment','Choose stocking carts or picking boxes for this shift.','Choose assignment','Handheld Scanner']
  };
  const [title,info,action,name]=steps[state.stage];
  return {kind:state.stage,target:state.stage==='role'?null:state.stage,title:translate(title),info:translate(info),action:translate(action),name:translate(name),
   art:state.stage==='role'?{shape:'scanner',color:'#a4ce92'}:{shape:'pass',color:'#8ebcd4'},sub:translate('Shift ')+pad(state.number),label:translate('Daily quota'),code:String(state.quota)};
 }
 if(isComplete(state))return {kind:'done',title:translate('Shift complete'),info:translate('Daily quota complete.'),action:translate('Shift results'),code:total()+' / '+shiftGoal(state),label:translate('Tasks completed'),art:boxItem,name:translate('Daily quota complete.'),sub:translate('Shift ')+pad(state.number)};
 if(state.mode==='put'){
  const items=jobItems('put'),i=state.put.line,item=items[i],hasCage=state.put.loaded;
  return {kind:hasCage?'place':'receive',target:hasCage?item.cell:'receive',item,load:hasCage?items.length-i:false,quantity:hasCage?1:items.length,
   title:hasCage?translate('Stock the shelves'):translate('Pick up the cart'),info:hasCage?translate('Take the cart to the shelf shown on the scanner. Choose the requested item from the cart.'):translate('Pick up the cart at Receiving and deliver its items to the right shelves.'),
   label:hasCage?translate('Shelf code'):translate('Pickup location'),code:hasCage?item.cell:translate('RECEIVING'),
   art:hasCage?item:cageItem,name:hasCage?translate(item.name):translate('Stock cart'),sub:hasCage?'SKU '+item.sku:translate('CART #')+cartNo(),action:hasCage?translate('Open cart'):translate('Pick up cart')}
 }
 const items=jobItems('pick'),i=state.pick.line,item=items[i];
 if(item)return {kind:'pick',target:item.cell,item,load:'open-box',quantity:1,title:translate('Pick an item'),info:translate('Go to the shelf and match the item name and SKU on the scanner.'),label:translate('Shelf code'),code:item.cell,art:item,name:translate(item.name),sub:'SKU '+item.sku,action:translate('Browse shelf')};
 const sealed=state.pick.sealed;
 return {kind:sealed?'ship':'pack',target:sealed?'ship':null,load:sealed?'box':'open-box',title:sealed?translate('Ship the box'):translate('Seal the box'),info:sealed?translate('Take the sealed box to the conveyor and send it to Sorting.'):translate('All items are packed. Seal the box for shipping.'),label:sealed?translate('Drop-off location'):translate('Order picked'),code:sealed?translate('CONVEYOR'):`${i} / ${items.length}`,art:sealed?boxItem:openBoxItem,name:translate('Box #')+orderNo(),sub:sealed?translate('SEALED'):translate('READY TO SEAL'),action:sealed?translate('Send to Sorting'):translate('Seal box')}
}
function syncStock(){
 const stocked=handledLines(state,'put').map(id=>Goods[id].cell),picked=handledLines(state,'pick').map(id=>Goods[id].cell);
 Warehouse.updateStock(stocked,picked,state.pick.done,state.put.loaded?0:jobLines(state,'put').length)
}
function updateSound(){const b=$('sound');b.innerHTML=icon(sound?'sound':'mute');b.title=sound?translate('Mute'):translate('Unmute');b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(sound))}
function refreshRoute(t=task()){
 const val=!t.target?'off':Warehouse.moving()?'moving':Warehouse.near()?'near':'idle';
 const key=[t.kind,t.target,val].join(':');
 if(routeState===key)return;
 routeState=key;
 const action=$('action'),mapAction=$('mapAct');
 const isMoving=val==='moving',needsRoute=val==='idle',canScan=val==='near';
 const actionLabel=isMoving?translate('Moving…'):needsRoute?translate('Route to target'):t.action;
 const actionIcon=needsRoute||isMoving||t.kind==='ship'?'route':t.kind==='done'?'stats':t.kind==='pack'?'box':'scan';
 action.setAttribute('aria-disabled',String(isMoving));
 action.dataset.stage=val;
 action.innerHTML=icon(actionIcon)+'<span>'+actionLabel+'</span>'+(isMoving?'':'<kbd>E</kbd>');
 mapAction.setAttribute('aria-disabled',String(isMoving));
 mapAction.dataset.stage=val;
 mapAction.innerHTML=icon(actionIcon)+'<span>'+actionLabel+'</span>';
 mapAction.setAttribute('aria-label',actionLabel);
 $('mapObjective').textContent=t.target?translate('Target · ')+translate(Warehouse.locations[t.target].name):t.title;
 $('actionStatus').textContent=isMoving?translate('Follow the highlighted route.'):needsRoute?translate('Get to the target first.'):canScan?translate('You’re at the target.'):'';
}
function paintCargo(t){
 if(state.stage && state.stage!=='work'){
  $('cargoTitle').textContent=translate('Check-in');$('stepCount').textContent=({security:'1 / 3',desk:'2 / 3',role:'3 / 3'})[state.stage];
  $('steps').textContent=translate('Security → Scanner desk → Assignment');return;
 }
 const put=state.mode==='put',done=state[state.mode].line,items=jobItems(state.mode),holder=$('steps');holder.replaceChildren();
 $('cargoTitle').textContent=put?translate('CART CONTENTS'):translate('BOX #')+orderNo();$('stepCount').textContent=put?translate('{count} of {total} left',{count:items.length-done,total:items.length}):translate('{count} of {total} picked',{count:done,total:items.length});
 if(t.kind==='done'){$('cargoTitle').textContent=translate('Shift results');$('stepCount').textContent=t.code;holder.textContent=translate('Daily quota complete.');return}
 for(const [i,item] of items.entries()){
  if(put&&i<done)continue;const row=document.createElement('div'),tag=document.createElement('b'),name=document.createElement('span');
  row.className='cargo-row '+(i<done?'cargo-done':i===done?'cargo-current':'');tag.innerHTML=i<done?icon('check'):icon(put?'box':'basket');name.textContent=put||i<done?translate(item.name):translate('Item ')+(i+1)+' · '+(i===done?translate('picking'):translate('pending'));row.append(tag,name);holder.append(row)
 }
}
function render(){
 const t=task(),put=state.mode==='put';$('shiftName').textContent=translate('SHIFT ')+pad(state.number)+(t.kind==='done'?translate(' · COMPLETE'):'');
 $('time').textContent=fmt(state.seconds);$('count').textContent=total();$('goal').textContent=' / '+shiftGoal(state);$('shiftProgress').max=shiftGoal(state);$('shiftProgress').value=total();$('xp').textContent=career.xp;
 $('coins').textContent=career.coins;$('rate').textContent=translate('{rate} per item',{rate:itemRate(career.xp)});
 Warehouse.setAccess(state.stage!=='security');
 for(const m of ['put','pick']){$(m).disabled=!!state.stage && (state.stage==='work'?m!==state.mode:state.stage!=='role');$(m).setAttribute('aria-pressed',String((!state.stage||state.stage==='work')&&state.mode===m));$(m).title=state.stage==='role'?translate(m==='put'?'Carts assigned: {count}':'Boxes assigned: {count}',{count:state.quota}):translate('{count} of {total} tasks complete',{count:state[m].done,total:state.plan[m].length})}
 $('taskNo').textContent=t.kind==='done'?translate('SHIFT RESULTS'):state.stage&&state.stage!=='work'?translate('Check-in'):put?translate('STOCKING · CART ')+cartNo():translate('PICKING · ORDER #')+orderNo();
 $('taskTitle').textContent=t.title;$('taskInfo').textContent=t.info;$('screenLabel').textContent=t.label;$('screenCode').textContent=t.code;
 $('productName').textContent=t.name;$('sku').textContent=t.sub;$('qty').textContent=t.quantity?'×'+t.quantity:'';drawItem($('thumb'),t.art);paintCargo(t);
 $('mapItem').hidden=t.kind!=='pick'&&t.kind!=='place';
 $('mapItem').textContent=t.item?`${translate(t.item.name)} · SKU ${t.item.sku}`:'';
 Warehouse.setTarget(t.target||null,t.load);syncStock();refreshRoute(t);updateSound();drawLog();renderDetails()
}
function assign(m){
 if(state.stage!=='role')return;
 state.plan[m]=makeQueue(m,state.quota);state.mode=m;state.stage='work';
 if(dialog.open)dialog.close();
 say(log(m==='put'?'Carts assigned: {count}':'Boxes assigned: {count}',{count:state.quota}));render();save();
}
function switchMode(m){if(dialog.open)return;if(state.stage==='role'){assign(m);return}if(state.stage||m===state.mode)return;if(state[m].done===state.plan[m].length){say(translate('That part of the shift is complete.'));return}state.mode=m;log(m==='put'?'Scanner switched to stocking.':'Scanner switched to picking.');render();save()}
function success(){state.scans++;beep();Warehouse.scan()}
function advanceJob(kind){
 const progress=state[kind];progress.done++;progress.line=0;
 if(kind==='put')progress.loaded=false;else progress.sealed=false;
 if(isComplete(state)){log('Daily quota complete.');return}
 if(progress.done===state.plan[kind].length){
  state.mode=kind==='put'?'pick':'put';log(state.mode==='pick'?'New jobs assigned for picking.':'New jobs assigned for stocking.');return;
 }
 const count=jobLines(state,kind).length;
 log(kind==='put'?'New cart assigned · items: {count}':'New order assigned · items: {count}',{count});
}
function act(){
 if(dialog.open)return;const t=task();if(t.kind==='done'){openModal('complete');return}
 if(performance.now()-lastAct<280)return;lastAct=performance.now();
 if(t.target){
  if(Warehouse.moving())return;
  if(!Warehouse.near()){go();return}
 }
 if(t.kind==='security'||t.kind==='desk'){
  state.stage=t.kind==='security'?'desk':'role';beep();
  say(log(t.kind==='security'?'Pass checked. Head to the scanner desk.':'Pass exchanged. Choose your assignment.'));render();save();return;
 }
 if(t.kind==='role'){
  const body=show('role',t.title,'scanner');
  for(const [kind,label] of [['put','Stocking'],['pick','Picking']]){
   const button=document.createElement('button');button.className='action';button.textContent=translate(label)+' · '+state.quota;
   button.onclick=()=>assign(kind);body.append(button);
  }return;
 }
 if(t.kind==='pick'||t.kind==='place'){chooseItem(t);return}
 if(t.kind==='pack'){state.pick.sealed=true;beep();log('Box #{order} sealed. Head to the conveyor.',{order:orderNo()});say(translate('Box sealed'));render();save();return}
 if(state.stage){beep();Warehouse.scan()}else success();
 if(t.kind==='receive'){
  state.put.loaded=true;log('Cart collected · items: {count}. First shelf: {cell}.',{count:t.quantity,cell:t.item.cell});say(translate('Cart collected'));
 }else if(t.kind==='ship'){
  Warehouse.dispatch();const xp=state.stage?0:150;career.xp+=xp;state.xp+=xp;say(log('Box #{order} sent to Sorting',{order:orderNo(),xp}));advanceJob('pick');
 }
 render();save();
}
function go(){
 if(dialog.open||!task().target||Warehouse.moving()||Warehouse.near())return;
 if(Warehouse.go())refreshRoute();
 else say(translate('No route found. Try an open aisle.'),true);
}
function show(kind,title,mark){
 releaseKeys();Warehouse.pause(true);setDock(true);
 $('dockBody').inert=true;dialog.dataset.kind=kind;$('modalIcon').innerHTML=icon(mark);
 $('modalBody').innerHTML='<h2 id="dialogTitle"></h2>';$('dialogTitle').textContent=title;
 if(kind!=='help'&&!dialog.open)selectTab('gameTab');
 if(!dialog.open)dialog.show();
 $('close').focus({preventScroll:true});return $('modalBody');
}
function chooseItem(t){
 const pick=t.kind==='pick',body=show('items',pick?translate('Shelf ')+t.code:translate('Cart at shelf ')+t.code,pick?'scanner':'basket');
 const requested=document.createElement('div');requested.className='request-line';requested.innerHTML='<canvas width="48" height="48" aria-hidden="true"></canvas><div><small></small><strong></strong><b></b></div>';
 drawItem(requested.querySelector('canvas'),t.item);requested.querySelector('small').textContent=translate('SCANNER REQUEST');requested.querySelector('strong').textContent=translate(t.item.name);requested.querySelector('b').textContent='SKU '+t.item.sku;body.append(requested);
 const instruction=document.createElement('p');instruction.textContent=pick?translate('Select the item with this SKU to pack it.'):translate('Select the matching item to stock on shelf ')+t.code+'.';body.append(instruction);
 const goods=pick?shelfStock(state,t.code,handledLines(state,'put'),handledLines(state,'pick')):jobItems('put').slice(state.put.line);
 // A cell keeps its assortment and its presentation order throughout the shift.
 const seed=state.number*97+t.code.charCodeAt(0)*17+Number(t.code.slice(-1))*31+layouts.indexOf(map)*11;
 const pos=id=>Math.sin((id+1)*19.37+seed)*991;
 goods.sort((a,b)=>pos(a.id)-pos(b.id));
 const shelf=document.createElement('div');shelf.className='shelf-options';body.append(shelf);
 const feedback=document.createElement('div');feedback.className='scan-feedback';feedback.setAttribute('role','status');
 for(const item of goods){
  const btn=document.createElement('button');btn.className='item-choice';btn.innerHTML='<span class="item-bay"><canvas width="64" height="64" aria-hidden="true"></canvas></span><strong></strong><small></small>';btn.querySelector('strong').textContent=translate(item.name);btn.querySelector('small').textContent='SKU '+item.sku+(item.count>1?' · ×'+item.count:'');drawItem(btn.querySelector('canvas'),item);shelf.append(btn);
  btn.onclick=()=>{if(!dialog.open||dialog.dataset.kind!=='items'||task().item?.id!==t.item.id)return;
   if(item.sku!==t.item.sku){const values={actual:item.sku,expected:t.item.sku};state.errors++;beep(false);feedback.textContent=translate('SKU {actual} doesn’t match. Look for {expected}.',values);btn.classList.add('mismatch');log('Scan mismatch: {actual} instead of {expected}.',values,true);save();return}
   success();dialog.close();
   const pay=itemRate(career.xp),xp=state.stage?25:pick?0:100;
   career.coins+=pay;career.xp+=xp;state.xp+=xp;
   if(pick){state.pick.line++;say(log('{item} packed · {count} / {total}',{item:item.name,pay,xp,count:state.pick.line,total:jobLines(state,'pick').length}))}
   else{
    state.put.line++;say(log('{item} stocked on shelf {cell}',{item:item.name,cell:item.cell,pay,xp}));
    if(state.put.line===jobLines(state,'put').length)advanceJob('put');
   }
   render();save();
  }
 }body.append(feedback)
}
function tick(){refreshRoute();const now=performance.now(),dt=now-lastTime;lastTime=now;if(!document.hidden&&(!dialog.open||dialog.dataset.kind==='items')&&!isComplete(state)){fraction+=Math.min(dt,1500);while(fraction>=1000){state.seconds++;fraction-=1000}$('time').textContent=fmt(state.seconds)}if(now-lastSave>5000){save();lastSave=now}}
function overview(canvas,m){
 const c=canvas.getContext('2d');c.clearRect(0,0,160,82);c.save();c.translate(82,14);
 const point=(x,y,z=0)=>[(x-y)*1.88,(x+y)*.88-z];
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 function block(x,y,w,d,h,color){const A=point(x,y,h),B=point(x+w,y,h),C=point(x+w,y+d,h),D=point(x,y+d,h);poly([D,C,point(x+w,y+d),point(x,y+d)],'#506477');poly([B,C,point(x+w,y+d),point(x+w,y)],'#384654');poly([A,B,C,D],color)}
 block(-5,0,floorPlan.maxX+6,floorPlan.deckY,1,m.floor[3]);block(0,floorPlan.deckY,floorPlan.deckWidth,floorPlan.maxY-floorPlan.deckY+1,3,'#586d73');for(const [x,y] of m.racks)for(let n=0;n<3;n++)block(x+n*2,y,1.85,1.2,6,m.railLight);
 block(...m.cage,1.7,1.1,4,'#b8e884');block(...m.belt,3.3,1.1,3,'#a0cae1');c.restore()
}
function chooseMap(){
 const body=$('mapList');body.replaceChildren();const hint=document.createElement('p');hint.textContent=translate('Each map has its own saved shift. You can come back to your cart or box later.');body.append(hint);
 for(const m of layouts){const btn=document.createElement('button');btn.className='map-card'+(map.id===m.id?' selected':'');btn.innerHTML='<canvas width="160" height="82" aria-hidden="true"></canvas><span><strong></strong><small></small><b></b></span>';
 const v=m.id===map.id?state:sessions[m.id];btn.querySelector('strong').textContent=translate(m.name);btn.querySelector('small').textContent=translate(m.note);btn.querySelector('b').textContent=(m.id===map.id?translate('CURRENT MAP'):v?translate('RESUME SHIFT'):translate('START SHIFT'))+(v?' · '+shiftDone(v)+'/'+shiftGoal(v):'');overview(btn.querySelector('canvas'),m);body.append(btn);
 btn.onclick=()=>{if(map.id!==m.id){save();map=m;state=sessions[m.id]||fresh(m);fraction=0;lastAct=-1000;$('toast').className='';Warehouse.setLayout(m.id);Warehouse.restore(state.pos);render();save()}selectTab('gameTab');if(narrow.matches)setDock(false)}
 }
}
function openModal(kind){
 const help=kind==='help',done=isComplete(state);const body=show(kind,help?translate('How to play'):kind==='complete'?translate('Shift complete!'):translate('Shift stats'),help?'help':done?'check':'stats');
 if(help){body.insertAdjacentHTML('beforeend',`<ol><li>${translate('Show your pass to security, collect your scanner from the administrator, then choose a job. Each new day brings 10 to 30 boxes or carts.')}</li><li>${translate('Pick up the cart at Receiving. Follow the shelf code on the scanner and stock the matching item.')}</li><li>${translate('Pick every item on the order by matching its SKU, seal the box, and send it down the conveyor to Sorting.')}</li><li>${translate('Each correct item scan pays coins. Every 1,000 XP raises the rate by one coin, up to 10 coins per item.')}</li><li>${translate('On desktop, hold WASD or the arrow keys to move and press E to interact. On mobile, tap the map to walk and use the button beneath it to interact. The action button can also route you to your target.')}</li><li>${translate('Hold Q or R to turn in place, or drag across the map to face that direction.')}</li></ol>`)}
 else{const acc=state.scans+state.errors?Math.round(state.scans*100/(state.scans+state.errors))+'%':'—';body.insertAdjacentHTML('beforeend',`<p>${translate(map.name)}${translate(' · Shift ')}${pad(state.number)}</p><dl><dt>${translate('Daily quota')}</dt><dd>${total()} / ${shiftGoal(state)}</dd>${state.plan.put.length?`<dt>${translate('Items stocked')}</dt><dd>${handledLines(state,'put').length} / ${state.plan.put.flat().length}</dd>`:''}${state.plan.pick.length?`<dt>${translate('Items picked')}</dt><dd>${handledLines(state,'pick').length} / ${state.plan.pick.flat().length}</dd><dt>${translate('Boxes dispatched')}</dt><dd>${state.pick.done} / ${state.plan.pick.length}</dd>`:''}<dt>${translate('Scan accuracy')}</dt><dd>${acc}</dd><dt>${translate('Shift time')}</dt><dd>${fmt(state.seconds)}</dd><dt>${translate('Coins')}</dt><dd>${career.coins}</dd><dt>${translate('Pay per item')}</dt><dd>${itemRate(career.xp)}</dd><dt>${translate('Experience')}</dt><dd>${state.xp} XP</dd></dl>`);if(state.history.length){const best=Math.min(...state.history.map(s=>s.seconds),...(done?[state.seconds]:[]));body.insertAdjacentHTML('beforeend',`<p class="fine">${translate('Best shift · ')}${fmt(best)}</p>`)}}
 const button=document.createElement('button');button.className='action';button.id='modalAction';button.textContent=done&&!help?translate('Start a new shift'):translate('Back to the floor');body.append(button);
 button.onclick=()=>{if(done&&!help){state=fresh(map,state.number+1,state.history.concat({seconds:state.seconds,xp:state.xp}).slice(-100),state.quota);fraction=0;Warehouse.setLayout(map.id);Warehouse.restore(state.pos);render();save()}dialog.close()}
}
function openBriefing(){
 const body=show('welcome','Aisle Relay','box');
 body.insertAdjacentHTML('beforeend',`<p class="brief-lead">${translate('Show your pass to security, collect your scanner from the administrator, then choose a job. Each new day brings 10 to 30 boxes or carts.')}</p><div class="brief-controls"><p class="brief-pc"><strong>${translate('Move')}</strong> ${translate('WASD, arrow keys, or click the map.')} <strong>${translate('Interact')}</strong> ${translate('Press E or click the scanner button.')}</p><p class="brief-touch"><strong>${translate('Move')}</strong> ${translate('Tap a spot on the map.')} <strong>${translate('Interact')}</strong> ${translate('Use the button beneath the map.')}</p></div>`);
 const start=document.createElement('button');start.id='startShift';start.type='button';start.className='action';start.textContent=translate('Start shift');start.onclick=()=>dialog.close();body.append(start);start.focus({preventScroll:true});
}
const tabPanes={gameTab:'paneTask',journalTab:'paneLog',statsTab:'paneStats',chooseMap:'paneMaps',settings:'paneSettings'};
const narrow=matchMedia('(max-width: 760px)');
function setDock(open){
 $('scannerDock').hidden=!open;$('dockOpen').hidden=open;
 $('game').dataset.docked=String(open);$('dockOpen').setAttribute('aria-expanded',String(open));
}
function selectTab(id){
 if(dialog.open){dialog.dataset.keepDock='true';dialog.close()}
 for(const [tab,pane] of Object.entries(tabPanes)){
  const selected=tab===id;
  $(tab).setAttribute('aria-selected',String(selected));$(tab).tabIndex=selected?0:-1;$(pane).hidden=!selected;
 }
 if(id==='chooseMap')chooseMap();
 $('dockBody').scrollTop=0;
}
for(const tab of Object.keys(tabPanes)){
 $(tab).onclick=()=>selectTab(tab);
 $(tab).addEventListener('keydown',e=>{
  const tabs=Object.keys(tabPanes),index=tabs.indexOf(tab);
  const next=({ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1})[e.key];
  if(next===undefined)return;
  e.preventDefault();e.stopPropagation();selectTab(tabs[next]);$(tabs[next]).focus();
 });
}
function renderDetails(){
 const accuracy=state.scans+state.errors?Math.round(100*state.scans/(state.scans+state.errors))+'%':'—';
 const rows=[['Items stocked',handledLines(state,'put').length],['Items picked',handledLines(state,'pick').length],['Boxes dispatched',state.pick.done],['Scan accuracy',accuracy]];
 $('shiftDetails').innerHTML=rows.map(([label,value])=>'<dt>'+translate(label)+'</dt><dd>'+value+'</dd>').join('');
}
$('dockOpen').onclick=()=>{setDock(true);$('gameTab').focus()};
$('dockClose').onclick=()=>{if(dialog.open)dialog.close();setDock(false);$('map').focus({preventScroll:true})};
setDock(!narrow.matches);narrow.addEventListener('change',()=>setDock(dialog.open||!narrow.matches));selectTab('gameTab');
$('languageSelect').value=gameLanguage;
$('languageSelect').onchange=()=>{
 setGameLanguage($('languageSelect').value);translatePage();refreshFullscreen();$('toast').className='';
 routeState='';Warehouse.refreshLabels();render();save();
};
const nativeWindow=location.hostname==='aisle-relay.example' && window.chrome?.webview;
let nativeFullscreen=false;
if(nativeWindow){
 nativeWindow.addEventListener('message',e=>{nativeFullscreen=e.data==='fullscreen-on';refreshFullscreen()});
 nativeWindow.postMessage('fullscreen-status');
}
function refreshFullscreen(){
 $('fullscreen').textContent=translate((nativeFullscreen||document.fullscreenElement)?'Exit full screen':'Full screen');
}
$('fullscreen').hidden=!nativeWindow&&!document.fullscreenEnabled;
$('fullscreen').onclick=async()=>{
 if(nativeWindow){nativeWindow.postMessage('fullscreen-toggle');return}
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say(translate('Full screen is unavailable.'),true)}
};
document.addEventListener('fullscreenchange',refreshFullscreen);
dialog.addEventListener('close',()=>{
 if(dialog.open)return;
 if(dialog.dataset.kind==='welcome'){seenWelcome=true;save()}
 $('dockBody').inert=false;Warehouse.pause(false);lastTime=performance.now();
 if(narrow.matches&&dialog.dataset.kind!=='help'&&dialog.dataset.keepDock!=='true')setDock(false);
 delete dialog.dataset.keepDock;
});
$('close').onclick=()=>dialog.close();$('help').onclick=()=>openModal('help');
$('zoom').setAttribute('aria-pressed',Warehouse.zoomed());$('zoom').onclick=()=>$('zoom').setAttribute('aria-pressed',Warehouse.toggleZoom());
$('action').onclick=act;$('mapAct').onclick=act;$('put').onclick=()=>switchMode('put');$('pick').onclick=()=>switchMode('pick');
$('sound').onclick=()=>{sound=!sound;updateSound();if(sound)beep();save()};
const movement={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
const held=new Set(),turnKeys=new Set();
function swivel(){Warehouse.setSwivel(Number(turnKeys.has('KeyR'))-Number(turnKeys.has('KeyQ')))}
function moveFromKeys(){
 const directions=new Set([...held].map(k=>movement[k]));
 Warehouse.setDirection(Number(directions.has('right'))-Number(directions.has('left')),Number(directions.has('down'))-Number(directions.has('up')));
 refreshRoute();
}
function releaseKeys(){turnKeys.clear();swivel();if(held.size){held.clear();moveFromKeys()}}
document.addEventListener('keydown',e=>{
 if(nativeWindow && (e.key==='F11'||(e.key==='Escape'&&!dialog.open&&nativeFullscreen))){e.preventDefault();nativeWindow.postMessage('fullscreen-toggle');return}
 if(dialog.open){if(e.key==='Escape'){e.preventDefault();dialog.close()}return}
 if(e.ctrlKey||e.altKey||e.metaKey||e.target?.tagName==='SELECT')return;
 if(e.code==='KeyQ'||e.code==='KeyR'){e.preventDefault();if(!e.repeat){turnKeys.add(e.code);swivel()}return}
 if(e.code==='KeyE'){e.preventDefault();if(!e.repeat)act();return}
 if(movement[e.code]&&!isComplete(state)){e.preventDefault();if(!held.has(e.code)){held.add(e.code);moveFromKeys()}}
});
document.addEventListener('keyup',e=>{if(turnKeys.delete(e.code))swivel();if(held.delete(e.code))moveFromKeys()});
window.addEventListener('blur',releaseKeys);
window.addEventListener('warehouse-arrive',()=>{save();refreshRoute()});window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{lastTime=performance.now();if(document.hidden){releaseKeys();save()}});
Warehouse.setLayout(map.id);Warehouse.restore(state.pos);translatePage();render();setInterval(tick,300);if(!seenWelcome)openBriefing();
})();
