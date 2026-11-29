'use strict';
const floorPlan = {
 maxX:35, maxY:37, deckY:25, deckWidth:33, rampX:10, rampWidth:5,
 receiving:{x:-5,y:1.4,w:9,d:13}, sorting:{w:7.35,d:7.6}
};
const mezzanineRacks = [[3,27],[20,27],[3,34],[20,34]];
const entrance = {x:-10,y:5};
const layouts = [
  {
    id:'central', name:'Central Depot', note:'Wide aisles, with receiving on the left and the conveyor on the right.',
    accent:'#a6caff', rail:'#e79d50', railLight:'#ffc278', line:'#c6a05c',
    floor:['#47525d','#48535e','#44505b','#49545f','#46525e','#4a5560'],
    racks:[[6,4],[19,4],[6,12],[19,10],[7,20],...mezzanineRacks],
    cage:[-.5,10], receive:[0,12], belt:[17.5,16], ship:[19,15], lane:9, beltDirection:1,
    pallets:[[1,2],[1,5],[3,16],[26,1],[30,1]],fork:[4,16],cart:[26,10]
  },
  {
    id:'north',name:'North Depot',note:'Two long rack aisles lead to the western sorting wing.',
    accent:'#8fe0d4',rail:'#479c9a',railLight:'#9cd5c5',line:'#84c1ac',
    floor:['#405456','#465b5c','#435658','#475c5e','#425558','#495f60'],
    racks:[[6,3],[18,3],[8,10],[22,11],[19,20],...mezzanineRacks],
    cage:[-.5,10], receive:[0,12], belt:[12.5,17], ship:[15,16],lane:12.5, beltDirection:-1,
    pallets:[[1,2],[1,6],[28,2],[31,2],[29,20]],fork:[24,6],cart:[12,13]
  },
  {
    id:'transit',name:'Transit Hub',note:'A center aisle connects the bays. The conveyor is by the far doors.',
    accent:'#edb78d',rail:'#c97860',railLight:'#efae7d',line:'#d6ac75',
    floor:['#544e4f','#5b5555','#564e50','#585254','#544f52','#5d5655'],
    racks:[[5,5],[5,13],[17,12],[25,18],[8,20],...mezzanineRacks],
    cage:[-.5,10], receive:[0,12],belt:[17,5],ship:[18,6],lane:9.1, beltDirection:1,
    pallets:[[1,2],[1,6],[22,1],[25,1],[2,16]],fork:[15,17],cart:[16,8]
  }
];
