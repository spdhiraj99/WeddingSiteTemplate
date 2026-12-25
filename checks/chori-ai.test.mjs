import test from 'node:test';
import assert from 'node:assert/strict';
import {hasLineOfSight,stepLookout,LOOKOUT} from '../game/chori-ai.mjs';
const view={x:100,playerX:200,sameFloor:true,visible:true,left:50,right:300};
test('LOS blocks intervening solids, including grazing edges, but not geometry beyond the target',()=>{
 const a={x:0,y:20},b={x:100,y:20};
 assert.equal(hasLineOfSight(a,b,[{left:40,right:50,top:0,bottom:40}]),false);
 assert.equal(hasLineOfSight(a,b,[{left:40,right:50,top:20,bottom:40}]),false);
 assert.equal(hasLineOfSight(a,b,[{left:120,right:150,top:0,bottom:40}]),true);
 assert.equal(hasLineOfSight(a,b,[{left:40,right:50,top:30,bottom:40}]),true);
 assert.equal(hasLineOfSight({x:45,y:-20},{x:45,y:60},[{left:40,right:50,top:0,bottom:40}]),false);
 assert.equal(hasLineOfSight({x:NaN,y:0},b),false);
});
test('lookout requires visibility and a shared floor, warns before charging, and locks direction',()=>{
 assert.equal(stepLookout(null,{...view,visible:false},.02).phase,'idle');
 assert.equal(stepLookout(null,{...view,sameFloor:false},.02).phase,'idle');
 assert.equal(stepLookout(null,{...view,playerX:500},.02).phase,'idle');
 const warning=stepLookout(null,view,3);
 assert.equal(warning.phase,'warning');assert.equal(warning.remaining,LOOKOUT.windup);assert.equal(warning.velocityX,0);
 const waiting=stepLookout(warning,view,.3);assert.equal(waiting.warning,true);
 const charge=stepLookout(waiting,{...view,playerX:80},.36);
 assert.equal(charge.phase,'charge');assert.equal(charge.direction,1);assert.ok(charge.velocityX>0);
 assert.equal(warning.remaining,LOOKOUT.windup,'input state must not mutate');
});
test('occlusion cancels windup; charges stop at walls and safe patrol limits then recover',()=>{
 const warning=stepLookout(null,view,.01);
 assert.equal(stepLookout(warning,{...view,visible:false},1).phase,'recovery');
 const charge=stepLookout(warning,view,.65);
 const edge=stepLookout(charge,{...view,x:299},.1);
 assert.equal(edge.velocityX,10);
 assert.equal(stepLookout(charge,{...view,blocked:true},.1).phase,'recovery');
 const recovery=stepLookout(charge,view,.6);
 assert.equal(recovery.phase,'recovery');assert.equal(recovery.velocityX,0);
 assert.equal(stepLookout(recovery,view,1).phase,'recovery');
 assert.equal(stepLookout(recovery,view,1.2).phase,'idle');
});
