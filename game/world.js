'use strict';
const Warehouse=(()=>{
const canvas=document.getElementById('map');
const screen=canvas.getContext('2d',{alpha:false});
const U=28,V=14,project=(x,y,z=0)=>[(x-y)*U,(x+y)*V-z];
let g=screen;
function poly(points,c){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));g.closePath();g.fill()}
function line(a,b,color,w=1){g.beginPath();g.strokeStyle=color;g.lineWidth=w;g.moveTo(Math.round(a[0]),Math.round(a[1]));g.lineTo(Math.round(b[0]),Math.round(b[1]));g.stroke()}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function plate(x,y,w,d,z,c){poly([project(x,y,z),project(x+w,y,z),project(x+w,y+d,z),project(x,y+d,z)],c)}
function xface(x,y,w,z,h,c){poly([project(x,y,z),project(x+w,y,z),project(x+w,y,z+h),project(x,y,z+h)],c)}
function yface(x,y,d,z,h,c){poly([project(x,y,z),project(x,y+d,z),project(x,y+d,z+h),project(x,y,z+h)],c)}
function cube(x,y,z,w,d,h,top,front,side){xface(x,y+d,w,z,h,front);yface(x+w,y,d,z,h,side);plate(x,y,w,d,z+h,top)}
function noise(x,y,k=0){const n=Math.sin(x*178.17+y*93.29+k*31.76)*7542.83;return n-Math.floor(n)}
function stamp(txt,x,y,z,size,color,side='x'){const p=project(x,y,z);g.save();g.translate(...p);g.transform(1,side==='x'?.5:-.5,0,1,0,0);g.font='bold '+size+'px monospace';g.fillStyle=color;g.fillText(txt,0,0);g.restore()}
function floorText(txt,x,y,size,z=0){g.save();g.translate(...project(x,y,z+.3));g.transform(1,.5,-.77,.4,0,0);g.font='bold '+size+'px monospace';g.fillStyle='#bac9c1';g.globalAlpha=.63;g.fillText(txt,0,0);g.restore()}
function outline(x,y,w,d,z,color,th=.055){plate(x,y,w,th,z,color);plate(x,y+d-th,w,th,z,color);plate(x,y,th,d,z,color);plate(x+w-th,y,th,d,z,color)}
let layout=layouts[0],shelves=[],cageAtDock=0,conveyor,parcels=[];
const {maxX,maxY,deckY,deckWidth,rampX,rampWidth,sorting,receiving}=floorPlan;
const scene={left:-1170,right:1130,top:-196,bottom:1060};
const parcelTravel=6500;
let gateOpen=false,crew=[],staffParcels=[],simTime=0;
const onDeck=(x,y)=>y>=deckY&&y<maxY+1&&x>=0&&x<deckWidth;
const rampLane=x=>x>=rampX&&x<rampX+rampWidth;
const deckZ=(x,y)=>onDeck(x,y)?18:y>=deckY-2&&y<deckY&&rampLane(x)?(y-deckY+2)*9:0;
const groundPoint=(x,y,z=0)=>project(x,y,z+deckZ(x,y));
const locations={};
const solids=[],objects=[];
let placed=new Set(),taken=new Set(),shipped=0,flashStart=-2000;
function block(x,y,w,d){solids.push({x,y,w,d})}
function solid(x,y){if(x < -5)return x < -11 || y<4 || y>6 || (!gateOpen && x===-6);
 if(y>=deckY && !onDeck(x,y))return true;
 if(y===deckY-1 && !rampLane(x))return true;
 return x>maxX||y<0||y>maxY||solids.some(b=>x+.5>b.x&&x+.5<b.x+b.w&&y+.5>b.y&&y+.5<b.y+b.d)}
// A sprite cache keeps the shelves and cartons crisp while the character is moving.
function add(x,y,depth,paint,region){const spr=document.createElement('canvas');spr.width=310;spr.height=210;
function repaint(){const old=g;g=spr.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,spr.width,spr.height);g.translate(66,138);paint();g=old}repaint();objects.push({x,y,depth,spr,region,repaint})}
const cartons=[['#d2a879','#af7850','#876044'],['#be976c','#a37553','#806049'],['#e1b889','#bc8d63','#946d50'],['#c9a07a','#af805d','#886247'],['#ba9578','#977660','#745b4c']];
function carton(x,y,z,w,d,h,k,brand=false){const [top,f,s]=cartons[Math.floor(noise(k,8)*cartons.length)];cube(x,y,z,w,d,h,top,f,s);
const tape=brand?'#477bbd':'#e7c396';const t=Math.min(.15,w/3);
plate(x+w*.55,y,t,d,z+h,tape);xface(x+w*.55,y+d,t,z+h-5,5,brand?'#376397':'#d4ad80');
line(project(x,y+d,z+h),project(x+w,y+d,z+h),'#efd1a377');line(project(x+w,y,z+h),project(x+w,y+d,z+h),'#74543f99');
const lab=Math.min(.3,w*.39);xface(x+w*.08,y+d+.003,lab,z+h*.27,Math.max(3,h*.32),'#dfd9c5');
for(let j=0;j<3;j++)xface(x+w*.12+j*.043,y+d+.008,.018,z+h*.32,Math.max(2,h*.15),'#635e55');
if(w>.7&&h>12){yface(x+w+.006,y+d*.19,d*.32,z+h*.28,4,brand?'#4566a4':'#ad8a62')}
}
function pallet(x,y,z,w,d){for(let i=0;i<3;i++)cube(x+i*(w-.18)/2,y,z,.18,d,3,'#91734e','#6d563c','#5b4939');for(let j=0;j<6;j++)cube(x,y+j*d/6,z+3,w,d/6-.025,2,'#a88e6c','#7a644c','#685742')}
function rack(s){for(let n=0;n<3;n++){const ox=s.x+n*2.02,oy=s.y,w=2.02,d=1.03;block(ox,oy,w,d);
add(ox,oy,ox+oy+1.98,()=>{g.save();const W=2.02,D=1.03,k=s.seed+n*5,cell=s.id+'-0'+(n+1);
function upright(x,y){cube(x,y,0,.095,.095,67,'#a8d6e7','#5d9ec0','#386383');for(let h=7;h<65;h+=7)xface(x+.025,y+.097,.032,h,2,'#294863');cube(x-.03,y-.03,0,.17,.17,5,'#e1b258','#c58e38','#957234')}
upright(.02,0);upright(W-.10,0);line(project(.04,.04,7),project(W-.06,.04,60),'#537185',2);line(project(.04,.04,60),project(W-.06,.04,7),'#3f596b',2);
for(let tier=0;tier<3;tier++){const z=5+tier*26;cube(0,0,z,W,D,3,'#899ba2',layout.rail,'#4d7893');
xface(0,D+.002,W,z+2,1,layout.railLight);
const count=tier===2&&n%2===1?2:3;const start=(tier===2&&count===2)?.13:.04;
for(let i=0;i<count;i++){if(tier===2&&i===count-1&&taken.has(cell))continue;const w=count===2?.73:.55,xx=start+i*(w+.085),yy=.14+noise(k,i,tier)*.12,h=9+Math.floor(noise(i,k+3,tier)*11);
 if((k+i+tier)%5===0)tote(xx,yy,z+3,w,.63);
 else if((k+i+tier)%7===0){cube(xx,yy,z+3,w,.58,11,'#cabde4','#9c87bd','#755c97');xface(xx+.06,yy+.584,w-.12,z+8,2,'#e9deee')}
 else carton(xx,yy,z+3,w,.63,h,k+i+tier*14,(k+i+tier)%5===1);
 if(tier===2&&i===0&&(k%3===1))carton(xx+.08,yy+.06,z+19,w-.12,.52,8,k+7)
}
}if(placed.has(cell))carton(.99,.2,78,.63,.63,10,k+99,true);
upright(.015,D-.1);upright(W-.095,D-.1);
xface(.54,D+.025,.91,33,10,'#354d64');stamp(s.id+'-0'+(n+1),.58,D+.035,35,7,'#e9f2ee');
if(n===0){xface(.13,D+.03,.61,51,15,'#274960');xface(.13,D+.035,.61,65,1,'#92bad2');stamp(s.id,.28,D+.05,54,13,'#d2eaf4')}
line(project(W-.05,.035,5),project(W-.05,D-.06,31),'#82a3b6',1.4);line(project(W-.05,.035,32),project(W-.05,D-.06,58),'#8ba7b9',1.4);
g.restore();}, {x:ox,y:oy,w,d,h:79,rack:true,key:s.id+'-0'+(n+1)})}}

function palletStack(x,y,kind){block(x,y,1.85,1.4);add(x,y,x+y+1.65,()=>{pallet(0,0,0,1.85,1.36);carton(.04,.06,5,.86,1.16,19,9,true);carton(.98,.08,5,.8,1.04,17,13);carton(.13,.14,24,.73,.82,15,16);carton(1.03,.18,22,.63,.75,11,5,true)},kind?{x,y,w:1.85,d:1.36,h:41,key:kind}:null)}

function tote(x,y,z,w,d){cube(x,y,z,w,d,14,'#528ad0','#3974b8','#2b5688');plate(x+.08,y+.08,w-.16,d-.16,z+14,'#293e5b');cube(x+.13,y+.1,z+8,w-.25,d-.28,4,'#b19a77','#746547','#675436');for(let j=0;j<3;j++)xface(x+.12+j*.23,y+d,.045,z+2,9,'#5991cb');xface(x+w*.33,y+d+.01,w*.32,z+8,3,'#263e54')}
function belt(x,y,direction){
 const start=x+(direction===1?.6:2.65),end=start+direction*13.4;
 const left=Math.min(start,end)-.52,length=Math.abs(end-start)+1.04;
 const gate=end-direction*4,roomX=direction===1?gate:gate-sorting.w;
 conveyor={start,end,y,gate,roomX,direction};
 block(left,y,length,1.05);
 for(let x=left;x<left+length-.01;x+=1.28){
  const width=Math.min(1.28,left+length-x);
  add(x,y,x+y+width+.7,()=>{
   for(const yy of [.03,.85])cube(.07,yy,0,.13,.12,17,'#8a9aa9','#697b86','#45596b');
   cube(0,0,15,width,1.05,5,'#647b87','#48687c','#385261');
   for(let i=.07;i<width-.09;i+=.19)plate(i,.06,.105,.92,20,'#a6b6b7');
   for(const yy of [.02,.99])plate(0,yy,width,.045,21,'#82b9c9');
  },{x,y,w:width,d:1.05,h:23,key:'ship'});
 }
 const partition=gate-.1,roomY=y-3.1;
 for(let j=0;j<Math.round(sorting.w/1.05);j++){
  const wallX=roomX+j*1.05;
  block(wallX,roomY,1.05,.22);
  add(wallX,roomY,wallX+roomY+.7,()=>{
   cube(0,0,0,1.05,.22,40,'#84acb6','#456576','#334c60');
   xface(.06,.23,.93,12,21,'#78a6af');xface(.09,.24,.87,14,17,'#43636c');
   xface(.02,.24,1.01,5,3,'#d3ad68');
   if(j===0)stamp('S-01',.1,.25,15,7,'#cce4dd');
  });
 }

 for(const [offset,depth] of [[0,3.05],[4.2,sorting.d-4.2]]){
  block(partition,roomY+offset,.3,depth);
  add(partition,roomY+offset,partition+roomY+offset+depth+.3,()=>{
   cube(0,0,0,.3,depth,47,'#698391','#415e73','#4f7081');
   for(let d=.2;d<depth;d+=.34)yface(.305,d,.14,3,43,'#668595');
  });
 }
 add(partition,y-.03,partition+y+1,()=>{
  cube(0,0,32,.3,1.17,15,'#8bb4c5','#506e82','#5f8294');
  for(let d=0;d<1.1;d+=.21)plate(.015,d,.25,.105,47.1,'#edc478');
 });
 for(let i=0;i<3;i++){
  const px=roomX+.17+i*1.8,py=y-1.10;
  block(px,py,1.8,1.35);add(px,py,px+py+.2,()=>pallet(0,0,0,1.80,1.35));
 }
 palletStack(roomX+.6,y+2);palletStack(roomX+3.8,y+2);
}

function wheel(x,y,z){const [a,b]=project(x,y,z);g.save();g.translate(a,b);g.transform(1,.4,0,1,0,0);rect(-6,-8,12,16,'#17222b');rect(-8,-5,16,10,'#17222b');rect(-5,-5,10,10,'#313a43');rect(-3,-4,6,8,'#85939c');rect(-1,-2,3,4,'#44515d');g.restore()}
function forklift(x,y){block(x,y,1.95,1.12);add(x,y,x+y+1.9,()=>{const och='#f8bc4c',gold='#df992e',shadow='#a46c26';
for(const yy of [.13,.82]){cube(1.62,yy,3,1.29,.09,3,'#85939d','#566674','#44515a');cube(1.68,yy,4,.12,.13,48,'#95a4ad','#475764','#32414e')}
wheel(.32,.02,8);wheel(1.49,.08,8);cube(0,.02,7,1.74,1.03,11,och,gold,shadow);cube(.04,.06,18,.57,.94,9,'#ffcf64','#ecaa3c','#bd7e26');cube(.08,.12,27,.43,.82,2,'#ffe294','#d0a03b','#9e6f29');
cube(.72,.26,18,.43,.5,5,'#464b4e','#292f35','#232a31');cube(.68,.24,23,.13,.5,12,'#555d5e','#333e43','#273239');
for(const xx of [.53,1.38])for(const yy of [.10,.87])cube(xx,yy,18,.075,.075,31,'#767f84','#404f5b','#333e48');
cube(.47,.025,47,1.08,1.03,3,och,gold,shadow);for(let j=0;j<3;j++)plate(.58,.23+j*.21,.81,.09,50,'#795e35');cube(.07,1.015,10,.2,.04,4,'#ff8b59','#d76048','#91453a');
wheel(.31,1.06,8);wheel(1.43,1.06,8);xface(.66,1.055,.41,11,5,'#483f31');for(let j=0;j<3;j++)xface(.69+j*.09,1.059,.04,11,5,och);
})}

function bollard(x,y){add(x,y,x+y+.12,()=>{cube(0,0,0,.19,.19,15,'#ffd276','#cf9845','#a57a36');cube(0,0,6,.19,.19,4,'#394853','#35414a','#283640')})}

function cart(x,y){block(x,y,1.4,.83);add(x,y,x+y+1.3,()=>{cube(0,0,3,1.35,.82,4,'#69849a','#536573','#354552');tote(.22,.09,7,.81,.64);for(const yy of [.04,.73])cube(.05,yy,5,.065,.065,23,'#acb5b3','#859592','#626d71');line(project(.07,.05,28),project(.07,.77,28),'#bdc6c7',2);wheel(.2,.8,3);wheel(1.05,.8,3)})}

function building(){
for(let i=-8;i<26;i++){let x=i*1.8;cube(x,-2.65,-1,1.8,.21,73,'#526271',i%2?'#485764':'#43515f','#394656');
for(let j=0;j<6;j++)xface(x,-2.425,1.8,6+j*10,1,'#52616d');if(i%2===0){cube(x,-2.45,0,.18,.23,77,'#84a1b0','#617888','#3e5666');cube(x-.05,-2.44,0,.28,.28,12,'#919c99','#72796f','#505d5c')}}
xface(6,-2.41,4.65,20,27,'#263f38');xface(6,-2.40,4.65,44,3,'#9bc577');stamp('AISLE RELAY',6.24,-2.39,26,18,'#eef7db');
for(let k=0;k<3;k++){let x=11+k*3.4;xface(x,-2.40,2.93,1,48,'#333e49');for(let j=0;j<11;j++)xface(x+.08,-2.38,2.75,3+j*4,2,'#63737c');xface(x+1,-2.37,.82,51,11,'#ccab66');stamp('0'+(k+1),x+1.08,-2.36,53,9,'#3c403e')}
}
function staffCounter(x,y,guard){
 const key=guard?'security':'desk';
 block(x,y,2.15,1.45);
 add(x,y,x+y+.28,()=>{
  cube(0,0,0,2.15,.15,43,'#82a6b2','#475f70','#364c5d');
  xface(.05,.16,2.05,30,11,guard?'#40576a':'#346561');
  stamp(guard?translate('GATE'):translate('TSD'),.16,.18,32,9,'#f7e1a3');
 },{x,y,w:2.15,d:.15,h:43,key});
 staff.push({x:x+.95,y:y+.65,role:guard?'guard':'admin',angle:Figures.front});
 add(x,y,x+y+2.2,()=>{
  cube(0,.90,0,2.15,.56,15,'#a5b5b6','#536b7a','#394f62');
  cube(1.6,.95,15,.30,.24,6,'#a7daa2','#384f5b','#263745');
  if(!guard)for(let i=0;i<3;i++)cube(.16+i*.33,1.13,15,.19,.22,2,'#b1dba8','#203e49','#243841');
 },{x,y,w:2.15,d:1.46,h:44,key});
}
function checkpoint(){
 staffCounter(-7.7,2.6,true);staffCounter(-4.45,3.1,false);
 for(const y of [3.82,7.02]){
  for(let x=-11;x<-5;x+=1.25)add(x,y,x+y+.6,()=>{
   cube(0,0,0,.10,.10,21,'#adc0bb','#7996a0','#597183');
   for(const h of [8,17])cube(0,0,h,1.25,.06,2,'#9baeb4','#6b8595','#58717e');
  });
 }
 add(-6,4,-1.9,()=>{
  cube(0,0,0,.32,.4,19,'#92b6b9','#52778b','#3c596b');
  cube(.03,.06,19,.24,.24,3,gateOpen?'#93eab0':'#f2a46e','#4d6667','#465459');
  if(!gateOpen)for(let i=0;i<8;i++)cube(.1,.40+i*.32,13,.11,.32,3,i%2?'#d99561':'#f1d7ae','#ab926f','#837564');
 },{x:-6,y:4,w:.32,d:2.9,h:22,key:'security'});
}
function mezzanine(){
 cube(0,deckY,0,deckWidth,maxY+1-deckY,18,'#566c73','#40555e','#334952');
 for(let x=0;x<deckWidth;x++){
  for(let y=deckY;y<=maxY;y++)outline(x,y,1,1,18,'#617980',.025);
  if(!rampLane(x)&& (x%2===0 || x===rampX+rampWidth)){
   const length=Math.min(2,deckWidth-x,x<rampX?rampX-x:2);
   cube(x,deckY,18,.07,.07,10,'#c7a769','#a58b53','#827044');
   cube(x,deckY,27,length,.07,1.5,'#ddbe77','#b69a60','#8f774c');
  }
 }
 for(let n=0;n<8;n++)cube(rampX,deckY-2+n*.25,0,rampWidth,.25,2+n*2,'#858e87','#67797b','#506169');
 floorText(translate('MEZZANINE'),8,31,17,18);
}
function paintGround(){
const colors=layout.floor;
for(let a=-23;a<58;a++)for(let b=-22;b<58;b++){const n=noise(a,b);plate(a,b,1.015,1.015,-1,colors[Math.floor(n*colors.length)]);if((a%3===0)&&b%3===0){line(project(a,b,-.1),project(a+3,b,-.1),'#36444e',1);line(project(a,b,-.1),project(a,b+3,-.1),'#38464f',1)}
if(n>.77)line(project(a+.15,b+.16,-.1),project(a+.47,b+.15,-.1),'#62707a66');if(n<.25){let p=project(a+.4,b+.38);rect(...p,2,1,'#63707b88')}}
const [cx,cy]=layout.cage,[bx,by]=layout.belt;
plate(-11,4,6,3,0,'#52646d');outline(-11,4,6,3,.01,'#bdab7c');
 const bay=receiving;plate(bay.x,bay.y,bay.w,bay.d,0,'#486460');outline(bay.x,bay.y,bay.w,bay.d,.01,'#91a88c');
 mezzanine();
 const footprints=shelves.map(s=>[s.x-.23,s.y-.23,6.59,1.55]);
const [beltLeft,beltRight]=[conveyor.start,conveyor.end].sort((a,b)=>a-b);
footprints.push([cx-.25,cy-.25,2.35,1.85],[beltLeft-.71,by-.28,beltRight-beltLeft+1.42,1.63]);
for(const [x,y,w,d] of footprints){const z=deckZ(x,y);plate(x,y,w,d,z,'#414c55');outline(x,y,w,d,z,layout.line,.07)}
plate(conveyor.roomX,by-3.1,sorting.w,sorting.d,.02,'#314e5a');
outline(conveyor.roomX,by-3.1,sorting.w,sorting.d,.03,'#78aebd',.09);
for(let x=-20;x<=maxX;x+=1.25){plate(x,layout.lane,.72,.085,0,'#b4beae');plate(x,layout.lane-.15,.75,.025,0,'#65716c')}
for(let i=0;i<7;i++){plate(cx-.24+i*.32,cy+1.6,.15,.24,.05,layout.line);plate(bx-.24+i*.49,by-.5,.24,.18,.05,layout.line)}
for(const x of [1.7,10.4]){poly([[0,.16],[.6,.16],[.6,0],[1,.36],[.6,.72],[.6,.55],[0,.55]].map(([a,b])=>project(x+a,layout.lane-.7+b,.05)),'#98a39e')}
floorText(translate('SORTING CENTER'),conveyor.roomX+.4,by+4,12);floorText(translate('RECEIVING'),cx-.4,cy+2.3,11);floorText(translate('CONVEYOR'),bx+.12,by+1.9,11);
for(const [x,y] of [[1,7],[10,10.6],[8,14.6],[-3,9.2],[16,6]]){plate(x,y,1.06,.47,0,'#34414b');for(let i=0;i<9;i++)plate(x+.07+i*.115,y+.05,.04,.36,.01,'#65717a')}
for(const o of objects){if(o.region){const r=o.region;plate(r.x+.35,r.y+.08,r.w+.24,r.d+.41,.03,'#303c47')}}
building();
}
let ratio=1,offX=330,offY=30,bg,bgLeft=0,bgTop=0,frameTime=0,target='receive',player={x:6,y:10},path=[],next=null,carried=false,paused=false,hover=null,direction={x:0,y:0};
const media=matchMedia('(prefers-reduced-motion: reduce)');
function resize(){const w=Math.round(canvas.clientWidth),h=Math.round(canvas.clientHeight);if(!w||!h||!conveyor)return;
const pixel=.96;canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
const {left,right,top,bottom}=scene;
 const fit=Math.min(canvas.width/(right-left),canvas.height/(bottom-top));
 ratio=closeView?Math.max(fit,Math.min(1.05,canvas.width/510)):fit;
 bg=document.createElement('canvas');bg.width=Math.ceil(Math.max(canvas.width,(right-left)*ratio));bg.height=Math.ceil(Math.max(canvas.height,(bottom-top)*ratio));
 bgLeft=((left+right)*ratio-bg.width)/2;bgTop=((top+bottom)*ratio-bg.height)/2;
 g=bg.getContext('2d');g.fillStyle='#46525c';g.fillRect(0,0,bg.width,bg.height);g.setTransform(ratio,0,0,ratio,-bgLeft,-bgTop);paintGround();g=screen;
 camera(player.x,player.y);
}
let closeView=true;
function camera(px,py){
 const [x,y]=groundPoint(px+.5,py+.5);
 function offset(size,scene,center){
  return size>=scene?(size-scene)/2:Math.max(size-scene,Math.min(0,size/2-center));
 }
 offX=offset(canvas.width,bg.width,x*ratio-bgLeft)-bgLeft;
 offY=offset(canvas.height,bg.height,(y-20)*ratio-bgTop)-bgTop;
}
const actor={angle:Figures.front,phase:0};
let swivel=0,lookAt=null;
const staff=[];
// Metal roll cage on casters. The same cart appears at receiving and beside the worker.
function drawCage(count){
 const w=1.22,d=.79;for(const x of [.10,.96])for(const y of [.12,.69]){const q=project(x,y,2);rect(q[0]-2,q[1]-1,4,5,'#243039')}
 cube(0,0,5,w,d,3,'#a3b8bf','#637e8a','#536b78');
 for(let i=0;i<count;i++)carton(i%2?.62:.08,.12,8+Math.floor(i/2)*9,.49,.53,9,4+i,i%3===2);
 for(const x of [0,w])for(const y of [0,d])line(project(x,y,7),project(x,y,35),'#b2c6c9',2);
 for(const z of [13,20,27,35]){line(project(0,d,z),project(w,d,z),'#98aeb3');line(project(w,0,z),project(w,d,z),'#859da7')}
 for(let x=.17;x<w;x+=.2)line(project(x,d,7),project(x,d,35),'#92a7af');
 for(let y=.22;y<d;y+=.24)line(project(w,y,7),project(w,y,35),'#8299a2');
 line(project(0,0,35),project(0,d,35),'#c6d4cb',2);line(project(0,0,35),project(w,0,35),'#c6d4cb',2)
}
function setLayout(id){
 layout=layouts.find(m=>m.id===id)||layouts[0];shelves=[];solids.length=0;objects.length=0;
 for(const k of Object.keys(locations))delete locations[k];
 placed=new Set();taken=new Set();shipped=0;cageAtDock=0;parcels=[];
 gateOpen=true;simTime=0;crew=[];staff.length=0;swivel=0;lookAt=null;actor.angle=Figures.front;actor.phase=0;staffParcels=[];path=[];next=null;hover=null;carried=false;target=null;direction={x:0,y:0};
 const [cx,cy]=layout.cage,[bx,by]=layout.belt;
 locations.security={name:'Security',x:-8,y:5,mark:[-7,3.5,47]};
 locations.desk={name:'Scanner desk',x:-3,y:5,mark:[-3.5,4,47]};
 checkpoint();palletStack(-4.4,0.5);
 locations.receive={name:'Cart',x:layout.receive[0],y:layout.receive[1],mark:[cx+.7,cy+.4,39]};
 locations.ship={name:'Conveyor',x:layout.ship[0],y:layout.ship[1],mark:[bx+1.65,by+.5,32]};
 for(const [i,[x,y]] of layout.racks.entries()){
  const id='ABCDEFGHI'[i],s={x,y,id,seed:3+i*9};shelves.push(s);
  for(let n=0;n<3;n++){const code=id+'-0'+(n+1),mx=x+n*2.02+1,my=y+.5;
   locations[code]={name:code,x:Math.floor(mx),y:Math.ceil(y+1.05),mark:[mx,my,82+deckZ(mx,my)]}}
  rack(s)
 }
 block(cx,cy,1.5,1.04);add(cx,cy,cx+cy+1.3,()=>{if(cageAtDock)drawCage(cageAtDock)},{x:cx,y:cy,w:1.5,d:1.04,h:36,key:'receive'});
 layout.pallets.forEach(([x,y])=>palletStack(x,y));belt(bx,by,layout.beltDirection);forklift(...layout.fork);cart(...layout.cart);bollard(cx-.15,cy-.15);bollard(bx-.12,by-.15);
 player={...entrance};
 createCrew();resize()
}
function route(start,x,y,reach=0){
 const key=(a,b)=>a+','+b;
 const queue=[{x:start.x,y:start.y,prev:null}],visited=new Set([key(start.x,start.y)]);
 let found=null,best=null,bestDistance=Infinity;
 for(let i=0;i<queue.length;i++){
  const p=queue[i],dx=p.x-x,dy=p.y-y;
  if(Math.abs(dx)+Math.abs(dy)<=reach){found=p;break}
  const distance=dx*dx+dy*dy;
  if(distance<bestDistance){best=p;bestDistance=distance}
  for(const [sx,sy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=p.x+sx,b=p.y+sy,k=key(a,b);
   if(!visited.has(k)&&!solid(a,b)){visited.add(k);queue.push({x:a,y:b,prev:p})}
  }
 }
 const end=found||(!reach&&best);
 if(!end)return null;
 const out=[];for(let p=end;p.prev;p=p.prev)out.push({x:p.x,y:p.y});
 return out.reverse();
}
function walkTo(x,y,reach=0){
 if(paused)return false;
 lookAt=null;swivel=0;
 const steps=route(next?next.to:player,x,y,reach);
 if(!steps)return false;
 direction={x:0,y:0};path=steps;return true;
}
function createCrew(){
 const tours=[
  ['put',['receive','F-02','H-03']],['pick',['ship','B-02','G-01']],
  ['put',['receive','E-01','C-02']],['pick',['ship','I-02','A-03']]
 ];
 for(const [i,[role,stops]] of tours.entries()){
  const first=locations[stops[1]],start=route({x:-2,y:8},first.x,first.y,1)?.at(-1);
  if(start)crew.push({role,stops,index:1,pos:start,angle:Figures.front,phase:0,steps:[],next:null,wait:600+i*540,loaded:role==='put'});
 }
}
function moveCrew(elapsed){
 simTime+=elapsed;
 for(const n of crew){
  if(n.wait>0){
   const stop=locations[n.stops[n.index]], [x,y]=stop.mark;
   Figures.turn(n,Math.atan2(y-n.pos.y-.5,x-n.pos.x-.5),elapsed);
   n.wait-=elapsed;continue;
  }
  if(!n.next && !n.steps.length){
   n.loaded=n.role==='put'?n.index!==2:n.index!==0;
   n.index=(n.index+1)%n.stops.length;
   const stop=locations[n.stops[n.index]];
   n.steps=route(n.pos,stop.x,stop.y,1)||[];
   if(!n.steps.length){n.wait=1000;continue}
  }
  if(!n.next){n.next=n.steps.shift();n.f=0}
  const walk=Figures.turn(n,Math.atan2(n.next.y-n.pos.y,n.next.x-n.pos.x),elapsed);
  const fraction=Math.min(1-n.f,walk/320);
  n.f+=fraction;n.phase+=fraction*Math.PI*2;
  if(n.f>=1){n.pos=n.next;n.next=null;if(!n.steps.length){
   n.wait=1450;
   if(n.role==='pick'&&n.index===0){staffParcels.push(simTime);n.loaded=false}
  }}
 }
}
function go(){const t=locations[target];return t&&walkTo(t.x,t.y,1)}
function setDirection(x,y){
 direction={x,y};
 if(x||y){lookAt=null;swivel=0;path=[];if(!next&&!paused)beginStep(manualStep(player))}
}
function beginStep(to){
 if(!to)return false;
 next={from:player,to,angle:Math.atan2(to.y-player.y,to.x-player.x),duration:110*Math.hypot(to.x-player.x,to.y-player.y),f:0};
 return true;
}
function manualStep(p){
 const {x,y}=direction;
 const across=x&&!solid(p.x+x,p.y),along=y&&!solid(p.x,p.y+y);
 if(across&&along&&!solid(p.x+x,p.y+y))return {x:p.x+x,y:p.y+y};
 if(across)return {x:p.x+x,y:p.y};
 if(along)return {x:p.x,y:p.y+y};
 return null;
}
function near(){const t=locations[target];return t&&!next&&Math.abs(t.x-player.x)+Math.abs(t.y-player.y)<=1}
function points(p){return {x:p.x+.5,y:p.y+.5}}
function markerPoint(obj){const [x,y]=project(...obj.mark);return [Math.max((45-offX)/ratio,Math.min((canvas.width-45-offX)/ratio,x)),Math.max((24*ratio-offY)/ratio,Math.min((canvas.height-10-offY)/ratio,y))]}
function marker(sx,sy,txt,t,sorting=false){const move=media.matches||sorting?0:Math.round(Math.sin(t/300)*1.7);sy+=move;
 const size=Math.max(11,Math.min(37,9/ratio));g.font='bold '+size+'px monospace';
 const w=Math.round(g.measureText(txt).width)+size*1.8,h=size+9,accent=sorting?'#8fd7f4':'#c1f47e';
 sx=Math.max((5-offX)/ratio+w/2,Math.min((canvas.width-5-offX)/ratio-w/2,sx));
 rect(sx-w/2,sy-h,w,h-3,accent);rect(sx-w/2+1,sy-h+1,w-2,h-5,'#182832');g.fillStyle=accent;g.fillText(txt,sx-w/2+size*.9,sy-7);poly([[sx-4,sy-3],[sx+4,sy-3],[sx,sy+2]],accent);
}
function regionHull({x,y,w,d,h}){
 const z=deckZ(x,y);return [project(x,y,h+z),project(x+w,y,h+z),project(x+w,y,z),project(x+w,y+d,z),project(x,y+d,z),project(x,y+d,h+z)];
}
function paintWorker(x,y,t,behind){
 g.save();g.translate(Math.round(x),Math.round(y));
 if(behind){g.globalAlpha=.82;g.shadowColor='#88dcff';g.shadowBlur=7}else{
  g.fillStyle='#20293088';g.beginPath();g.ellipse(0,0,11,5,0,0,Math.PI*2);g.fill();
 }
 Figures.worker(g,0,0,actor.angle,next&&!media.matches?actor.phase:0,carried,null,media.matches?0:Math.sin(simTime/520)*.32);g.restore();
}
function draw(t){requestAnimationFrame(draw);if(t-frameTime<30||document.hidden||!bg)return;const frameDelta=Math.min(1500,t-frameTime);let delta=frameDelta;frameTime=t;
if(!paused){moveCrew(Math.min(delta,300));while(delta>0){
 if(!next&&!beginStep(path.shift()||manualStep(player))){
  if(swivel)actor.angle=(actor.angle+swivel*delta*.0034)%(Math.PI*2);
  else if(lookAt!==null)Figures.turn(actor,lookAt,delta);
  break;
 }
 delta=Figures.turn(actor,next.angle,delta);
 const left=(1-next.f)*next.duration;
 actor.phase+=Math.min(left,delta)/110*Math.PI;
 if(delta<left){next.f+=delta/next.duration;break}
 delta-=left;player=next.to;next=null;
 if(!path.length&&!manualStep(player))window.dispatchEvent(new Event('warehouse-arrive'));
}}
const px=next?next.from.x+(next.to.x-next.from.x)*next.f:player.x,py=next?next.from.y+(next.to.y-next.from.y)*next.f:player.y;
camera(px,py);screen.setTransform(1,0,0,1,0,0);screen.fillStyle=layout.floor[0];screen.fillRect(0,0,canvas.width,canvas.height);screen.drawImage(bg,Math.round(offX+bgLeft),Math.round(offY+bgTop));g=screen;g.imageSmoothingEnabled=false;g.setTransform(ratio,0,0,ratio,offX,offY);
const obj=locations[target];if(obj){const z=deckZ(obj.x+.5,obj.y+.5);outline(obj.x+.08,obj.y+.08,.84,.84,z+.1,'#bde980',.08);plate(obj.x+.17,obj.y+.17,.67,.67,z+.1,'#bdeb7836')}
if(hover&&!paused&&!solid(hover.x,hover.y))outline(hover.x+.07,hover.y+.07,.85,.85,.1,'#bed5e297',.04);
if(t-flashStart<480&&t>=flashStart){const v=(t-flashStart)/480,sz=.35+v*.9;outline(px+.5-sz/2,py+.5-sz/2,sz,sz,2,'rgba(192,244,121,'+(1-v)+')',.09)}
if(next||path.length){
 const route=[{x:px,y:py},...(next?[next.to]:[]),...path].map(points);
 for(let i=1;i<route.length;i++){
  const a=groundPoint(route[i-1].x,route[i-1].y,.3),b=groundPoint(route[i].x,route[i].y,.3);
  line(a,b,'#182f3b',5);line(a,b,'#9ae8ff',2);
 }
}
const actorDepth=px+py+1.33,[actorX,actorY]=groundPoint(px+.5,py+.5);
const sprites=[...objects,{actor:true,depth:actorDepth}];
function pushCart(x,y,angle,count){
 // Figures use ground pixels. Project the handle along the same heading as the hands.
 const gap=20/(U*Math.SQRT2),cx=x+Math.cos(angle)*gap,cy=y+Math.sin(angle)*gap;
 sprites.push({cage:true,x:cx,y:cy,angle,count,depth:cx+cy+.32});
}
for(const person of staff){
 const dx=px+.5-person.x,dy=py+.5-person.y;
 const gaze=Math.hypot(dx,dy)<6?Math.atan2(dy,dx):Figures.front+.65*Math.sin(simTime/2900+person.x);
 if(!paused)Figures.turn(person,gaze,Math.min(80,frameDelta));
 sprites.push({staff:person,depth:person.x+person.y});
}
for(const n of crew){
 const x=n.pos.x+(n.next?(n.next.x-n.pos.x)*n.f:0),y=n.pos.y+(n.next?(n.next.y-n.pos.y)*n.f:0);
 sprites.push({npc:n,x,y,depth:x+y+1.32});
 if(n.role==='put')pushCart(x+.5,y+.5,n.angle,n.loaded?2:0);
}
if(typeof carried==='number'&&carried>0)pushCart(px+.5,py+.5,actor.angle,carried);
parcels=parcels.filter(start=>t-start<parcelTravel);
staffParcels=staffParcels.filter(start=>simTime-start<parcelTravel);
const transit=[...parcels.map(start=>t-start),...staffParcels.map(start=>simTime-start)];
for(const age of transit){
 const progress=Math.max(0,age/parcelTravel);
 const x=conveyor.start+(conveyor.end-conveyor.start)*progress,y=conveyor.y+.21;
 sprites.push({parcel:{x:x-.3,y},depth:x+y+.9});
}
const delivered=Math.max(0,shipped-parcels.length);
for(let i=0;i<delivered;i++){
 const x=conveyor.roomX+.27+(i%6)*.60,y=conveyor.y-.99+Math.floor(i/6)%2*.66;
 sprites.push({parcel:{x,y,height:5+Math.floor(i/12)*11},depth:x+y+.9});
}
sprites.sort((a,b)=>a.depth-b.depth);
for(const o of sprites){
 if(o.npc){
  const n=o.npc,[x,y]=groundPoint(o.x+.5,o.y+.5);
  const load=n.role==='put'?(n.loaded?2:0):n.loaded?'open-box':null;
  Figures.worker(g,x,y,n.angle,n.next&&!media.matches?n.phase:0,load,n.role);
 }
 else if(o.staff){
  const n=o.staff,[x,y]=groundPoint(n.x,n.y);
  Figures.worker(g,x,y,n.angle,0,null,n.role,media.matches?0:Math.sin(simTime/620+n.x)*.45);
 }
 else if(o.cage){const [x,y]=groundPoint(o.x,o.y);Figures.cage(g,x,y,o.angle,o.count)}
 else if(o.parcel){const {x,y,height=21}=o.parcel;carton(x,y,height,.55,.61,11,10,true)}
 else if(o.actor)paintWorker(actorX,actorY,t,false);
 else{const [x,y]=groundPoint(o.x,o.y);g.drawImage(o.spr,Math.round(x-66),Math.round(y-138))}
}
const behindRack=objects.some(({region,depth})=>{
 if(!region?.rack||depth<=actorDepth)return false;
 const hull=regionHull(region);
 return [[0,-31],[-6,-20],[6,-20],[0,-8]].some(([x,y])=>inside({u:actorX+x,v:actorY+y},hull));
});
if(behindRack)paintWorker(actorX,actorY,t,true);
poly([[actorX-5,actorY-49],[actorX+5,actorY-49],[actorX,actorY-43]],'#91ddff');
const [sortX,sortY]=project(conveyor.end,conveyor.y-.65,45);
if(sortX*ratio+offX>=0&&sortX*ratio+offX<canvas.width)marker(sortX,sortY,translate('SORTING · ')+delivered,t,true);
if(obj){const [sx,sy]=markerPoint(obj);marker(sx,sy,translate(obj.name).toUpperCase(),t)}

}
function pointer(e){const b=canvas.getBoundingClientRect(),u=((e.clientX-b.left)*canvas.width/b.width-offX)/ratio,v=((e.clientY-b.top)*canvas.height/b.height-offY)/ratio;let x=(u/U+v/V)/2,y=(v/V-u/U)/2;const lift=18/(2*V);if(onDeck(x+lift,y+lift)){x+=lift;y+=lift}return {x:Math.floor(x),y:Math.floor(y),u,v}}
function inside(p,pts){let res=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>p.v)!==(b[1]>p.v)&&p.u<(b[0]-a[0])*(p.v-a[1])/(b[1]-a[1])+a[0])res=!res}return res}
let drag=null,ignoreClick=false;
canvas.addEventListener('pointerdown',e=>{
 if(paused||e.button!==0)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};ignoreClick=false;canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove',e=>{
 hover=pointer(e);
 if(paused||drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)<8)return;
 // Invert the isometric projection so the character faces the drag direction.
 ignoreClick=true;path=[];direction={x:0,y:0};swivel=0;lookAt=Math.atan2(dy/V-dx/U,dy/V+dx/U);
});
canvas.addEventListener('lostpointercapture',()=>{drag=null});
canvas.addEventListener('pointerleave',()=>hover=null);
canvas.addEventListener('click',e=>{if(paused||ignoreClick)return;canvas.focus({preventScroll:true});let p=pointer(e);const t=locations[target];if(t){const [cx,cy]=markerPoint(t);if(Math.abs(p.u-cx)<33&&p.v>cy-23&&p.v<cy+5){go();return}}
for(const o of [...objects].sort((a,b)=>b.depth-a.depth)){const r=o.region;if(r&&inside(p,regionHull(r))){const dest=locations[r.key];if(dest){walkTo(dest.x,dest.y,1);return}}}walkTo(p.x,p.y)});
new ResizeObserver(resize).observe(canvas);requestAnimationFrame(draw);
function updateStock(stockIn,stockOut,num,atDock){const changes=new Set([...placed,...stockIn,...taken,...stockOut]);const newIn=new Set(stockIn),newOut=new Set(stockOut);for(const k of changes)if(placed.has(k)===newIn.has(k)&&taken.has(k)===newOut.has(k))changes.delete(k);if(num!==shipped)changes.add('ship');if(atDock!==cageAtDock)changes.add('receive');cageAtDock=atDock;placed=newIn;taken=newOut;shipped=num;for(const o of objects)if(o.region&&changes.has(o.region.key))o.repaint()}
return {locations,go,toggleZoom(){closeView=!closeView;resize();return closeView},zoomed:()=>closeView,
 setAccess(open){if(gateOpen!==open){gateOpen=open;objects.find(o=>o.region?.key==='security'&&o.x===-6)?.repaint()}},
 setDirection,setSwivel(value){swivel=value;if(value){lookAt=null;path=[];direction={x:0,y:0}}},near,walkTo,setLayout,updateStock,refreshLabels(){for(const o of objects)if(o.region?.key==='desk'||o.region?.key==='security')o.repaint();resize()},dispatch(){parcels.push(performance.now())},scan(){flashStart=performance.now()},moving(){return !!next||path.length>0},pause:v=>{paused=v},setTarget(k,load){if(k!==target)path=[];target=k;carried=load},position(){return {...player,angle:actor.angle}},restore(p){if(p&&Number.isInteger(p.x)&&Number.isInteger(p.y)){
 const dest=solid(p.x,p.y)?route(player,p.x,p.y)?.at(-1):p;
 if(dest){player={x:dest.x,y:dest.y};if(Number.isFinite(p.angle))actor.angle=p.angle;path=[];next=null}
}}}
})();
