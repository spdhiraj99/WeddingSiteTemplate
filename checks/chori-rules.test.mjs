import test from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS, PHYSICS, groundSegments, damagedForm, isStomp, chooseStageItems, powerForForm} from '../game/levels.mjs';
test('all courses have reachable gaps and power-up blocks with sufficient travel time',()=>{
 assert.equal(LEVELS.length,3);
 const range=2*PHYSICS.jump/PHYSICS.gravity*PHYSICS.speed;
 for(const level of LEVELS){
  const ground=groundSegments(level);
  assert.equal(ground[0][0],0);assert.equal(ground.at(-1)[1],level.width);
  for(const [a,b] of level.gaps)assert.ok(b-a<range-30);
  assert.ok(level.seconds>level.width/PHYSICS.speed*1.4);
  for(const [,slots] of level.itemSlots)for(const [x,y] of slots){const surface=level.ledges.find(([a,,w])=>x>a&&x<a+w)?.[1]??500;assert.ok(surface-44-(y+32)<PHYSICS.jump**2/(2*PHYSICS.gravity),'Block underside must be reachable');}
  // Reachability is progressive: upper platforms are reached from a lower tier.
  const reached=ground.map(([a,b])=>[a,500,b-a]);let pending=[...level.ledges];
  for(let pass=0;pass<level.ledges.length;pass++)pending=pending.filter(target=>{
    const [x,y,w]=target;const reachable=reached.some(([a,top,aw])=>{const rise=top-y;if(rise>PHYSICS.jump**2/(2*PHYSICS.gravity))return false;const time=(PHYSICS.jump+Math.sqrt(PHYSICS.jump**2-2*PHYSICS.gravity*rise))/PHYSICS.gravity;const gap=Math.max(0,x-(a+aw),a-(x+w));return gap+20<time*PHYSICS.speed;});if(reachable)reached.push(target);return !reachable;
  });assert.equal(pending.length,0,'An upper route has an unreachable platform');
  for(const [x,l,r,y=500] of level.guards)assert.ok(x>=l&&x<=r&&(y===500?ground.some(([a,b])=>l>=a&&r<=b):level.ledges.some(([a,top,w])=>top===y&&l>=a&&r<=a+w)),'Enemy patrol must stay on its surface');

 }
});
test('damage strips one upgrade; only descending top contact is a stomp',()=>{
 assert.deepEqual([0,1,2].map(damagedForm),[0,0,1]);
 assert.equal(isStomp(460,460,200),true);
 assert.equal(isStomp(490,460,200),false);
 assert.equal(isStomp(460,460,-200),false);
});

test('new runs can choose distinct authored pickup layouts',()=>{for(const level of LEVELS){const first=chooseStageItems(level,()=>0),last=chooseStageItems(level,()=>.999);assert.notDeepEqual(first,last);assert.equal(first.length,2);assert.ok(first.every(([, ,kind])=>['laddoo','flower'].includes(kind)));}});

test('small form must grow before receiving flower power',()=>{assert.equal(powerForForm(0),'laddoo');assert.equal(powerForForm(1),'flower');assert.equal(powerForForm(2),'flower');});

test('later stages offer small-form recovery on early upper routes, away from guard patrols',()=>{
 const smallBodyHeight=38*(212*2/3)/160;
 const rise=PHYSICS.jump**2/(2*PHYSICS.gravity);
 for(const level of LEVELS.slice(1)){
  for(const [x,y] of level.itemSlots[0][1]){
   assert.ok(x>=500&&x<=800,'Recovery is earned on an early route, not placed at spawn');
   const surface=level.ledges.find(([a,top,w])=>x>=a+18&&x<=a+w-18&&top>y+32);
   assert.ok(surface,'Recovery block has a supported upper-route landing');
   assert.ok(surface[1]-smallBodyHeight-(y+32)<rise,'Small body can hit underside');
  }
  for(const [,slots] of level.itemSlots)for(const [x,y] of slots){
   const surface=level.ledges.find(([a,top,w])=>x>=a&&x<=a+w&&top>y+32)?.[1]??500;
   for(const [,left,right,guardY=500] of level.guards)if(guardY===surface){
    assert.ok(x<left-65||x>right+65,'Gift collection area must not overlap a guard patrol');
   }
  }
 }
});
test('authored lookouts have clear charge lanes on safe ground; purple ranged role remains',()=>{
 for(const level of LEVELS){
  const lookouts=level.guards.filter(g=>g[4]==='lookout');assert.ok(lookouts.length);
  for(const [,left,right,y] of lookouts){
   assert.equal(y,500);assert.ok(right-left>=120);
   assert.ok(groundSegments(level).some(([a,b])=>left>=a+20&&right<=b-20));
   assert.ok(level.crates.every(([x])=>x+42<left||x>right),'Charge lane must not cross a crate');
  }
  assert.ok(level.guards.every(g=>['guard','lookout','ranged'].includes(g[4]??'guard')));
 }
 assert.ok(LEVELS[2].guards.some(g=>g[4]==='ranged'));
});

test('final-stage ground patrols are not trapped under a low ceiling just after a crate',()=>{
 const level=LEVELS[2],smallHeight=38*(212*2/3)/160;
 const jumpRise=PHYSICS.jump**2/(2*PHYSICS.gravity);
 const jumpRange=2*PHYSICS.jump/PHYSICS.gravity*PHYSICS.speed;
 // A patrol entirely beneath this ceiling leaves no open stomp encounter.
 // Starting a jump on the preceding crate clips the player's head before its apex.
 for(const [x,left,right,y=500] of level.guards){
  if(y!==500)continue;
  const cramped=level.ledges.some(([ledgeX,top,width])=>
   left>=ledgeX&&right<=ledgeX+width&&level.crates.some(([crateX,height])=>
    crateX+42<=left&&left-(crateX+42)<jumpRange&&
    500-height-smallHeight-jumpRise<top+14));
  assert.equal(cramped,false,`Guard at ${x} has no open ground-route stomp approach`);
 }
 assert.equal(level.gaps.length,7);
 assert.ok(level.guards.some(g=>g[4]==='lookout'));
 assert.ok(level.guards.filter(g=>g[4]==='ranged').length>=4);
});
