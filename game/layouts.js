'use strict';
const mezzanineRacks = [[1,20],[11,20],[1,24],[11,24]];
const entrance = {x:-10,y:5};
const layouts = [
  {
    id:'central', name:'Central Depot', note:'Wide aisles, with receiving on the left and the conveyor on the right.',
    accent:'#a6caff', rail:'#e79d50', railLight:'#ffc278', line:'#c6a05c',
    floor:['#47525d','#48535e','#44505b','#49545f','#46525e','#4a5560'],
    racks:[[.65,4.8],[7.5,1.2],[7.8,6.2],[15.8,2.7,true],[1,16.5],...mezzanineRacks],
    cage:[-3.5,7.2], receive:[-2,8], belt:[13.05,12.05], ship:[14,11], lane:9, beltDirection:1,
    pallets:[[1,10.5],[1.3,12.1],[12.7,-.7],[11.5,14.9]],fork:[3.35,14.15],cart:[15,8.7]
  },
  {
    id:'north',name:'North Depot',note:'Two long rack aisles lead to the western sorting wing.',
    accent:'#8fe0d4',rail:'#479c9a',railLight:'#9cd5c5',line:'#84c1ac',
    floor:['#405456','#465b5c','#435658','#475c5e','#425558','#495f60'],
    racks:[[2.1,1.3,true],[7.5,3.15,true],[9.45,9.2],[16.7,1,true],[4.4,15.6],...mezzanineRacks],
    cage:[-3.5,7.2], receive:[-2,8], belt:[3.35,10.15], ship:[5,9],lane:12.5, beltDirection:-1,
    pallets:[[13.25,4.45],[.1,10.5],[11.2,13.2],[5,-.3]],fork:[14.1,6.9],cart:[8.8,12.2]
  },
  {
    id:'transit',name:'Transit Hub',note:'A center aisle connects the bays. The conveyor is by the far doors.',
    accent:'#edb78d',rail:'#c97860',railLight:'#efae7d',line:'#d6ac75',
    floor:['#544e4f','#5b5555','#564e50','#585254','#544f52','#5d5655'],
    racks:[[1.1,6.15],[9.1,6.75,true],[5.5,1.4],[16.25,5.2,true],[5,15.8],...mezzanineRacks],
    cage:[-3.5,7.2], receive:[-2,8],belt:[12.05,2.9],ship:[13,4],lane:9.1, beltDirection:1,
    pallets:[[3.25,12.15],[13.15,11.3],[12.7,-.7],[.4,1.2]],fork:[2.15,10.45],cart:[14.7,6.55]
  }
];
