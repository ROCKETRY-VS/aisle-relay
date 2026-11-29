'use strict';
(()=>{
const $=id=>document.getElementById(id),saveKey='warehouse-shift-v2';
const pad=n=>String(n).padStart(2,'0'),fmt=n=>(n>=3600?Math.floor(n/3600)+':':'')+pad(Math.floor(n/60)%60)+':'+pad(n%60);
const fresh=(map,number=1,history=[])=>({number,assortment:'expanded',mode:'put',put:{done:0,phase:0},pick:{done:0,phase:0},seconds:0,errors:0,scans:0,xp:0,pos:{x:map.receive[0],y:map.receive[1]},logs:[{t:0,key:'Your shift has started. A cart with three items is waiting at Receiving.'}],history});
const sessions={};let map=layouts[0],sound=false,seenWelcome=false;
function valid(s){return s&&['put','pick'].includes(s.mode)&&[s.put,s.pick].every((p,i)=>p&&Number.isInteger(p.done)&&p.done>=0&&p.done<=3&&Number.isInteger(p.phase)&&p.phase>=0&&p.phase<=(i?3:1))&&Number.isInteger(s.number)&&s.number>0&&['seconds','errors','scans','xp'].every(k=>Number.isInteger(s[k])&&s[k]>=0)&&Array.isArray(s.logs)&&Array.isArray(s.history)}
try{
 const bundle=JSON.parse(localStorage.getItem(saveKey));
 if(bundle?.version===2){for(const m of layouts)if(valid(bundle.maps?.[m.id])){
  const saved=bundle.maps[m.id];saved.logs=saved.logs.filter(entry=>typeof entry?.key==='string'||typeof entry?.txt==='string');sessions[m.id]=saved;
 }map=layouts.find(m=>m.id===bundle.active)||map;sound=!!bundle.sound;seenWelcome=bundle.seenWelcome===true}
 else{const old=JSON.parse(localStorage.getItem('warehouse-shift-v1'));if(old?.version===1&&valid(old)){if(old.put.done>0&&old.put.done<3)old.put.phase=1;sessions.central=old;sound=!!old.sound}}
}catch{}
let state=sessions[map.id]||fresh(map),audio=null,toastHandle,lastAct=-1000,lastTime=performance.now(),fraction=0,lastSave=lastTime,routeState='';
const dialog=$('dialog'),total=()=>state.put.done+state.pick.done;
function save(){state.pos=Warehouse.position();sessions[map.id]=state;try{localStorage.setItem(saveKey,JSON.stringify({version:2,active:map.id,sound,seenWelcome,maps:sessions}))}catch{}}
function beep(ok=true){if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const t=audio.currentTime;for(const [i,f] of (ok?[680,990]:[230,180]).entries()){const tone=audio.createOscillator(),gain=audio.createGain();tone.frequency.value=f;gain.gain.setValueAtTime(.001,t+i*.07);gain.gain.exponentialRampToValueAtTime(.055,t+i*.07+.01);gain.gain.exponentialRampToValueAtTime(.001,t+i*.07+.09);tone.connect(gain).connect(audio.destination);tone.start(t+i*.07);tone.stop(t+i*.07+.1)}}catch{}}
function say(txt,warn=false){const el=$('toast');el.textContent=txt;el.className=warn?'show warn':'show';clearTimeout(toastHandle);toastHandle=setTimeout(()=>el.className='',2500)}
function log(key, values, warn=false){
 const entry={t:state.seconds,key,values,warn};state.logs.unshift(entry);state.logs=state.logs.slice(0,80);drawLog();return logText(entry)
}
function logText(entry){
 if(entry.key){const suffix=entry.values?.xp?' · +'+entry.values.xp+' XP':'';return translate(entry.key,entry.values)+suffix}
 return translateOldLog(entry.txt);
}
function drawLog(){$('logCount').textContent=pad(state.logs.length);const list=$('entries');list.replaceChildren();for(const entry of state.logs){const li=document.createElement('li'),time=document.createElement('time'),txt=document.createElement('span');time.textContent=fmt(entry.t);txt.textContent=logText(entry);li.className=entry.warn?'warning':'';li.append(time,txt);list.append(li)}}
function batch(){
 const expanded=state.assortment==='expanded';
 const offset=state.number-1+layouts.indexOf(map);
 return [0,1,2].map(i=>Goods[(expanded?19:0)+(i+offset)%(expanded?6:3)]);
}
function order(n=state.pick.done){
 const offset=state.number-1+layouts.indexOf(map);
 const orders=state.assortment==='expanded'?expandedOrders:Orders;
 return orders[(Math.min(n,2)+offset)%orders.length].map(i=>Goods[i]);
}
const orderNo=()=>String(1040+state.number*10+state.pick.done+100*layouts.indexOf(map));
function task(){
 if(total()===6)return {kind:'done',title:translate('Shift complete'),info:translate('The shelves are stocked and three boxes are on their way to Sorting.'),action:translate('Shift results'),code:'6 / 6',label:translate('Tasks completed'),art:boxItem,name:translate('All orders shipped'),sub:translate('Shift ')+pad(state.number)};
 if(state.mode==='put'){
  const items=batch(),i=state.put.done,item=items[i],hasCage=state.put.phase===1;
  return {kind:hasCage?'place':'receive',target:hasCage?item.cell:'receive',item,items,load:hasCage?3-i:false,
   title:hasCage?translate('Stock the shelves'):translate('Pick up the cart'),info:hasCage?translate('Take the cart to the shelf shown on the scanner. Choose the requested item from the cart.'):translate('Pick up the cart at Receiving and deliver its three items to the right shelves.'),
   label:hasCage?translate('Shelf code'):translate('Pickup location'),code:hasCage?item.cell:translate('RECEIVING'),
   art:hasCage?item:cageItem,name:hasCage?translate(item.name):translate('Stock cart'),sub:hasCage?'SKU '+item.sku:translate('CART #')+pad(state.number),action:hasCage?translate('Open cart'):translate('Pick up cart')}
 }
 const items=order(),i=state.pick.phase,item=items[Math.min(i,1)];
 if(i<2)return {kind:'pick',target:item.cell,item,items,load:'open-box',title:translate('Pick an item'),info:translate('Go to the shelf and match the item name and SKU on the scanner.'),label:translate('Shelf code'),code:item.cell,art:item,name:translate(item.name),sub:'SKU '+item.sku,action:translate('Browse shelf')};
 const sealed=i===3;
 return {kind:sealed?'ship':'pack',target:sealed?'ship':null,item,items,load:sealed?'box':'open-box',title:sealed?translate('Ship the box'):translate('Seal the box'),info:sealed?translate('Take the sealed box to the conveyor and send it to Sorting.'):translate('Both items are packed. Seal the box for shipping.'),label:sealed?translate('Drop-off location'):translate('Order picked'),code:sealed?translate('CONVEYOR'):translate('2 OF 2'),art:sealed?boxItem:openBoxItem,name:translate('Box #')+orderNo(),sub:sealed?translate('SEALED'):translate('READY TO SEAL'),action:sealed?translate('Send to Sorting'):translate('Seal box')}
}
function stock(cell){
 const ids=[...baseStock[cell]],incoming=batch().slice(0,state.put.done);
 for(const product of incoming)if(product.cell===cell&&!ids.includes(product.id))ids.push(product.id);
 const removed=new Set();for(let i=0;i<3;i++){const done=i<state.pick.done?2:i===state.pick.done?Math.min(2,state.pick.phase):0;for(const p of order(i).slice(0,done))if(p.cell===cell)removed.add(p.id)}
 return ids.filter(id=>!removed.has(id)).map(id=>Goods[id])
}
function syncStock(){
 const out=[];for(let i=0;i<3;i++){const done=i<state.pick.done?2:i===state.pick.done?Math.min(2,state.pick.phase):0;out.push(...order(i).slice(0,done).map(p=>p.cell))}
 Warehouse.updateStock(batch().slice(0,state.put.done).map(p=>p.cell),out,state.pick.done,state.put.done===0&&state.put.phase===0)
}
function updateSound(){const b=$('sound');b.innerHTML=icon(sound?'sound':'mute');b.title=sound?translate('Mute'):translate('Unmute');b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(sound))}
function refreshRoute(t=task()){
 const val=!t.target?'off':Warehouse.moving()?'moving':Warehouse.near()?'near':'idle';
 const key=[t.kind,t.target,val].join(':');
 if(routeState===key)return;
 routeState=key;
 const el=$('goto'),action=$('action'),mapAction=$('mapAct');
 const isMoving=val==='moving',needsRoute=val==='idle',canScan=val==='near';
 const actionLabel=isMoving?translate('Moving…'):needsRoute?translate('Route to target'):t.action;
 const actionIcon=needsRoute||isMoving||t.kind==='ship'?'route':t.kind==='done'?'stats':t.kind==='pack'?'box':'scan';
 el.hidden=val==='off'||canScan;
 el.disabled=isMoving;
 el.className=isMoving?'travelling':'';
 el.innerHTML=icon('route')+(isMoving?translate('En route'):translate('Go to target'));
 el.title=translate('Route to target');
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
 const put=state.mode==='put',done=put?state.put.done:Math.min(2,state.pick.phase),items=put?batch():order(),holder=$('steps');holder.replaceChildren();
 $('cargoTitle').textContent=put?translate('CART CONTENTS'):translate('BOX #')+orderNo();$('stepCount').textContent=put?(3-done)+translate(' of 3 left'):done+translate(' of 2 picked');
 if(t.kind==='done'){$('cargoTitle').textContent=translate('SHIPPING');$('stepCount').textContent=translate('3 of 3');holder.textContent=translate('All boxes dispatched to Sorting');return}
 for(const [i,item] of items.entries()){
  if(put&&i<done)continue;const row=document.createElement('div'),tag=document.createElement('b'),name=document.createElement('span');
  row.className='cargo-row '+(i<done?'cargo-done':i===done?'cargo-current':'');tag.innerHTML=i<done?icon('check'):icon(put?'box':'basket');name.textContent=put||i<done?translate(item.name):translate('Item ')+(i+1)+' · '+(i===done?translate('picking'):translate('pending'));row.append(tag,name);holder.append(row)
 }
}
function render(){
 const t=task(),put=state.mode==='put';$('mapName').textContent=translate(map.name);$('shiftName').textContent=translate('SHIFT ')+pad(state.number)+(t.kind==='done'?translate(' · COMPLETE'):'');
 $('time').textContent=fmt(state.seconds);$('count').textContent=total();$('shiftProgress').value=total();$('xp').textContent=state.xp;
 for(const m of ['put','pick']){$(m).setAttribute('aria-pressed',String(state.mode===m));$(m).title=state[m].done+translate(' of 3 tasks complete')}
 $('taskNo').textContent=t.kind==='done'?translate('SHIFT RESULTS'):put?translate('STOCKING · CART ')+pad(state.number):translate('PICKING · ORDER #')+orderNo();
 $('taskTitle').textContent=t.title;$('taskInfo').textContent=t.info;$('screenLabel').textContent=t.label;$('screenCode').textContent=t.code;
 $('productName').textContent=t.name;$('sku').textContent=t.sub;$('qty').textContent=t.kind==='receive'?'×3':t.kind==='pick'||t.kind==='place'?'×1':'';drawItem($('thumb'),t.art);paintCargo(t);
 $('mapItem').hidden=t.kind!=='pick'&&t.kind!=='place';
 $('mapItem').textContent=t.item?`${translate(t.item.name)} · SKU ${t.item.sku}`:'';
 Warehouse.setTarget(t.target||null,t.load);syncStock();refreshRoute(t);updateSound();drawLog()
}
function switchMode(m){if(m===state.mode||dialog.open)return;if(state[m].done===3){say(translate('That part of the shift is complete.'));return}state.mode=m;log(m==='put'?'Scanner switched to stocking.':'Scanner switched to picking.');render();save()}
function success(){state.scans++;beep();Warehouse.scan()}
function finishUnit(kind,key,values){state[kind].done++;const earned=kind==='put'?100:150;state.xp+=earned;
 if(kind==='pick')state.pick.phase=0;else state.put.phase=state.put.done===3?0:1;
 say(log(key,{...values,xp:earned}));
 if(total()===6){log('Shift complete. All six tasks are done.');render();save();if(kind!=='pick')openModal('complete');return}
 if(state[kind].done===3){state.mode=kind==='put'?'pick':'put';log(state.mode==='pick'?'New jobs assigned for picking.':'New jobs assigned for stocking.')}render();save()
}
function act(){
 if(dialog.open)return;const t=task();if(t.kind==='done'){openModal('complete');return}
 if(performance.now()-lastAct<280)return;lastAct=performance.now();
 if(t.target){
  if(Warehouse.moving())return;
  if(!Warehouse.near()){go();return}
 }
 if(t.kind==='pick'||t.kind==='place'){chooseItem(t);return}
 if(t.kind==='pack'){state.pick.phase=3;beep();log('Box #{order} sealed. Head to the conveyor.',{order:orderNo()});say(translate('Box sealed'));render();save();return}
 success();if(t.kind==='receive'){state.put.phase=1;log('Cart collected. Three items. First shelf: {cell}.',{cell:batch()[state.put.done].cell});say(translate('Cart collected'));render();save()}
 else if(t.kind==='ship'){Warehouse.dispatch();finishUnit('pick','Box #{order} sent to Sorting',{order:orderNo()})}
}
function go(){
 if(dialog.open||!task().target||Warehouse.moving()||Warehouse.near())return;
 if(Warehouse.go())refreshRoute();
 else say(translate('No route found. Try an open aisle.'),true);
}
function show(kind,title,mark){Warehouse.pause(true);dialog.dataset.kind=kind;$('modalIcon').innerHTML=icon(mark);$('modalBody').innerHTML='<h2 id="dialogTitle"></h2>';$('dialogTitle').textContent=title;if(!dialog.open)dialog.showModal();$('statsTab').classList.toggle('active',kind==='stats');$('gameTab').classList.toggle('active',kind!=='stats');return $('modalBody')}
function chooseItem(t){
 const pick=t.kind==='pick',body=show('items',pick?translate('Shelf ')+t.code:translate('Cart at shelf ')+t.code,pick?'scanner':'basket');
 const requested=document.createElement('div');requested.className='request-line';requested.innerHTML='<canvas width="48" height="48" aria-hidden="true"></canvas><div><small></small><strong></strong><b></b></div>';
 drawItem(requested.querySelector('canvas'),t.item);requested.querySelector('small').textContent=translate('SCANNER REQUEST');requested.querySelector('strong').textContent=translate(t.item.name);requested.querySelector('b').textContent='SKU '+t.item.sku;body.append(requested);
 const instruction=document.createElement('p');instruction.textContent=pick?translate('Select the item with this SKU to pack it.'):translate('Select the matching item to stock on shelf ')+t.code+'.';body.append(instruction);
 const goods=pick?stock(t.code):batch().slice(state.put.done);
 // A cell keeps its assortment and its presentation order throughout the shift.
 const seed=state.number*97+t.code.charCodeAt(0)*17+Number(t.code.slice(-1))*31+layouts.indexOf(map)*11;
 const pos=id=>Math.sin((id+1)*19.37+seed)*991;
 goods.sort((a,b)=>pos(a.id)-pos(b.id));
 const shelf=document.createElement('div');shelf.className='shelf-options';body.append(shelf);
 const feedback=document.createElement('div');feedback.className='scan-feedback';feedback.setAttribute('role','status');
 for(const item of goods){
  const btn=document.createElement('button');btn.className='item-choice';btn.innerHTML='<span class="item-bay"><canvas width="64" height="64" aria-hidden="true"></canvas></span><strong></strong><small></small>';btn.querySelector('strong').textContent=translate(item.name);btn.querySelector('small').textContent='SKU '+item.sku;drawItem(btn.querySelector('canvas'),item);shelf.append(btn);
  btn.onclick=()=>{if(!dialog.open||dialog.dataset.kind!=='items'||task().item?.id!==t.item.id)return;
   if(item.sku!==t.item.sku){const values={actual:item.sku,expected:t.item.sku};state.errors++;beep(false);feedback.textContent=translate('SKU {actual} doesn’t match. Look for {expected}.',values);btn.classList.add('mismatch');log('Scan mismatch: {actual} instead of {expected}.',values,true);save();return}
   success();dialog.close();
   if(pick){state.pick.phase++;say(log('{item} packed · {count} / 2',{item:item.name,count:state.pick.phase}));render();save()}
   else finishUnit('put','{item} stocked on shelf {cell}',{item:item.name,cell:item.cell})
  }
 }body.append(feedback)
}
function tick(){refreshRoute();const now=performance.now(),dt=now-lastTime;lastTime=now;if(!document.hidden&&(!dialog.open||dialog.dataset.kind==='items')&&total()<6){fraction+=Math.min(dt,1500);while(fraction>=1000){state.seconds++;fraction-=1000}$('time').textContent=fmt(state.seconds)}if(now-lastSave>5000){save();lastSave=now}}
function overview(canvas,m){
 const c=canvas.getContext('2d');c.clearRect(0,0,160,82);c.save();c.translate(77,8);
 const point=(x,y,z=0)=>[(x-y)*3.4,(x+y)*1.78-z];
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 function block(x,y,w,d,h,color){const A=point(x,y,h),B=point(x+w,y,h),C=point(x+w,y+d,h),D=point(x,y+d,h);poly([D,C,point(x+w,y+d),point(x,y+d)],'#506477');poly([B,C,point(x+w,y+d),point(x+w,y)],'#384654');poly([A,B,C,D],color)}
 block(0,0,21,19,1,m.floor[3]);for(const [x,y,v] of m.racks.slice(0,5))for(let n=0;n<3;n++)block(x+(v?0:n*2),y+(v?n*2:0),v?1.2:1.85,v?1.85:1.2,6,m.railLight);
 block(...m.cage,1.7,1.1,4,'#b8e884');block(...m.belt,3.3,1.1,3,'#a0cae1');c.restore()
}
function chooseMap(){
 const body=show('maps',translate('Choose a map'),'map'),hint=document.createElement('p');hint.textContent=translate('Each map has its own saved shift. You can come back to your cart or box later.');body.append(hint);
 for(const m of layouts){const btn=document.createElement('button');btn.className='map-card'+(map.id===m.id?' selected':'');btn.innerHTML='<canvas width="160" height="82" aria-hidden="true"></canvas><span><strong></strong><small></small><b></b></span>';
 const v=m.id===map.id?state:sessions[m.id];btn.querySelector('strong').textContent=translate(m.name);btn.querySelector('small').textContent=translate(m.note);btn.querySelector('b').textContent=(m.id===map.id?translate('CURRENT MAP'):v?translate('RESUME SHIFT'):translate('START SHIFT'))+(v?' · '+(v.put.done+v.pick.done)+'/6':'');overview(btn.querySelector('canvas'),m);body.append(btn);
 btn.onclick=()=>{if(map.id!==m.id){save();map=m;state=sessions[m.id]||fresh(m);fraction=0;lastAct=-1000;$('toast').className='';Warehouse.setLayout(m.id);Warehouse.restore(state.pos);render();save()}dialog.close()}
 }
}
function openModal(kind){
 const help=kind==='help',done=total()===6;const body=show(kind,help?translate('How to play'):kind==='complete'?translate('Shift complete!'):translate('Shift stats'),help?'help':done?'check':'stats');
 if(help){body.insertAdjacentHTML('beforeend',`<ol><li>${translate('Pick up the cart at Receiving. Follow the shelf code on the scanner and stock the matching item.')}</li><li>${translate('Pick two items by matching their SKUs, seal the box, and send it down the conveyor to Sorting.')}</li><li>${translate('On desktop, hold WASD or the arrow keys to move and press E to interact. On mobile, tap the map to walk and use the button beneath it to interact. The action button can also route you to your target.')}</li></ol>`)}
 else{const acc=state.scans+state.errors?Math.round(state.scans*100/(state.scans+state.errors))+'%':'—';body.insertAdjacentHTML('beforeend',`<p>${translate(map.name)}${translate(' · Shift ')}${pad(state.number)}</p><dl><dt>${translate('Items stocked')}</dt><dd>${state.put.done} / 3</dd><dt>${translate('Boxes dispatched')}</dt><dd>${state.pick.done} / 3</dd><dt>${translate('Scan accuracy')}</dt><dd>${acc}</dd><dt>${translate('Shift time')}</dt><dd>${fmt(state.seconds)}</dd><dt>${translate('Experience')}</dt><dd>${state.xp} XP</dd></dl>`);if(state.history.length){const best=Math.min(...state.history.map(s=>s.seconds),...(done?[state.seconds]:[]));body.insertAdjacentHTML('beforeend',`<p class="fine">${translate('Best shift · ')}${fmt(best)}</p>`)}}
 const button=document.createElement('button');button.className='action';button.id='modalAction';button.textContent=done&&!help?translate('Start a new shift'):translate('Back to the floor');body.append(button);
 button.onclick=()=>{if(done&&!help){state=fresh(map,state.number+1,state.history.concat({seconds:state.seconds,xp:state.xp}).slice(-100));fraction=0;Warehouse.setLayout(map.id);Warehouse.restore(state.pos);render();save()}dialog.close()}
}
function openBriefing(){
 const body=show('welcome','Aisle Relay','box');
 body.insertAdjacentHTML('beforeend',`<p class="brief-lead">${translate('Your shift starts at Receiving. Stock the shelves, scan the right items, and send three orders to Sorting.')}</p><div class="brief-controls"><p class="brief-pc"><strong>${translate('Move')}</strong> ${translate('WASD, arrow keys, or click the map.')} <strong>${translate('Interact')}</strong> ${translate('Press E or click the scanner button.')}</p><p class="brief-touch"><strong>${translate('Move')}</strong> ${translate('Tap a spot on the map.')} <strong>${translate('Interact')}</strong> ${translate('Use the button beneath the map.')}</p></div>`);
 const start=document.createElement('button');start.id='startShift';start.type='button';start.className='action';start.textContent=translate('Start shift');start.onclick=()=>dialog.close();body.append(start);start.focus({preventScroll:true});
}
function openSettings(){
 const body=show('settings',translate('Settings'),'settings');
 body.insertAdjacentHTML('beforeend','<label class="settings-language" for="languageSelect"><span data-text="Language"></span><select id="languageSelect"><option value="en" lang="en">English</option><option value="ru" lang="ru">Русский</option></select></label>');
 const selector=$('languageSelect');selector.value=gameLanguage;
 selector.onchange=()=>{
  setGameLanguage(selector.value);translatePage();
  $('dialogTitle').textContent=translate('Settings');$('toast').className='';
  routeState='';Warehouse.refreshLabels();render();save();
 };
 translatePage();selector.focus({preventScroll:true});
}
dialog.addEventListener('close',()=>{if(dialog.open)return;if(dialog.dataset.kind==='welcome'){seenWelcome=true;save()}Warehouse.pause(false);lastTime=performance.now();$('gameTab').classList.add('active');$('statsTab').classList.remove('active')});
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
$('chooseMap').onclick=chooseMap;$('close').onclick=()=>dialog.close();$('help').onclick=()=>openModal('help');$('statsTab').onclick=()=>openModal('stats');$('gameTab').onclick=()=>{if(dialog.open)dialog.close();$('map').focus({preventScroll:true})};
$('settings').onclick=()=>{releaseKeys();openSettings()};
$('action').onclick=act;$('mapAct').onclick=act;$('put').onclick=()=>switchMode('put');$('pick').onclick=()=>switchMode('pick');$('goto').onclick=go;
$('sound').onclick=()=>{sound=!sound;updateSound();if(sound)beep();save()};
$('toggleLog').onclick=()=>{const b=$('toggleLog'),open=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!open));$('entries').hidden=open};
const movement={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
const held=new Set();
function moveFromKeys(){
 const directions=new Set([...held].map(k=>movement[k]));
 Warehouse.setDirection(Number(directions.has('right'))-Number(directions.has('left')),Number(directions.has('down'))-Number(directions.has('up')));
 refreshRoute();
}
function releaseKeys(){if(held.size){held.clear();moveFromKeys()}}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||dialog.open)return;
 if(e.code==='KeyE'){e.preventDefault();if(!e.repeat)act();return}
 if(movement[e.code]&&total()<6){e.preventDefault();if(!held.has(e.code)){held.add(e.code);moveFromKeys()}}
});
document.addEventListener('keyup',e=>{if(held.delete(e.code))moveFromKeys()});
window.addEventListener('blur',releaseKeys);
window.addEventListener('warehouse-arrive',()=>{save();refreshRoute()});window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{lastTime=performance.now();if(document.hidden){releaseKeys();save()}});
Warehouse.setLayout(map.id);Warehouse.restore(state.pos);translatePage();render();setInterval(tick,300);if(!seenWelcome)openBriefing();
})();
