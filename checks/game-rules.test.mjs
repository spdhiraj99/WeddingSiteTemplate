import test from 'node:test';
import assert from 'node:assert/strict';
import {MAP,SPAWNS,openCells,walkable,findPath,center,clearLine,applyStun,roundWinner,roundScore,escapeGoal} from '../game/rules.mjs';
test('every corridor and spawn is reachable; routes never cross a wall',()=>{
  assert.ok(MAP.every(row=>row.length===MAP[0].length));
  for(const spawn of Object.values(SPAWNS))assert.ok(walkable(...spawn));
  for(const target of openCells){
    const path=findPath(SPAWNS.bride,target);assert.ok(path.length,`unreachable ${target}`);
    for(let i=1;i<path.length;i++)assert.equal(Math.abs(path[i][0]-path[i-1][0])+Math.abs(path[i][1]-path[i-1][1]),1);
  }
});
test('stuns cannot be chained during stun or recovery immunity',()=>{
  const actor={stunUntil:0,immuneUntil:0,windup:{ends:1}};
  assert.equal(applyStun(actor,1,1.3),true);assert.equal(actor.windup,null);
  assert.equal(applyStun(actor,1.5),false);assert.equal(applyStun(actor,3),false);
  assert.equal(applyStun(actor,4.6),true);
});
test('range checks cannot attack through hedge walls',()=>{
  assert.equal(clearLine(center([1,1]),center([5,1])),true);
  assert.equal(clearLine(center([1,1]),center([3,3])),false);
});
test('escape targets stay on connected corridors',()=>{
  const start=center(SPAWNS.bride),enemy=center([3,1]);
  const target=escapeGoal(start,[enemy]);assert.ok(walkable(...target));assert.ok(findPath(SPAWNS.bride,target).length);
});
test('both factions and loose-shoe draws resolve symmetrically',()=>{
  assert.equal(roundWinner('bride'),'bride');assert.equal(roundWinner('groom'),'groom');assert.equal(roundWinner(null),'draw');
  const stats={controlSeconds:10,steals:2,stuns:1,catches:1};
  assert.equal(roundScore(stats,true),1285);assert.equal(roundScore({...stats,catches:100},false),0);
});

test('difficulty increases threat without changing player input; AI dash needs a clear corridor',async()=>{
  const {DIFFICULTIES,canDashAt}=await import('../game/rules.mjs');
  assert.ok(DIFFICULTIES.easy.speed<DIFFICULTIES.normal.speed);
  assert.ok(DIFFICULTIES.normal.speed<DIFFICULTIES.hard.speed);
  assert.ok(DIFFICULTIES.hard.dashCooldown<DIFFICULTIES.normal.dashCooldown);
  const actor={...center([1,1]),dashReadyAt:0,stunUntil:0,windup:null};
  assert.equal(canDashAt(actor,center([4,1]),1),true);
  assert.equal(canDashAt({...actor,dashReadyAt:2},center([4,1]),1),false);
  assert.equal(canDashAt({...actor,stunUntil:2},center([4,1]),1),false);
  assert.equal(canDashAt(actor,center([1,2]),1),false);
  assert.equal(canDashAt(actor,center([3,3]),1),false);
  assert.equal(canDashAt({...actor,windup:{}},center([4,1]),1),false);
});

test('cores can be repeatedly stunned without shortening an existing stun',()=>{
  const core={core:true,stunUntil:0,immuneUntil:0,windup:{}};
  assert.equal(applyStun(core,1,2),true);
  assert.equal(applyStun(core,1.2,.5),true);assert.equal(core.stunUntil,3);
  assert.equal(applyStun(core,2.5,2),true);assert.equal(core.stunUntil,4.5);
  assert.equal(core.immuneUntil,0);
});
test('difficulty has exactly two, three and five permanent cores',async()=>{
  const {DIFFICULTIES}=await import('../game/rules.mjs');
  assert.deepEqual(Object.values(DIFFICULTIES).map(d=>d.cores),[2,3,5]);
});

test('crossed waypoints resolve even outside the arrival tolerance',async()=>{
  const {reachedWaypoint}=await import('../game/rules.mjs');
  assert.equal(reachedWaypoint({x:106,y:60,direction:'right'},{x:100,y:60},1),true);
  assert.equal(reachedWaypoint({x:94,y:60,direction:'left'},{x:100,y:60},1),true);
  assert.equal(reachedWaypoint({x:60,y:106,direction:'down'},{x:60,y:100},1),true);
  assert.equal(reachedWaypoint({x:60,y:94,direction:'up'},{x:60,y:100},1),true);
  assert.equal(reachedWaypoint({x:90,y:60,direction:'right'},{x:100,y:60},1),false);
  assert.equal(reachedWaypoint({x:106,y:80,direction:'right'},{x:100,y:60},1),false);
});

test('portrait maze preserves every route and spawn, then restores landscape',async()=>{
  const rules=await import('../game/rules.mjs');
  const original=rules.MAP.slice(), count=rules.openCells.length;
  try {
    rules.configureArena(true);
    assert.ok(rules.HEIGHT>rules.WIDTH);
    assert.equal(rules.openCells.length,count);
    for(const point of [...Object.values(rules.SPAWNS),rules.arenaCell([17,7]),rules.arenaCell([13,3])])assert.ok(rules.walkable(...point));
    for(const point of rules.openCells)assert.ok(rules.findPath(rules.SPAWNS.bride,point).length);
  } finally { rules.configureArena(false); }
  assert.deepEqual(rules.MAP,original);
  assert.ok(rules.WIDTH>rules.HEIGHT);
});
