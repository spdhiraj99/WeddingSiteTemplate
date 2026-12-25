// Pure decisions; caller supplies physics-body bounds and applies returned velocity.
export function hasLineOfSight(from,to,solids=[]){
  if(![from.x,from.y,to.x,to.y].every(Number.isFinite))return false;
  return !solids.some(box=>{
    let enter=0,exit=1;
    for(const [origin,delta,min,max] of [[from.x,to.x-from.x,box.left,box.right],[from.y,to.y-from.y,box.top,box.bottom]]){
      if(delta===0){if(origin<min||origin>max)return false;}
      else{const a=(min-origin)/delta,b=(max-origin)/delta;enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));if(enter>exit)return false;}
    }
    return enter<=exit;
  });
}

export const LOOKOUT={range:210,height:32,windup:.65,charge:.55,recovery:1.2,speed:230};
// observation: {x, playerX, sameFloor, visible, left, right, blocked?}.
// left/right are safe CENTER limits (inset patrol bounds by the body half-width).
// No overshoot time is carried between phases: even a delayed frame gets a full warning.
export function stepLookout(state,observation,dt){
  const o=observation,s={phase:'idle',remaining:0,direction:1,...state};
  const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
  const canSee=o.visible&&o.sameFloor&&Math.abs(o.playerX-o.x)<=LOOKOUT.range;
  if(s.phase==='idle'){
    if(canSee){s.phase='warning';s.remaining=LOOKOUT.windup;s.direction=o.playerX<o.x?-1:1;}
  }else{
    s.remaining=Math.max(0,s.remaining-elapsed);
    if(s.phase==='warning'&&s.remaining===0){s.phase=canSee?'charge':'recovery';s.remaining=canSee?LOOKOUT.charge:LOOKOUT.recovery;}
    else if(s.phase==='charge'&&(s.remaining===0||o.blocked||(s.direction<0?o.x<=o.left:o.x>=o.right))){s.phase='recovery';s.remaining=LOOKOUT.recovery;}
    else if(s.phase==='recovery'&&s.remaining===0)s.phase='idle';
  }
  if(s.phase==='charge'&&(o.blocked||(s.direction<0?o.x<=o.left:o.x>=o.right))){s.phase='recovery';s.remaining=LOOKOUT.recovery;}
  let velocityX=0;
  if(s.phase==='charge'&&elapsed>0){
    const room=s.direction>0?o.right-o.x:o.x-o.left;
    velocityX=s.direction*Math.min(LOOKOUT.speed,Math.max(0,room)/elapsed);
  }
  return {...s,velocityX,warning:s.phase==='warning'};
}
