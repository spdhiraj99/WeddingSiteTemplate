// Follow recorded segments exactly, including reversals and corners.
export const PURSUIT={maxPoints:4096,maxSegmentsPerAdvance:32,minSpeed:85,maxSpeed:250,acceleration:360,gravity:1320,maxFallSpeed:700};
export function pursuitSpeed(distance){
  const t=Math.max(0,Math.min(1,(distance-80)/240));
  return PURSUIT.minSpeed+(PURSUIT.maxSpeed-PURSUIT.minSpeed)*t*t*(3-2*t);
}
export class WeddingPursuit {
  constructor(x=0,y=500){this.x=x;this.y=y;this.trail=[];this.distance=0;this.last={x,y};this.speed=PURSUIT.minSpeed;this.fallSpeed=0;this.overflowed=false;}
  record(x,y){
    if(this.overflowed||!Number.isFinite(x)||!Number.isFinite(y))return false;
    const d=Math.hypot(x-this.last.x,y-this.last.y);if(d===0)return true;
    // Coalesce only exactly collinear, forward segments; never erase a corner.
    const end=this.trail.at(-1),before=this.trail.at(-2)||{x:this.x,y:this.y};
    const ax=end?end.x-before.x:0,ay=end?end.y-before.y:0,bx=x-this.last.x,by=y-this.last.y;
    if(end&&ax*by-ay*bx===0&&ax*bx+ay*by>0){end.x=x;end.y=y;}
    else{
      // Exceptional overflow fails open until stage reset: never skip unrecorded terrain.
      if(this.trail.length>=PURSUIT.maxPoints){this.overflowed=true;return false;}
      this.trail.push({x,y});
    }
    this.distance+=d;this.last={x,y};return true;
  }
  advance(dt){
    if(this.overflowed||!Number.isFinite(dt)||dt<=0)return;
    const elapsed=Math.min(dt,.05),target=pursuitSpeed(this.distance);
    const previous=this.speed;
    this.speed+=Math.max(-PURSUIT.acceleration*elapsed,Math.min(PURSUIT.acceleration*elapsed,target-this.speed));
    const chaseSpeed=(previous+this.speed)*.5;
    let remaining=elapsed,processed=0;
    while(remaining>0&&this.trail.length&&processed<PURSUIT.maxSegmentsPerAdvance){
      const p=this.trail[0],dx=p.x-this.x,dy=p.y-this.y,d=Math.hypot(dx,dy);
      if(!d){this.trail.shift();processed++;continue;}
      let routeSpeed=chaseSpeed;
      if(dy>0){
        // Gravity accelerates vertical descent even when the player waits below.
        // Stay on the recorded segment; diagonal falling cannot boost horizontal speed.
        this.fallSpeed=Math.max(this.fallSpeed,chaseSpeed*dy/d);
        const falling=Math.min(PURSUIT.maxFallSpeed,this.fallSpeed+PURSUIT.gravity*remaining);
        routeSpeed=Math.max(routeSpeed,falling*d/dy);
        if(dx!==0)routeSpeed=Math.min(routeSpeed,chaseSpeed*d/Math.abs(dx));
      }else this.fallSpeed=0;
      const step=Math.min(d,routeSpeed*remaining),spent=step/routeSpeed;
      if(dy>0)this.fallSpeed=Math.min(PURSUIT.maxFallSpeed,this.fallSpeed+PURSUIT.gravity*spent);
      this.x+=dx/d*step;this.y+=dy/d*step;
      this.distance=Math.max(0,this.distance-step);remaining=Math.max(0,remaining-spent);
      if(step===d){this.x=p.x;this.y=p.y;this.trail.shift();processed++;}else break;
    }
    if(!this.trail.length){this.distance=0;this.speed=PURSUIT.minSpeed;this.fallSpeed=0;}
    else if(this.trail[0].y<=this.y)this.fallSpeed=0;
  }
}
