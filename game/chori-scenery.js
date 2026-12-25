// Original wedding courtyard art. Decorations never add invisible colliders.
export function drawCourtyard(scene, levelIndex, gateLabel) {
  const {level}=scene;
  const sky=[0xf5e8d4,0xf0d6ce,0x777e98][levelIndex];
  scene.add.rectangle(level.width/2,250,level.width,1100,sky).setDepth(-30);
  const distant=scene.add.graphics().setDepth(-25);
  distant.fillStyle([0xe7cdb6,0xd8b6b3,0x9696ab][levelIndex]);
  for(let x=-60;x<level.width;x+=170){
    distant.fillRect(x,220,135,90).fillRoundedRect(x+25,195,85,60,30);
    distant.fillRect(x+10,210,8,35).fillRect(x+117,210,8,35);
  }
  // Smaller arches and domestic details leave the playable silhouettes distinct.
  for(let x=0;x<level.width;x+=400){
    const wall=scene.add.image(x,250,'haveli').setOrigin(0).setDisplaySize(400,250).setAlpha(.42).setDepth(-20);
    if(levelIndex===2)wall.setTint(0xd7d2df);
  }
  const art=scene.add.graphics().setDepth(1);
  const bloom=(x,y,r=3)=>{art.fillStyle(0xe4a342).fillCircle(x,y,r);art.fillStyle(0xb76c3f).fillCircle(x,y,r*.35);};
  let left=0;
  for(const [a,b] of [...level.gaps,[level.width,level.width]]){
    scene.block(left,500,a-left,240).setFillStyle(0xc8ab92).setStrokeStyle(0);
    art.fillStyle(0xedd3ae).fillRect(left,500,a-left,8);
    art.fillStyle(0x8b6660).fillRect(left,509,a-left,3);
    art.fillStyle(0xe6c19b).fillRect(left,512,a-left,15);
    for(let x=left+9;x<a-7;x+=22){
      art.lineStyle(1,0xa97e65).strokeTriangle(x,516,x+7,523,x+14,516);
    }
    for(let y=545;y<730;y+=48)for(let x=left+14;x<a-25;x+=72){
      art.lineStyle(1,0xb99b84).lineBetween(x,y,x+25,y).lineBetween(x+25,y,x+25,y+18);
    }
    if(b>a){
      art.lineStyle(3,0xb08c72).lineBetween(a-2,502,a-2,680).lineBetween(b+2,502,b+2,680);
      // Deliberate dark break in the paving, readable as a gap.
      scene.add.rectangle((a+b)/2,620,b-a,240,0x695b63).setDepth(-18);
    }
    left=b;
  }
  for(const [x,h] of level.crates){
    scene.block(x,500-h,42,h).setFillStyle(0x8e6a69).setStrokeStyle(2,0x604e53);
    art.fillStyle(0xbb8680).fillRect(x+2,500-h+2,38,8);
    art.lineStyle(3,0xd5b376).lineBetween(x+8,500-h+10,x+8,497).lineBetween(x+34,500-h+10,x+34,497);
    art.fillStyle(0xe6c891).fillRoundedRect(x+17,500-h+13,8,10,2);
    art.lineStyle(1,0xf2d9aa).strokeCircle(x+21,500-h+23,3);
    for(let y=500-h+13;y<496;y+=12)art.lineStyle(.8,0x6c5051,.65).lineBetween(x+11,y,x+30,y+2);
    for(const dx of [7,35])for(const y of [500-h+6,494])art.fillStyle(0xf2d9aa).fillCircle(x+dx,y,1.3);
  }
  for(const [x,y,w] of level.ledges){
    scene.block(x,y,w,14).setFillStyle(0xc18b71).setStrokeStyle(2,0x795d55);
    // Carved wooden wedding dais, woven rug and a marigold valance.
    art.fillStyle(0x94705e).fillRoundedRect(x+9,y+14,9,500-y-14,3).fillRoundedRect(x+w-18,y+14,9,500-y-14,3);
    art.lineStyle(3,0xc5a17e).lineBetween(x+13,y+25,x+13,493).lineBetween(x+w-14,y+25,x+w-14,493);
    art.fillStyle(0xa85764).fillRect(x+4,y+2,w-8,6);
    art.lineStyle(2,0xe7c391).lineBetween(x+7,y+5,x+w-7,y+5);
    for(let dx=7;dx<w-8;dx+=16){
      art.fillStyle(0xb4666c).fillTriangle(x+dx-5,y+14,x+dx+5,y+14,x+dx,y+24);
      bloom(x+dx,y+25,2.5);
    }
  }
  const gateX=level.width-110;
  // Hinges stay fixed while the finish sequence opens each leaf with scaleX.
  // Decorative only: no body, collider, or level geometry changes.
  scene.gateDoors=[-1,1].map(side=>{
    const door=scene.add.graphics({x:gateX+side*52,y:394}).setDepth(1.5);
    const x=side<0?0:-52;
    door.fillStyle(0x557568).fillRect(x,0,52,106);
    door.lineStyle(2,0xdfbd88).strokeRect(x+5,6,42,94);
    door.lineStyle(1,0x789184).lineBetween(x+12,14,x+12,92).lineBetween(x+40,14,x+40,92);
    door.fillStyle(0xe8ad3e).fillCircle(side<0?44:-44,57,3);
    return door;
  });
  scene.gate=scene.add.image(gateX,505,'gate').setOrigin(.5,1).setDisplaySize(164,190).setDepth(2);
  const sign=scene.add.text(gateX,306,gateLabel,{fontFamily:'Georgia',fontSize:'11px',color:'#5f494b',backgroundColor:'#f6e5c9',padding:{x:8,y:5}}).setOrigin(.5).setRotation(-.035);
  sign.setDepth(3);
}
