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
function stamp(txt,x,y,z,size,color,side='x'){const p=project(x,y,z);g.save();g.translate(...p);g.transform(1,side==='x'?.5:-.5,0,1,0,0);g.font='bold '+size+'px monospace';g.fillStyle=color;if(mirrorLettering){g.scale(-1,1);g.textAlign='right'}g.fillText(txt,0,0);g.restore()}
function floorText(txt,x,y,size){g.save();g.translate(...project(x,y,.3));g.transform(1,.5,-.77,.4,0,0);g.font='bold '+size+'px monospace';g.fillStyle='#bac9c1';g.globalAlpha=.63;g.fillText(txt,0,0);g.restore()}
function outline(x,y,w,d,z,color,th=.055){plate(x,y,w,th,z,color);plate(x,y+d-th,w,th,z,color);plate(x,y,th,d,z,color);plate(x+w-th,y,th,d,z,color)}
let layout=layouts[0],shelves=[],mirrorLettering=false,cageAtDock=true,conveyor,parcels=[];
const maxX=20,maxY=18,parcelTravel=4400;
const locations={};
const solids=[],objects=[];
let placed=new Set(),taken=new Set(),shipped=0,flashStart=-2000;
function block(x,y,w,d){solids.push({x,y,w,d})}
function solid(x,y){return x<0||x>maxX||y<0||y>maxY||solids.some(b=>x+.5>b.x&&x+.5<b.x+b.w&&y+.5>b.y&&y+.5<b.y+b.d)}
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
function rack(s){for(let n=0;n<3;n++){const ox=s.x+(s.vertical?0:n*2.02),oy=s.y+(s.vertical?n*2.02:0),w=s.vertical?1.03:2.02,d=s.vertical?2.02:1.03;block(ox,oy,w,d);
add(ox,oy,ox+oy+1.98,()=>{g.save();if(s.vertical){g.scale(-1,1);mirrorLettering=true}const W=2.02,D=1.03,k=s.seed+n*5,cell=s.id+'-0'+(n+1);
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
mirrorLettering=false;g.restore();}, {x:ox,y:oy,w,d,h:79,rack:true,key:s.id+'-0'+(n+1)})}}

function palletStack(x,y,kind){block(x,y,1.85,1.4);add(x,y,x+y+1.65,()=>{pallet(0,0,0,1.85,1.36);carton(.04,.06,5,.86,1.16,19,9,true);carton(.98,.08,5,.8,1.04,17,13);carton(.13,.14,24,.73,.82,15,16);carton(1.03,.18,22,.63,.75,11,5,true)},kind?{x,y,w:1.85,d:1.36,h:41,key:kind}:null)}

function tote(x,y,z,w,d){cube(x,y,z,w,d,14,'#528ad0','#3974b8','#2b5688');plate(x+.08,y+.08,w-.16,d-.16,z+14,'#293e5b');cube(x+.13,y+.1,z+8,w-.25,d-.28,4,'#b19a77','#746547','#675436');for(let j=0;j<3;j++)xface(x+.12+j*.23,y+d,.045,z+2,9,'#5991cb');xface(x+w*.33,y+d+.01,w*.32,z+8,3,'#263e54')}
function belt(x,y,direction){
 const start=x+(direction===1?.6:2.65),end=start+direction*9.2;
 const left=Math.min(start,end)-.52,length=Math.abs(end-start)+1.04;
 const gate=end-direction*2,roomX=direction===1?gate:gate-3.45;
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
 const partition=gate-.1,roomY=y-1.65;
 for(const [offset,depth] of [[0,1.62],[2.75,1.65]]){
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
 palletStack(direction===1?end-.25:end-.73,y+1.55);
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
function paintGround(){
const colors=layout.floor;
for(let a=-23;a<38;a++)for(let b=-22;b<38;b++){const n=noise(a,b);plate(a,b,1.015,1.015,-1,colors[Math.floor(n*colors.length)]);if((a%3===0)&&b%3===0){line(project(a,b,-.1),project(a+3,b,-.1),'#36444e',1);line(project(a,b,-.1),project(a,b+3,-.1),'#38464f',1)}
if(n>.77)line(project(a+.15,b+.16,-.1),project(a+.47,b+.15,-.1),'#62707a66');if(n<.25){let p=project(a+.4,b+.38);rect(...p,2,1,'#63707b88')}}
const [cx,cy]=layout.cage,[bx,by]=layout.belt;
const footprints=shelves.map(s=>[s.x-.23,s.y-.23,s.vertical?1.55:6.59,s.vertical?6.59:1.55]);
const [beltLeft,beltRight]=[conveyor.start,conveyor.end].sort((a,b)=>a-b);
footprints.push([cx-.25,cy-.25,2.35,1.85],[beltLeft-.71,by-.28,beltRight-beltLeft+1.42,1.63]);
for(const [x,y,w,d] of footprints){plate(x,y,w,d,0,'#414c55');outline(x,y,w,d,0,layout.line,.07)}
plate(conveyor.roomX,by-1.65,3.45,4.43,.02,'#314e5a');
outline(conveyor.roomX,by-1.65,3.45,4.43,.03,'#78aebd',.09);
for(let x=-20;x<32;x+=1.25){plate(x,layout.lane,.72,.085,0,'#b4beae');plate(x,layout.lane-.15,.75,.025,0,'#65716c')}
for(let i=0;i<7;i++){plate(cx-.24+i*.32,cy+1.6,.15,.24,.05,layout.line);plate(bx-.24+i*.49,by-.5,.24,.18,.05,layout.line)}
for(const x of [1.7,10.4]){poly([[0,.16],[.6,.16],[.6,0],[1,.36],[.6,.72],[.6,.55],[0,.55]].map(([a,b])=>project(x+a,layout.lane-.7+b,.05)),'#98a39e')}
floorText(translate('RECEIVING'),cx-.4,cy+2.3,11);floorText(translate('CONVEYOR'),bx+.12,by+1.9,11);
for(const [x,y] of [[1,7],[10,10.6],[8,14.6],[-3,9.2],[16,6]]){plate(x,y,1.06,.47,0,'#34414b');for(let i=0;i<9;i++)plate(x+.07+i*.115,y+.05,.04,.36,.01,'#65717a')}
for(const o of objects){if(o.region){const r=o.region;plate(r.x+.35,r.y+.08,r.w+.24,r.d+.41,.03,'#303c47')}}
building();
}
let ratio=1,offX=330,offY=30,bg,frameTime=0,target='receive',player={x:6,y:10},path=[],next=null,carried=false,paused=false,hover=null,direction={x:0,y:0};
const media=matchMedia('(prefers-reduced-motion: reduce)');
function resize(){const w=Math.round(canvas.clientWidth),h=Math.round(canvas.clientHeight);if(!w||!h||!conveyor)return;
const pixel=.96;canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
const [roomX]=project(conveyor.end,conveyor.y+.5);
const left=Math.min(-560,roomX-112),right=Math.max(610,roomX+112);
ratio=Math.min(canvas.width/(right-left),canvas.height/666);
offX=(canvas.width-(left+right)*ratio)/2;offY=(canvas.height-666*ratio)/2+96*ratio;
bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;g=bg.getContext('2d');g.fillStyle='#46525c';g.fillRect(0,0,bg.width,bg.height);g.setTransform(ratio,0,0,ratio,offX,offY);paintGround();g=screen}
function worker(c,a,b,phase,load){const old=g;g=c;const r=(x,y,w,h,col)=>rect(a+x,b+y,w,h,col);
const d=phase?Math.round(Math.sin(phase)*2):0;
r(-6,-7,5,7+d,'#222e3c');r(1,-7,5,7-d,'#202c3b');r(-8,-2+d,7,3,'#151f28');r(1,-2-d,7,3,'#151f28');
r(-6,-14,12,9,'#334f6c');r(-5,-9,4,4,'#456280');r(-8,-24,15,12,'#245888');r(-9,-22,4,9,'#478ebe');r(5,-23,4,9,'#275f90');r(-9,-14,4,4,'#d19d76');r(6,-15,4,4,'#e2ad83');
r(-5,-24,3,12,'#f5ab4e');r(2,-24,3,12,'#ef9440');r(-6,-17,12,2,'#ffdf8d');r(-1,-25,4,3,'#c7906e');r(-5,-32,11,8,'#e8b38a');r(-6,-31,3,6,'#765749');r(2,-30,2,2,'#43434c');r(5,-29,2,3,'#e7a67a');r(-4,-34,11,4,'#236eae');r(-3,-37,8,4,'#408dcc');r(-1,-36,5,1,'#71b5e2');r(-5,-33,15,2,'#25557c');
if(load==='box'||load==='open-box'){r(1,-20,10,8,'#c29261');r(1,-21,10,2,'#e0b383');if(load==='box')r(5,-21,2,5,'#eed4a5');else{r(2,-22,8,2,'#654b3d');r(-1,-23,4,2,'#e3b481');r(10,-23,4,2,'#d8a879')}r(8,-15,3,3,'#e3b284')}
g=old}
function drawAvatar(){const c=document.getElementById('avatar').getContext('2d');c.save();c.scale(1.4,1.4);worker(c,11,40,0,false);c.restore()}
// Metal roll cage on casters. The same cart appears at receiving and beside the worker.
function drawCage(count){
 const w=1.22,d=.79;for(const x of [.10,.96])for(const y of [.12,.69]){const q=project(x,y,2);rect(q[0]-2,q[1]-1,4,5,'#243039')}
 cube(0,0,5,w,d,3,'#a3b8bf','#637e8a','#536b78');
 for(let i=0;i<3;i++){if(i>=count)break;const a=[.08,.62,.16][i],z=i===2?20:8;carton(a,.12,z,.49,.53,12,4+i,i===2)}
 for(const x of [0,w])for(const y of [0,d])line(project(x,y,7),project(x,y,35),'#b2c6c9',2);
 for(const z of [13,20,27,35]){line(project(0,d,z),project(w,d,z),'#98aeb3');line(project(w,0,z),project(w,d,z),'#859da7')}
 for(let x=.17;x<w;x+=.2)line(project(x,d,7),project(x,d,35),'#92a7af');
 for(let y=.22;y<d;y+=.24)line(project(w,y,7),project(w,y,35),'#8299a2');
 line(project(0,0,35),project(0,d,35),'#c6d4cb',2);line(project(0,0,35),project(w,0,35),'#c6d4cb',2)
}
function setLayout(id){
 layout=layouts.find(m=>m.id===id)||layouts[0];shelves=[];solids.length=0;objects.length=0;
 for(const k of Object.keys(locations))delete locations[k];
 placed=new Set();taken=new Set();shipped=0;cageAtDock=true;parcels=[];
 path=[];next=null;hover=null;carried=false;target=null;direction={x:0,y:0};
 const [cx,cy]=layout.cage,[bx,by]=layout.belt;
 locations.receive={name:'Cart',x:layout.receive[0],y:layout.receive[1],mark:[cx+.7,cy+.4,39]};
 locations.ship={name:'Conveyor',x:layout.ship[0],y:layout.ship[1],mark:[bx+1.65,by+.5,32]};
 for(const [i,[x,y,vertical]] of layout.racks.entries()){
  const id='ABCDEFG'[i],s={x,y,vertical,id,seed:3+i*9};shelves.push(s);
  if(i<5)for(let n=0;n<3;n++){const code=id+'-0'+(n+1),mx=x+(vertical?.5:n*2.02+1),my=y+(vertical?n*2.02+1:.5);
   locations[code]={name:code,x:vertical?Math.ceil(x+1.05):Math.floor(mx),y:vertical?Math.floor(my):Math.ceil(y+1.05),mark:[mx,my,82]}}
  rack(s)
 }
 block(cx,cy,1.5,1.04);add(cx,cy,cx+cy+1.3,()=>{if(cageAtDock)drawCage(3)},{x:cx,y:cy,w:1.5,d:1.04,h:36,key:'receive'});
 layout.pallets.forEach(([x,y])=>palletStack(x,y));belt(bx,by,layout.beltDirection);forklift(...layout.fork);cart(...layout.cart);bollard(cx-.15,cy-.15);bollard(bx-.12,by-.15);
 player={x:layout.receive[0],y:layout.receive[1]};resize()
}
function nearest(x,y){let best=null,dist=Infinity;for(let i=0;i<=maxX;i++)for(let j=0;j<=maxY;j++){if(solid(i,j))continue;let d=(i-x)**2+(j-y)**2;if(d<dist){best={x:i,y:j};dist=d}}return best}
function walkTo(x,y){if(paused)return false;const start=next?next.to:player;const end=nearest(x,y);if(!end)return false;const key=(a,b)=>a+','+b;
let queue=[{x:start.x,y:start.y,prev:null}],visited=new Set([key(start.x,start.y)]),found=null;
for(let i=0;i<queue.length;i++){const p=queue[i];if(p.x===end.x&&p.y===end.y){found=p;break}for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=p.x+dx,b=p.y+dy,k=key(a,b);if(!visited.has(k)&&!solid(a,b)){visited.add(k);queue.push({x:a,y:b,prev:p})}}}
if(!found)return false;let out=[];for(let p=found;p.prev;p=p.prev)out.push({x:p.x,y:p.y});direction={x:0,y:0};path=out.reverse();return true}
function go(){const t=locations[target];return t&&walkTo(t.x,t.y)}
function setDirection(x,y){
 direction={x,y};
 if(x||y){path=[];if(!next&&!paused)beginStep(manualStep(player))}
}
function beginStep(to){
 if(!to)return false;
 next={from:player,to,duration:110*Math.hypot(to.x-player.x,to.y-player.y),f:0};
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
 return [project(x,y,h),project(x+w,y,h),project(x+w,y,0),project(x+w,y+d,0),project(x,y+d,0),project(x,y+d,h)];
}
function paintWorker(x,y,t,behind){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(1.09,1.09);
 if(behind){g.globalAlpha=.82;g.shadowColor='#88dcff';g.shadowBlur=7}else{
  g.fillStyle='#20293088';g.beginPath();g.ellipse(0,0,11,5,0,0,Math.PI*2);g.fill();
 }
 worker(g,0,0,next&&!media.matches?t/60:0,carried);g.restore();
}
function draw(t){requestAnimationFrame(draw);if(t-frameTime<30||document.hidden||!bg)return;let delta=Math.min(1500,t-frameTime);frameTime=t;
if(!paused){while(delta>0){
 if(!next&&!beginStep(path.shift()||manualStep(player)))break;
 const left=(1-next.f)*next.duration;
 if(delta<left){next.f+=delta/next.duration;break}
 delta-=left;player=next.to;next=null;
 if(!path.length&&!manualStep(player))window.dispatchEvent(new Event('warehouse-arrive'));
}}
const px=next?next.from.x+(next.to.x-next.from.x)*next.f:player.x,py=next?next.from.y+(next.to.y-next.from.y)*next.f:player.y;
screen.setTransform(1,0,0,1,0,0);screen.drawImage(bg,0,0);g=screen;g.imageSmoothingEnabled=false;g.setTransform(ratio,0,0,ratio,offX,offY);
const obj=locations[target];if(obj){outline(obj.x+.08,obj.y+.08,.84,.84,.1,'#bde980',.08);plate(obj.x+.17,obj.y+.17,.67,.67,.1,'#bdeb7836')}
if(hover&&!paused&&!solid(hover.x,hover.y))outline(hover.x+.07,hover.y+.07,.85,.85,.1,'#bed5e297',.04);
if(t-flashStart<480&&t>=flashStart){const v=(t-flashStart)/480,sz=.35+v*.9;outline(px+.5-sz/2,py+.5-sz/2,sz,sz,2,'rgba(192,244,121,'+(1-v)+')',.09)}
if(next||path.length){
 const route=[{x:px,y:py},...(next?[next.to]:[]),...path].map(points);
 for(let i=1;i<route.length;i++){
  const a=project(route[i-1].x,route[i-1].y,.3),b=project(route[i].x,route[i].y,.3);
  line(a,b,'#182f3b',5);line(a,b,'#9ae8ff',2);
 }
}
const actorDepth=px+py+1.33,[actorX,actorY]=project(px+.5,py+.5);
const sprites=[...objects,{actor:true,depth:actorDepth}];
if(typeof carried==='number'&&carried>0)sprites.push({cage:true,depth:px+py+1.67});
parcels=parcels.filter(start=>t-start<parcelTravel);
for(const start of parcels){
 const progress=Math.max(0,(t-start)/parcelTravel);
 const x=conveyor.start+(conveyor.end-conveyor.start)*progress,y=conveyor.y+.21;
 sprites.push({parcel:{x:x-.3,y},depth:x+y+.9});
}
const delivered=Math.max(0,shipped-parcels.length);
for(let i=0;i<delivered;i++){
 const x=conveyor.end+(i-1)*.57-.25,y=conveyor.y-.72;
 sprites.push({parcel:{x,y,stored:true},depth:x+y+.9});
}
sprites.sort((a,b)=>a.depth-b.depth);
for(const o of sprites){
 if(o.cage){const [x,y]=project(px+1,py+.2);g.save();g.translate(x,y);g.scale(.75,.75);drawCage(carried);g.restore()}
 else if(o.parcel){const {x,y,stored}=o.parcel;carton(x,y,stored?5:21,.55,.61,11,10,true)}
 else if(o.actor)paintWorker(actorX,actorY,t,false);
 else{const [x,y]=project(o.x,o.y);g.drawImage(o.spr,Math.round(x-66),Math.round(y-138))}
}
const behindRack=objects.some(({region,depth})=>{
 if(!region?.rack||depth<=actorDepth)return false;
 const hull=regionHull(region);
 return [[0,-31],[-6,-20],[6,-20],[0,-8]].some(([x,y])=>inside({u:actorX+x,v:actorY+y},hull));
});
if(behindRack)paintWorker(actorX,actorY,t,true);
poly([[actorX-5,actorY-49],[actorX+5,actorY-49],[actorX,actorY-43]],'#91ddff');
const [sortX,sortY]=project(conveyor.end,conveyor.y-.65,45);
marker(sortX,sortY,translate('SORTING · ')+delivered,t,true);
if(obj){const [sx,sy]=markerPoint(obj);marker(sx,sy,translate(obj.name).toUpperCase(),t)}

}
function pointer(e){const b=canvas.getBoundingClientRect(),u=((e.clientX-b.left)*canvas.width/b.width-offX)/ratio,v=((e.clientY-b.top)*canvas.height/b.height-offY)/ratio;const x=Math.floor((u/U+v/V)/2),y=Math.floor((v/V-u/U)/2);return {x,y,u,v}}
function inside(p,pts){let res=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>p.v)!==(b[1]>p.v)&&p.u<(b[0]-a[0])*(p.v-a[1])/(b[1]-a[1])+a[0])res=!res}return res}
canvas.addEventListener('pointermove',e=>hover=pointer(e));canvas.addEventListener('pointerleave',()=>hover=null);
canvas.addEventListener('click',e=>{if(paused)return;canvas.focus({preventScroll:true});let p=pointer(e);const t=locations[target];if(t){const [cx,cy]=markerPoint(t);if(Math.abs(p.u-cx)<33&&p.v>cy-23&&p.v<cy+5){go();return}}
for(const o of [...objects].sort((a,b)=>b.depth-a.depth)){const r=o.region;if(r&&inside(p,regionHull(r))){const dest=locations[r.key];if(dest){walkTo(dest.x,dest.y);return}}}walkTo(p.x,p.y)});
new ResizeObserver(resize).observe(canvas);drawAvatar();requestAnimationFrame(draw);
function updateStock(stockIn,stockOut,num,atDock){const changes=new Set([...placed,...stockIn,...taken,...stockOut]);const newIn=new Set(stockIn),newOut=new Set(stockOut);for(const k of changes)if(placed.has(k)===newIn.has(k)&&taken.has(k)===newOut.has(k))changes.delete(k);if(num!==shipped)changes.add('ship');if(atDock!==cageAtDock)changes.add('receive');cageAtDock=atDock;placed=newIn;taken=newOut;shipped=num;for(const o of objects)if(o.region&&changes.has(o.region.key))o.repaint()}
return {locations,go,setDirection,near,walkTo,setLayout,updateStock,refreshLabels:resize,dispatch(){parcels.push(performance.now())},scan(){flashStart=performance.now()},moving(){return !!next||path.length>0},pause:v=>{paused=v},setTarget(k,load){if(k!==target)path=[];target=k;carried=load},position(){return {...player}},restore(p){if(p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&!solid(p.x,p.y)){player={x:p.x,y:p.y};path=[];next=null}}}
})();
