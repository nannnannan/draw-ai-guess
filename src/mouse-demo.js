const watermelonLines=["M94 89L419 84Q408 194 340 235Q236 304 144 212Q105 168 94 90","M108 130Q137 208 214 233Q358 268 409 119","M157 152l5 10","M349 156l-4 10","M287 206l-1 10","M110 109L180 121L244 114Q246 159 214 160Q178 161 180 121L275 119L339 115Q335 159 307 157Q280 157 275 119L395 105","M229 180Q258 209 285 177"];
// Seven ordinary mouse drags. No fill tool, imported illustration, or off-screen answer.
const firstScript=[
 [1850,'一个刚下班的饺子？'],
 [4650,'正在减肥的电饭锅！'],
 [7500,'哦！原来是块西瓜。'],
 [12500,'戴墨镜的西瓜，来躲太阳了？']
];
const mouseSchedule=[
  [375,1680,'#ed5758',5.4],[2770,4050,'#25ad75',7.4],
  [5240,5410,'#22243b',6.7],[5790,5950,'#22243b',6.7],[6340,6520,'#22243b',6.7],
  [8260,11090,'#22243b',6.8],[11550,12190,'#22243b',5.5]
];
let recordedDrags;
function buildMouseExample(){
  return watermelonLines.map((d,i)=>{
    const [at,until,color,size]=mouseSchedule[i];
    const elem=document.createElementNS('http://www.w3.org/2000/svg','path');
    elem.setAttribute('d',d);
    const total=elem.getTotalLength(),count=Math.ceil(total/2.7),points=[];
    for(let j=0;j<=count;j++){
      const s=total*j/count,p=elem.getPointAtLength(s);
      // Irregular, hand-sized changes of direction; the dots are short clicks.
      const wiggle=i>=2&&i<=4?.22:1;
      const x=p.x+wiggle*(2.8*Math.sin(s/19+i)+Math.sin(s/5+i*2)+.44*Math.sin(s/1.8));
      const y=p.y+wiggle*(2*Math.sin(s/22-i)+1.15*Math.cos(s/6-i)+.56*Math.cos(s/1.9));
      points.push([x,y]);
    }
    return {at,until,color,size,points};
  });
}
const limit01=n=>Math.max(0,Math.min(1,n));
const smooth=t=>t*t*(3-2*t);
function drawMouseSample(ms){
  recordedDrags??=buildMouseExample();
  if(board.width!==1560||board.height!==960){board.width=1560;board.height=960}
  ctx.clearRect(0,0,board.width,board.height);ctx.save();ctx.scale(3,3);
  let cursor=[55,58],lastTime=0,down=false,number=0;
  for(const drag of recordedDrags){
    if(ms<drag.at){
      const t=smooth(limit01((ms-lastTime)/Math.max(1,drag.at-lastTime)));
      const [x,y]=drag.points[0];
      cursor=[cursor[0]+(x-cursor[0])*t,cursor[1]+(y-cursor[1])*t-10*Math.sin(t*Math.PI)];
      break;
    }
    number++;
    const fraction=limit01((ms-drag.at)/(drag.until-drag.at));
    const amount=Math.floor((drag.points.length-1)*(fraction*.58+smooth(fraction)*.42))+1;
    const points=drag.points.slice(0,amount);
    drawPath(ctx,{...drag,points});
    cursor=points.at(-1);lastTime=drag.until;
    if(fraction<1){down=true;break}
  }
  if(ms<12700){
    ctx.save();ctx.translate(...cursor);
    if(down){ctx.fillStyle='#7763ff33';ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.fill()}
    ctx.fillStyle='#fff';ctx.strokeStyle='#252239';ctx.lineWidth=1.8;ctx.lineJoin='round';
    const arrow=new Path2D('M0 0L3 22L8 16L14 26L18 23L12 14L20 13Z');
    ctx.fill(arrow);ctx.stroke(arrow);ctx.restore();
  }
  ctx.restore();
  changeText('strokeFlag',number===0?'鼠标就位':number+' / 7 笔');
}
function stageDirection(ms){
  if(ms<2600)return '第 1 笔　画个歪半圆';
  if(ms<5000)return '第 2 笔　加一条弯弯的边';
  if(ms<8000)return '第 3 到 5 笔　点三下';
  if(ms<11400)return '第 6 笔　两个小碗连起来';
  if(ms<12500)return '第 7 笔　补一张笑嘴';
  return '就这么歪着画，下一局你来！';
}
