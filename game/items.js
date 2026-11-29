'use strict';
const Goods=[
 ['Wireless Headphones','481 205','A-02','phones','#81a9f2'],
 ['Insulated Mug','620 417','C-03','mug','#78ccb4'],
 ['Desk Lamp','915 038','B-01','lamp','#eeb45d'],
 ['Hardcover Book','372 184','C-01','book','#d88571'],
 ['Gaming Mouse','704 392','B-03','mouse','#9d9ae8'],
 ['Lunch Box','158 364','A-03','lunch','#79bc89'],
 ['Power Bank','517 284','B-02','power','#82b7d8'],
 ['Planner','392 145','C-02','book','#ac94d4'],
 ['Pencil Set','640 572','A-01','pens','#d4aa77'],
 ['Wired Headphones','481 250',null,'phones','#e8a47e'],
 ['Travel Mug','620 471',null,'mug','#83a8e0'],
 ['Office Mouse','704 329',null,'mouse','#89b5b8'],
 ['Dotted Notebook','392 154',null,'book','#7fb8a7'],
 ['USB-C Cable','472 610','D-01','cable','#8ac7e7'],
 ['Sports Bottle','658 214','D-02','bottle','#6ed3ad'],
 ['Oven Mitt Set','538 706','D-03','lunch','#d88d88'],
 ['Instant Camera','731 405','E-01','camera','#e6ad7e'],
 ['Screwdriver Set','812 036','E-02','tools','#e7b75c'],
 ['Folding Umbrella','369 185','E-03','umbrella','#a4abe9'],
 ['Portable Speaker','476 239','D-01','speaker','#d783a7'],
 ['Bento Container','531 064','D-03','lunch','#a8cc75'],
 ['Electrical Tape','810 315','D-02','cable','#e4a05f'],
 ['Sketchbook','395 426','E-01','book','#d2ac76'],
 ['Camp Canteen','658 241','E-03','bottle','#80b9db'],
 ['Ruler Set','819 527','E-02','tools','#ae9cdd'],
 ['Travel Speaker','476 304','F-01','speaker','#f2a88b'],
 ['Reading Light','915 136','F-02','lamp','#93bea6'],
 ['Drawing Pencils','640 821','F-03','pens','#aea0e3'],
 ['Water Flask','658 319','G-01','bottle','#91bbdb'],
 ['Field Journal','392 481','G-02','book','#d7af86'],
 ['Pocket Camera','731 582','G-03','camera','#a4ceb7'],
 ['Compact Charger','517 963','H-01','power','#e7ae67'],
 ['Tea Mug','620 932','H-02','mug','#d69aaf'],
 ['Precision Tools','812 512','H-03','tools','#afcab7'],
 ['Rain Umbrella','369 428','I-01','umbrella','#94a3d2'],
 ['Picnic Box','158 614','I-02','lunch','#d3b675'],
 ['Audio Cable','472 814','I-03','cable','#c7a7c7']
].map(([name,sku,cell,shape,color],id)=>({id,name,sku,cell,shape,color}));
const Orders=[[3,4],[5,6],[7,8]];
const expandedOrders=[[13,16],[14,17],[15,18]];
const baseStock={
 'F-01':[25,3,10], 'F-02':[26,2,6], 'F-03':[27,8,3],
 'G-01':[28,14,23], 'G-02':[29,7,22], 'G-03':[30,16,8],
 'H-01':[31,6,13], 'H-02':[32,1,10], 'H-03':[33,17,24],
 'I-01':[34,18,28], 'I-02':[35,5,20], 'I-03':[36,13,19],
 'A-01':[8,12,1,5],'A-02':[9,6,3],'A-03':[5,1,10,8],
 'B-01':[8,9,4],'B-02':[6,11,5,7],'B-03':[4,11,2,0],
 'C-01':[3,7,12,2],'C-02':[7,12,3,10],'C-03':[10,5,6],
 'D-01':[13,6,9,11,21],'D-02':[14,1,10,12,18],'D-03':[15,5,8,2,24],
 'E-01':[16,0,3,11,19],'E-02':[17,8,6,2,13],'E-03':[18,10,5,7,14]
};
// The same article artwork is printed on the TSD and shown on the shelf.
function drawItem(canvas,item){
 const c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);
 c.save();c.scale(canvas.width/48,canvas.height/48);
 const dark='#24303b',mid='#485764',light='#e4e1cc';
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 rect(9,39,31,2,'#18212c55');
 const a=item.color;
 switch(item.shape){
 case 'pass':
  rect(6,10,36,27,mid);rect(7,11,34,6,a);rect(9,19,10,13,'#b4c8d0');rect(12,21,4,4,dark);rect(10,26,8,4,mid);rect(22,21,15,2,light);rect(22,26,11,2,light);break;
 case 'scanner':
  rect(13,5,23,37,dark);rect(15,8,19,17,a);rect(18,12,13,2,mid);rect(18,17,8,2,mid);for(let y=29;y<39;y+=4)for(let x=17;x<33;x+=5)rect(x,y,3,2,light);break;
 case 'cable':
  c.strokeStyle=dark;c.lineWidth=7;c.beginPath();c.ellipse(22,25,11,10,0,0,Math.PI*2);c.stroke();
  c.strokeStyle=a;c.lineWidth=4;c.stroke();rect(31,25,4,11,a);rect(30,33,6,5,mid);rect(31,38,4,3,light);break;
 case 'bottle':
  rect(18,6,12,5,dark);rect(17,11,14,4,mid);rect(14,15,20,21,a);rect(16,36,16,4,a);rect(17,19,3,15,'#ffffff73');rect(28,22,6,13,'#22304250');break;
 case 'camera':
  rect(9,15,31,22,dark);rect(10,13,29,18,a);rect(13,10,9,5,a);rect(13,16,6,4,light);rect(26,19,10,13,mid);rect(28,21,6,9,'#87c6df');rect(11,32,28,3,light);break;
 case 'tools':
  rect(15,10,18,5,dark);rect(17,12,14,5,light);rect(7,15,34,22,mid);rect(8,16,32,9,a);rect(8,26,32,3,dark);rect(11,22,4,7,light);rect(33,22,4,7,light);break;
 case 'umbrella':
  poly([[9,23],[13,15],[19,10],[28,9],[35,14],[40,22],[31,21],[24,24],[17,21]],a);rect(23,9,2,25,dark);rect(23,33,10,3,dark);rect(30,29,3,5,dark);break;
 case 'speaker':
  rect(11,11,26,27,dark);rect(13,9,22,28,a);rect(15,21,18,14,mid);for(let y=23;y<34;y+=3)rect(17,y,14,1,'#acb6bf');rect(22,13,4,3,light);break;
 case 'phones':
  rect(11,12,5,18,a);rect(16,8,17,5,a);rect(32,12,5,17,a);rect(17,12,14,3,mid);rect(8,24,9,13,dark);rect(10,23,8,12,a);rect(14,25,5,13,mid);rect(30,25,9,13,dark);rect(33,23,6,12,a);rect(29,25,5,13,mid);rect(17,8,13,1,light);break;
 case 'mug':
  rect(12,9,22,5,dark);rect(10,13,26,4,mid);rect(13,18,20,17,a);rect(15,35,16,3,a);rect(15,38,16,2,dark);rect(16,19,3,13,'#ffffff66');rect(27,18,4,17,'#1b384133');rect(15,10,14,2,light);break;
 case 'lamp':
  rect(13,36,22,4,dark);rect(15,34,18,3,a);poly([[20,34],[23,34],[30,21],[27,20]],mid);poly([[28,23],[31,21],[23,12],[20,14]],a);rect(19,10,6,5,mid);poly([[16,12],[21,15],[20,20],[10,26],[7,22],[11,17]],a);poly([[8,23],[10,26],[20,20],[18,19]],light);rect(27,20,4,4,dark);break;
 case 'book':
  poly([[9,14],[30,8],[40,13],[40,34],[17,41],[9,36]],dark);poly([[11,33],[31,27],[39,31],[17,38]],light);poly([[9,12],[31,6],[40,11],[18,18]],a);poly([[18,18],[40,11],[40,31],[18,38]],a);poly([[9,12],[18,18],[18,38],[9,32]],mid);poly([[21,21],[34,17],[34,19],[21,23]],light);poly([[21,25],[30,22],[30,23],[21,26]],light);break;
 case 'mouse':
  rect(21,8,8,3,mid);rect(19,11,4,6,mid);rect(14,21,22,12,dark);rect(16,16,18,18,a);rect(18,34,14,4,a);rect(20,38,10,2,mid);rect(24,16,2,10,dark);rect(23,18,4,5,light);rect(17,26,15,2,mid);rect(16,20,2,4,'#ffffff66');break;
 case 'lunch':
  poly([[6,18],[24,11],[42,17],[42,31],[24,38],[6,31]],mid);poly([[6,20],[24,26],[24,36],[6,29]],a);poly([[24,26],[42,19],[42,29],[24,36]],'#508878');poly([[5,17],[24,10],[43,16],[24,24]],a);poly([[5,17],[24,24],[24,27],[5,20]],light);poly([[24,24],[43,16],[43,19],[24,27]],mid);rect(13,23,4,5,dark);rect(31,22,4,5,dark);break;
 case 'power':
  poly([[11,14],[26,8],[37,13],[37,34],[22,41],[11,35]],mid);poly([[11,13],[26,7],[37,13],[22,20]],light);poly([[22,20],[37,13],[37,34],[22,40]],a);poly([[11,13],[22,20],[22,40],[11,34]],'#6589a7');rect(22,12,6,2,dark);poly([[30,20],[25,28],[29,27],[27,32],[34,23],[30,24]],'#f1df95');break;
 case 'pens':
  for(const [i,col] of ['#e7b66c','#82b6d8','#d87975','#9cc88b'].entries()){const x=12+i*6,y=11+i%2*3;rect(x,y,4,24,col);poly([[x,y],[x+2,y-6],[x+4,y]],light);rect(x+1,y-5,2,2,dark)}
  rect(10,24,27,15,a);rect(10,25,27,3,mid);rect(15,31,16,3,light);break;
 case 'open-box':
  poly([[8,21],[23,14],[39,21],[24,29]],'#76533d');poly([[9,21],[24,28],[24,41],[9,34]],'#be9465');poly([[24,28],[39,21],[39,34],[24,41]],'#966d50');poly([[9,21],[24,28],[18,32],[3,25]],'#deba86');poly([[24,28],[39,21],[45,25],[30,32]],'#cfab79');poly([[9,21],[23,14],[20,9],[6,16]],'#d6aa74');poly([[23,14],[39,21],[42,16],[27,9]],'#e0b989');rect(20,18,7,5,'#86aeb9');break;
 case 'box':
  poly([[5,18],[24,9],[43,18],[43,33],[24,42],[5,32]],'#9d704d');poly([[5,18],[24,26],[43,18],[24,9]],'#dfb981');poly([[5,18],[24,26],[24,42],[5,32]],'#be9465');poly([[13,14],[17,12],[36,21],[32,23]],'#f1d19f');rect(10,26,6,4,light);break;
 case 'cage':
  rect(7,9,33,28,mid);rect(9,11,29,23,'#303d45');rect(12,20,10,12,'#c59864');rect(22,15,10,17,'#c79975');rect(15,19,4,4,'#f1ce8c');rect(25,15,3,6,'#efd198');for(let x=9;x<40;x+=6)rect(x,9,2,27,'#a4b8bc');for(let y=10;y<36;y+=7)rect(8,y,31,1,'#a4b8bc');rect(7,35,33,3,'#7fa2af');rect(10,38,5,4,dark);rect(32,38,5,4,dark);break;
 }
 c.restore();
}
const cageItem={shape:'cage',color:'#a4b8bc'},boxItem={shape:'box',color:'#d8b181'},openBoxItem={shape:'open-box',color:'#d8b181'};
