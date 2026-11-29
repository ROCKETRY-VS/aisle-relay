'use strict';

const stockableItems = Goods.filter(item => item.cell).map(item => item.id);
const pickableItems = stockableItems.filter(id => baseStock[Goods[id].cell].includes(id));

function makePlan(number, mapIndex) {
  let seed = (Math.imul(number, 0x7feb352d) ^ (mapIndex + 1)) >>> 0;
  function shuffle(values) {
    const shuffled = values.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = Math.floor(seed / 0x100000000 * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
  function queue(pool) {
    return shuffle([1,2,3,4,5]).slice(0,3).map(count => shuffle(pool).slice(0,count));
  }
  return {put:queue(stockableItems),pick:queue(pickableItems)};
}

function migrateShift(shift, mapIndex) {
  const expanded = shift.assortment === 'expanded';
  const offset = shift.number - 1 + mapIndex;
  const batch = [0,1,2].map(i => (expanded ? 19 : 0) + (i + offset) % (expanded ? 6 : 3));
  const orders = expanded ? expandedOrders : Orders;
  const stocked = shift.put.done;
  return {
    ...shift,
    plan:{put:[batch],pick:[0,1,2].map(i=>orders[(i+offset)%orders.length].slice())},
    put:{done:stocked===batch.length?1:0,line:stocked===batch.length?0:stocked,loaded:stocked<batch.length&&(stocked>0||shift.put.phase===1)},
    pick:{done:shift.pick.done,line:shift.pick.done===orders.length?0:Math.min(2,shift.pick.phase),sealed:shift.pick.done<orders.length&&shift.pick.phase===3},
  };
}

function jobLines(shift, kind) {
  return shift.plan[kind][shift[kind].done] || [];
}

function handledLines(shift, kind) {
  const progress = shift[kind];
  return shift.plan[kind].slice(0,progress.done).flat().concat(jobLines(shift,kind).slice(0,progress.line));
}

function shelfStock(shift, cell, stocked, picked) {
  const quantities = new Map(baseStock[cell].map(id=>[id,1]));
  const demand = new Map();
  for (const id of shift.plan.pick.flat()) {
    if (Goods[id].cell===cell) demand.set(id,(demand.get(id)||0)+1);
  }
  for (const [id,count] of demand) quantities.set(id,Math.max(quantities.get(id)||0,count));
  for (const id of stocked) if (Goods[id].cell===cell) quantities.set(id,(quantities.get(id)||0)+1);
  for (const id of picked) if (Goods[id].cell===cell) quantities.set(id,(quantities.get(id)||0)-1);
  return [...quantities].filter(([,count])=>count>0).map(([id,count])=>({...Goods[id],count}));
}

function validWorkload(shift) {
  if (!shift.plan || ![1,3].includes(shift.plan.put?.length) || shift.plan.pick?.length!==3) return false;
  if (shift.plan.put.length===1&&shift.plan.put[0]?.length!==3) return false;
  return ['put','pick'].every(kind=>{
    const jobs=shift.plan[kind], progress=shift[kind];
    if (!Array.isArray(jobs)||!jobs.every(job=>Array.isArray(job)&&job.length>=1&&job.length<=5&&new Set(job).size===job.length&&job.every(id=>Number.isInteger(id)&&Goods[id]?.cell))) return false;
    if (!progress||!Number.isInteger(progress.done)||progress.done<0||progress.done>jobs.length||!Number.isInteger(progress.line)||progress.line<0) return false;
    const field=kind==='put'?'loaded':'sealed';
    if (typeof progress[field]!=='boolean') return false;
    if (progress.done===jobs.length) return progress.line===0&&!progress[field];
    const size=jobs[progress.done].length;
    return kind==='put'?progress.line<size&&(progress.line===0||progress.loaded):progress.line<=size&&(!progress.sealed||progress.line===size);
  });
}
