'use strict';
// Model dimensions are pixels on the horizontal plane. Height stays vertical as the model turns.
const Figures = (() => {
 const front = Math.PI / 4;
 const vest = {guard:'#aab6c4',admin:'#91d5ba',pick:'#e6a3c7',put:'#e6c361'};
 const shades = new Map();
 function palette(color){
  if(!shades.has(color)){
   const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
   shades.set(color,[.67,.85,1].map(k=>'rgb('+rgb.map(v=>Math.round(v*k)).join(',')+')'));
  }
  return shades.get(color);
 }
 function model(ctx,x,y,angle){
  const across=Math.cos(angle-front),side=Math.sin(angle-front);
  // Local coordinates are forward, right, and up. The camera looks down at the floor.
  const depth=(f,r)=>f*across+r*side;
  const point=(f,r,z)=>[x-side*f+across*r,y+depth(f,r)*.5-z];
  const parts=[];
  function block(f,r,z,length,width,height,color){
   parts.push({f,r,z,l:length/2,w:width/2,h:height,color,order:depth(f,r)+(z+height/2)*.5});
  }
  function face(points,color){
   ctx.fillStyle=color;ctx.beginPath();
   points.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v));ctx.closePath();ctx.fill();
  }
  function paint(){
   parts.sort((a,b)=>a.order-b.order);
   for(const {f,r,z,l,w,h,color} of parts){
    const a=f-l,b=f+l,c=r-w,d=r+w,top=z+h;
    const end=across>=0?b:a,edge=side>=0?d:c;
    const [dark,mid,light]=palette(color);
    face([point(end,c,z),point(end,d,z),point(end,d,top),point(end,c,top)],across>=0?mid:dark);
    face([point(a,edge,z),point(b,edge,z),point(b,edge,top),point(a,edge,top)],side>=0?dark:mid);
    face([point(a,c,top),point(b,c,top),point(b,d,top),point(a,d,top)],light);
   }
  }
  return {block,paint};
 }
 function worker(ctx,x,y,angle,phase,load,role,idle=0){
  const m=model(ctx,x,y,angle),add=m.block;
  const stride=Math.sin(phase),lift=Math.abs(stride)*.7+idle;
  const pushing=typeof load==='number',boxed=load==='box'||load==='open-box';
  const trim=vest[role]||'#ffae50';
  for(const sign of [-1,1]){
   const step=sign*stride,foot=step*3.8,up=Math.max(0,step)*1.8;
   add(foot+1,sign*3,up,6.5,4.1,3.1,'#283340');
   add(foot*.65,sign*3,2+up,4.1,3.9,6,'#354c62');
   add(foot*.22,sign*3,7+lift,4.5,4.4,6,'#486580');
  }
  add(0,0,12+lift,6.8,11,3,'#374959');
  add(0,0,15+lift,7.5,12,10,'#3776a3');
  for(const sign of [-1,1]){
   add(0,sign*3.6,16+lift,8,1.8,9.2,trim);
   const reach=pushing?9.4:boxed?6:-sign*stride*3.1;
   add(reach*.26,sign*6.8,18+lift,4,3.4,6,'#4384ad');
   add(reach*.73,sign*6.8,16+lift,Math.max(3.1,Math.abs(reach)*.7),3,3.8,'#397297');
   add(reach,sign*6.8,15.8+lift,3.1,3.1,3.6,'#eab68f');
  }
  add(0,0,17.3+lift,7.9,12.4,1.6,'#e7dbaa');
  add(0,0,25+lift,4.4,5,3,'#c69270');
  add(0,0,27+lift,7.7,8.3,6.8,'#e4b18a');
  add(-3.7,0,28.7+lift,1.1,8.4,4.8,'#705647');
  for(const sign of [-1,1])add(3.9,sign*2.2,30.5+lift,1,1.3,1.2,'#41414a');
  add(4.25,0,29+lift,1.8,2.3,1.6,'#d7a17d');
  add(0,0,33.4+lift,8.5,9.3,3.1,role?trim:'#4c9ac4');
  add(3,0,33.2+lift,8.3,9.6,1,'#416683');
  if(boxed){
   add(7.4,0,13+lift,7,11,8,'#c79d70');
   add(7.4,0,21+lift,7.1,load==='box'?2.1:8.6,.6,load==='box'?'#ead2aa':'#705744');
  }
  m.paint();
 }
 function cage(ctx,x,y,angle,count){
  const m=model(ctx,x,y,angle),add=m.block;
  for(const f of [-8,8])for(const r of [-6,6])add(f,r,.4,3,2.5,3.5,'#394654');
  add(0,0,4,21,16,2,'#869ea4');
  for(let i=0;i<count;i++){
   const f=i%2?4.8:-4.8,r=Math.floor(i/2)%2?3.7:-3.7,z=6+Math.floor(i/4)*5.8;
   add(f,r,z,8.5,6.8,5.8,'#cfa77c');add(f,r,z+5.8,1.5,6.8,.4,'#ebc898');
  }
  for(const f of [-10,10])for(const r of [-7.5,7.5])add(f,r,5,1.1,1.1,15,'#a5babe');
  for(const r of [-7.5,7.5]){
   for(const z of [9,14,19])add(0,r,z,20,.75,.8,'#a5babe');
   for(const f of [-5,0,5])add(f,r,6,.7,.7,13,'#8da7ac');
  }
  for(const f of [-10,10])for(const z of [9,14,19])add(f,0,z,.9,15,.9,'#aac1c3');
  add(-10.5,0,17.5,1.7,16,1.7,'#405b67');
  m.paint();
 }
 // Consume the part of this frame spent turning before advancing the feet and wheels.
 function turn(pose,angle,ms){
  const diff=Math.atan2(Math.sin(angle-pose.angle),Math.cos(angle-pose.angle));
  const required=Math.abs(diff)/.013;
  if(required<=ms){pose.angle=angle;return ms-required}
  pose.angle+=Math.sign(diff)*ms*.013;return 0;
 }
 return {front,worker,cage,turn};
})();
