export const PHYSICS = { speed:190, jump:510, gravity:1320, coyote:.1, buffer:.14 };
export const LEVELS = [
 {name:['The Courtyard','आँगन','आँगण'],seconds:75,guardSpeed:55,pickupSpeed:95,width:2400,gaps:[],crates:[[640,36],[1020,44],[1820,40]],ledges:[[380,440,90],[520,370,120],[700,300,150],[910,365,140],[1300,440,90],[1450,370,130],[1640,300,150],[1850,370,120]],guards:[[770,720,830,300],[1700,1660,1770,300],[910,800,1080],[1650,1580,1770],[2060,1960,2210,500,'lookout']],itemSlots:[['laddoo',[[260,372],[1150,372]]],['flower',[[760,172],[1690,172]]]]},
 {name:['Through the Mehfil','महफ़िल के बीच से','महफिल के बीच तै'],seconds:60,guardSpeed:90,pickupSpeed:115,width:3000,gaps:[[620,690],[1390,1470],[2240,2320]],crates:[[1050,40],[1890,44]],ledges:[[360,440,90],[500,370,90],[650,300,240],[950,365,150],[1560,440,100],[1720,370,130],[1910,300,180],[2160,365,170],[2440,440,90],[2580,370,180]],guards:[[850,820,870,300],[2050,2030,2070,300],[560,540,580],[920,760,1050],[1810,1740,1990],[2660,2620,2740,500,'lookout']],itemSlots:[['laddoo',[[540,242],[700,172]]],['flower',[[1960,172],[2640,242]]]]},
 {name:['The Great Escape','जूते लेकर भागो','जूते ले कै निकलो'],seconds:48,guardSpeed:110,pickupSpeed:125,width:4800,gaps:[[620,730],[1190,1300],[1780,1890],[2380,2490],[2980,3090],[3560,3670],[4180,4290]],crates:[[990,48],[1580,50],[2170,46],[2770,50],[3370,48],[3970,50],[4500,44]],ledges:[[340,440,100],[500,370,90],[650,300,270],[980,365,150],[1450,440,100],[1610,370,120],[1800,300,250],[2110,365,190],[2580,440,100],[2740,370,200],[3000,300,310],[3370,365,140],[3780,440,100],[3940,370,200],[4200,300,300]],guards:[[870,840,900,300,'ranged'],[2010,1990,2030,300,'ranged'],[3200,3140,3290,300,'ranged'],[4390,4340,4480,300,'ranged'],[880,790,960,500,'lookout'],[2090,1960,2300],[3270,3160,3480,500,'ranged'],[4420,4350,4660]],itemSlots:[['laddoo',[[540,242],[740,172]]],['flower',[[1900,172],[3050,172]]]]},
];
export function groundSegments(level){let x=0;const out=[];for(const [a,b] of level.gaps){out.push([x,a]);x=b;}out.push([x,level.width]);return out;}
export const damagedForm = form => Math.max(0,form-1);
export function isStomp(playerBottom,guardTop,velocityY){return velocityY>30 && playerBottom<=guardTop+14;}

export function chooseStageItems(level,random=Math.random){return level.itemSlots.map(([kind,slots])=>{const [x,y]=slots[Math.floor(random()*slots.length)];return [x,y,kind];});}

export const powerForForm = form => form===0?'laddoo':'flower';
