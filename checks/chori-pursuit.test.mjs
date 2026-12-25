import test from 'node:test';
import assert from 'node:assert/strict';
import {WeddingPursuit,PURSUIT,pursuitSpeed} from '../game/chori-pursuit.mjs';
test('pursuer follows corners in the recorded route, not a diagonal shortcut',()=>{
 const chase=new WeddingPursuit(0,500);chase.record(100,500);chase.record(100,400);chase.record(200,400);chase.advance(.2);
 assert.ok(chase.x>0&&chase.x<100);assert.equal(chase.y,500);
 for(let i=0;i<100;i++)chase.advance(.02);
 assert.ok(chase.x>=100);assert.equal(chase.y,400);
});
test('standing still lets the groom catch up; consumed trail is discarded',()=>{
 const chase=new WeddingPursuit();chase.record(80,500);for(let i=0;i<100;i++)chase.advance(.02);
 assert.equal(chase.x,80);assert.equal(chase.distance,0);assert.equal(chase.trail.length,0);
});
test('descent uses bounded acceleration and preserves the vertical corner',()=>{
 const chase=new WeddingPursuit(100,300);chase.record(100,500);chase.record(180,500);
 for(let i=0;i<20;i++)chase.advance(.02);
 assert.ok(chase.y>420,'gravity must accelerate descent toward a stationary player');
 assert.ok(chase.fallSpeed>400,'fallSpeed must accumulate across frames');
 if(chase.y<500)assert.equal(chase.x,100);
 for(let i=0;i<200;i++)chase.advance(.02);
 assert.equal(chase.y,500);assert.equal(chase.x,180);assert.equal(chase.fallSpeed,0);
});

test('distance curve is continuous at former thresholds and velocity changes are acceleration limited',()=>{
 for(const distance of [80,140,220,320])assert.ok(Math.abs(pursuitSpeed(distance+.001)-pursuitSpeed(distance-.001))<.01);
 const chase=new WeddingPursuit(0,0);chase.record(2000,0);
 let speed=chase.speed;
 for(let i=0;i<100;i++){chase.advance(1/60);assert.ok(Math.abs(chase.speed-speed)<=PURSUIT.acceleration/60+1e-9);assert.ok(chase.speed<=PURSUIT.maxSpeed);speed=chase.speed;}
});
test('dense recordings retain corners and reversals; straight runs coalesce',()=>{
 const chase=new WeddingPursuit(0,0);
 for(let x=1;x<=1000;x++)chase.record(x,0);
 assert.equal(chase.trail.length,1);
 chase.record(1000,.1);chase.record(999,.1);chase.record(999,0);
 assert.equal(chase.trail.length,4);
 assert.equal(chase.distance,1001.2);
 for(let i=0;i<2000&&chase.trail.length;i++)chase.advance(.02);
 assert.equal(chase.x,999);assert.equal(chase.y,0);assert.equal(chase.distance,0);
});
test('memory overflow stops pursuit without discarding corners or reconnecting across missing terrain',()=>{
 const chase=new WeddingPursuit(0,0);
 for(let i=1;i<=PURSUIT.maxPoints;i++)chase.record(i,i%2);
 const before=JSON.stringify(chase.trail);
 assert.equal(chase.record(5000,5000),false);assert.equal(chase.overflowed,true);
 chase.advance(.05);assert.equal(chase.x,0);assert.equal(chase.y,0);
 assert.equal(JSON.stringify(chase.trail),before);assert.equal(chase.trail.length,PURSUIT.maxPoints);
});
test('dense points bound per-frame work and invalid or huge deltas cannot teleport',()=>{
 const chase=new WeddingPursuit(0,0);
 for(let i=1;i<=100;i++)chase.record(i*.001,(i%2)*.001);
 chase.advance(.05);
 assert.equal(chase.trail.length,100-PURSUIT.maxSegmentsPerAdvance);
 const x=chase.x,y=chase.y;
 for(const dt of [NaN,Infinity,-1,0])chase.advance(dt);
 assert.equal(chase.x,x);assert.equal(chase.y,y);
 assert.equal(chase.record(NaN,0),false);
 const straight=new WeddingPursuit(0,0);straight.record(1000,0);straight.advance(100);
 assert.ok(straight.x<=PURSUIT.maxSpeed*.05);
});

test('stationary player below a 200px drop is reached within 0.7 seconds at 60Hz',()=>{
 const chase=new WeddingPursuit(100,300);chase.record(100,500);
 let frames=0;
 while(chase.trail.length&&frames<42){chase.advance(1/60);frames++;}
 assert.equal(chase.y,500,'No slow floating at walking speed');
 assert.equal(chase.x,100);assert.equal(chase.fallSpeed,0);
});
test('terminal fall speed is bounded and diagonal descents do not boost horizontal chase',()=>{
 const vertical=new WeddingPursuit(0,0);vertical.record(0,3000);
 for(let i=0;i<90;i++){
  const y=vertical.y;vertical.advance(1/60);
  assert.ok(vertical.y-y<=PURSUIT.maxFallSpeed/60+1e-9);
  assert.ok(vertical.fallSpeed<=PURSUIT.maxFallSpeed);
 }
 const diagonal=new WeddingPursuit(0,0);diagonal.record(1000,1000);
 for(let i=0;i<90;i++){
  const x=diagonal.x,oldSpeed=diagonal.speed;diagonal.advance(1/60);
  assert.ok(diagonal.x-x<=(oldSpeed+diagonal.speed)/120+1e-9);
  assert.ok(Math.abs(diagonal.x-diagonal.y)<1e-9,'Must remain on recorded diagonal');
 }
});
test('landing resets fall velocity before following the next horizontal segment',()=>{
 const chase=new WeddingPursuit(0,0);chase.record(0,200);chase.record(1000,200);
 for(let i=0;i<60&&chase.y<200;i++)chase.advance(1/60);
 assert.equal(chase.y,200);assert.equal(chase.fallSpeed,0);
 const x=chase.x;chase.advance(1/60);
 assert.ok(chase.x-x<=PURSUIT.maxSpeed/60+1e-9);
});
