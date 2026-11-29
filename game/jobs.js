'use strict';

const stockableItems = Goods.filter(item => item.cell).map(item => item.id);
const pickableItems = stockableItems.filter(id => baseStock[Goods[id].cell].includes(id));

function dailyQuota(previous) {
  const choices = Array.from({length:21}, (_, i) => i+10).filter(n => n !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

function makeQueue(kind, quota) {
  const pool = kind === 'put' ? stockableItems : pickableItems;
  return Array.from({length:quota}, () => {
    const items = pool.slice(), count = 1 + Math.floor(Math.random()*5);
    for (let i=0; i<count; i++) {
      const j = i + Math.floor(Math.random()*(items.length-i));
      [items[i],items[j]] = [items[j],items[i]];
    }
    return items.slice(0,count);
  });
}

function shiftDone(s) {
  return (s.plan.put.length===1 ? handledLines(s,'put').length : s.put.done) + s.pick.done;
}
const shiftGoal = s => s.quota ?? 6;
const isComplete = s => shiftDone(s) === shiftGoal(s);
const itemRate = xp => 2 + Math.min(8, Math.floor(xp/1000));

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
  if (!Array.isArray(shift.plan?.put) || !Array.isArray(shift.plan?.pick)) return false;
  if (shift.stage !== undefined) {
    if (!['security','desk','role','work'].includes(shift.stage) || !Number.isInteger(shift.quota) || shift.quota<10 || shift.quota>30) return false;
    for (const kind of ['pick','put']) {
      const required = shift.stage==='work' && shift.mode===kind ? shift.quota : 0;
      if (shift.plan[kind].length!==required) return false;
    }
  } else if (![1,3].includes(shift.plan.put.length) || shift.plan.pick.length!==3) return false;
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
