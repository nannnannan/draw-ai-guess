const inkColors=['#22243b','#ed5758','#ffb327','#2abb81','#4284fa','#8553ec'];
const inkNames=['墨黑','珊瑚红','橘黄','薄荷绿','天蓝','葡萄紫'];
const board=$('board');
const ctx=board.getContext('2d',{alpha:true});
const makeCanvas=(width,height)=>{const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;return canvas};
const shapeCanvas=makeCanvas(32,32);
const shapeCtx=shapeCanvas.getContext('2d',{willReadFrequently:true});
function bits(c){
  const data=c.getImageData(0,0,32,32).data,list=[];
  for(let i=0;i<1024;i++)if(data[i*4+3]>34)list.push(i);
  return list;
}
const shapes=Object.entries(types).map(([key,path])=>{
  shapeCtx.clearRect(0,0,32,32);
  shapeCtx.lineWidth=2;shapeCtx.lineJoin='round';shapeCtx.stroke(new Path2D(path));
  return [key,bits(shapeCtx)];
});
function pointDistance(a,b){
  let total=0;
  for(const i of a){
    let d=100;
    for(const j of b){
      const x=(i%32)-(j%32),y=(i>>5)-(j>>5);
      d=Math.min(d,x*x+y*y);if(!d)break;
    }
    total+=d;
  }
  return total/a.length;
}
// Offline play only. Score contours without reading the answer or the player's clue list.
function contour(bounds){
  const {x,y,w,h}=bounds,scale=28/Math.max(w,h,1);
  shapeCtx.clearRect(0,0,32,32);
  shapeCtx.drawImage(board,x,y,w,h,16-w*scale/2,16-h*scale/2,w*scale,h*scale);
  const sample=bits(shapeCtx);
  if(sample.length<3)return '圆圈';
  return shapes.map(([k,b])=>[k,pointDistance(sample,b)+pointDistance(b,sample)])
    .sort((a,b)=>a[1]-b[1])[0][0];
}
const adlibs={
 '太阳':['晒黑的太阳，正撑着伞找阴凉。','满头大汗的太阳在操场上吹空调！'],
 '房子':['一栋背着书包的房子，正赶着去上学。','戴着屋顶帽子的食堂大妈在等外卖？'],
 '雨伞':['打着伞的鸭子，在泳池边怕淋雨。','撑着降落伞的企鹅在天上送外卖。'],
 '鱼':['戴着泳镜的鱼，正蹲在岸上钓人！','背着氧气瓶的金鱼，在海底练憋气。'],
 '爱心':['脸红的爱心偷偷地给心电图写情书。','一颗心长了翅膀，正飞出考场。'],
 '五角星':['五角星正在夜空里偷偷地给自己打分。','戴着墨镜的外星人在星星上唱歌。'],
 '笑脸':['笑出了双下巴的闹钟，正等我迟到。','戴着泳镜的阿姨在水底憋笑？'],
 '山':['两座穿着校服的山，正在操场上比身高。','一头背着山峰的骆驼在沙漠里滑雪。'],
 '三角形':['一块披萨正偷偷地把自己塞回盒子里。','戴着尖帽的青蛙站在屋顶上唱校歌。'],
 '正方形':['方头机器人在考场上偷偷地画自己。','一台背着冰箱的电视机正在爬楼。'],
 '圆圈':['一个游泳圈，正在操场上参加滚轮比赛？','一颗没睡醒的月亮，正打着哈欠找地球。'],
 '树':['背着书包的大树，正踮着脚尖看隔壁班。','长着爆炸头的厨师在给西兰花理发。'],
 '火柴人':['穿着隐形衣的火柴人，正在操场上跳舞。','戴着耳机的体育老师在楼道里指挥交通。'],
 '闪电':['一道迟到的闪电，在高速公路上狂奔！','顶着乌云的外卖骑手，在天上给雷公送餐。'],
 '量子力学':['戴着泳镜的土豆，在太空中翻跟头。','一颗电子绕着原子核跑八百米。'],
 '食堂大妈':['食堂大妈正举着勺子给月亮喂饭？','端着泡面的宇航员在火星上摆夜摊。'],
 '内卷':['戴着草帽的蜗牛，在高速公路上送外卖。','一团毛线在洗衣机里练习后空翻！']
};
function drawPath(c,s,start=0){
  if(s.clear){c.clearRect(0,0,c.canvas.width,c.canvas.height);return}
  const p=s.points;
  if(!p.length)return;
  c.globalCompositeOperation=s.erase?'destination-out':'source-over';
  c.strokeStyle=c.fillStyle=s.color;c.lineWidth=s.size;c.lineCap=c.lineJoin='round';
  c.beginPath();
  if(p.length===1){c.arc(p[0][0],p[0][1],s.size/2,0,2*Math.PI);c.fill()}
  else{
    c.moveTo(...p[start]);
    for(let i=start+1;i<p.length;i++)c.lineTo(...p[i]);
    c.stroke();
  }
  c.globalCompositeOperation='source-over';
}
const thumb=makeCanvas(320,200);
const thumbCtx=thumb.getContext('2d',{willReadFrequently:true});
function drawingBounds(){
  const w=thumb.width,h=thumb.height;
  thumbCtx.clearRect(0,0,w,h);thumbCtx.drawImage(board,0,0,w,h);
  const rgba=thumbCtx.getImageData(0,0,w,h).data;
  let left=w,right=-1,top=h,bottom=-1;
  for(let j=3;j<rgba.length;j+=4)if(rgba[j]>10){
    const index=j>>2,x=index%w,y=Math.floor(index/w);
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  if(right<left)return null;
  return {x:left*board.width/w,y:top*board.height/h,w:(right-left+1)*board.width/w,h:(bottom-top+1)*board.height/h};
}
function imageFor(test=false){
  const out=makeCanvas(test?384:768,test?384:Math.round(768*board.height/board.width));
  const c=out.getContext('2d');c.fillStyle='white';c.fillRect(0,0,out.width,out.height);
  if(test){
    c.strokeStyle='#232739';c.lineWidth=9;c.lineJoin='round';c.lineCap='round';
    c.stroke(new Path2D('M44 174L192 50L340 174H44M79 174V330H305V174M164 330V238H220V330M99 208h42v39H99Z'));
  }else c.drawImage(board,0,0,out.width,out.height);
  return out.toDataURL('image/png');
}
function fitBoard(){
  const bounds=board.getBoundingClientRect();
  const scale=Math.max(.001,Math.min(bounds.width/board.width,bounds.height/board.height));
  return {x:bounds.left+(bounds.width-board.width*scale)/2,y:bounds.top+(bounds.height-board.height*scale)/2,scale};
}
const pen={
  steps:[],redo:[],pointer:null,bounds:null,color:inkColors[0],size:6,erase:false,
  reset(){
    this.pointer=null;this.steps=[];this.redo=[];this.bounds=null;
    board.width=1440;board.height=900;this.erase=false;this.update();
  },
  update(){
    $('undo').disabled=!this.steps.length||round.done;
    $('redo').disabled=!this.redo.length||round.done;
    $('clearBtn').disabled=!this.bounds||round.done;
    $('hint').hidden=!!this.bounds||this.pointer!==null||round.done;
    $('eraser').setAttribute('aria-pressed',this.erase);
    board.style.cursor=round.done?'default':this.erase?'cell':'crosshair';
    const custom=!inkColors.includes(this.color);
    $('ink').parentElement.classList.toggle('active',custom&&!this.erase);
    $('ink').parentElement.style.setProperty('--custom',custom?this.color:'#fff');
    document.querySelectorAll('#palette button').forEach((btn,i)=>btn.setAttribute('aria-pressed',!this.erase&&this.color===inkColors[i]));
    document.querySelectorAll('#widths button').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.size)===this.size));
  },
  redraw(){
    ctx.clearRect(0,0,board.width,board.height);
    let from=this.steps.findLastIndex(s=>s.clear)+1;
    for(let i=from;i<this.steps.length;i++)drawPath(ctx,this.steps[i]);
    this.commit(true);
  },
  change(kind){
    if(!canPlay()||this.pointer!==null)return;
    if(kind==='undo'&&this.steps.length)this.redo.push(this.steps.pop());
    else if(kind==='redo'&&this.redo.length)this.steps.push(this.redo.pop());
    else if(kind==='clear'&&this.bounds){this.steps.push({clear:true});this.redo=[]}
    else return;
    this.redraw();
  },
  commit(replace){
    this.bounds=drawingBounds();this.update();onDrawingChanged(replace);
  },
  begin(e){
    if(!canPlay()||e.button!==0||this.pointer!==null||(!this.bounds&&this.erase))return;
    if(!this.steps.length){
      const rect=board.getBoundingClientRect();
      board.width=Math.round(Math.max(900,Math.min(1920,rect.width*1.65)));
      board.height=Math.round(board.width*Math.max(.25,Math.min(1.5,rect.height/rect.width)));
    }
    this.fit=fitBoard();
    const first=this.pos(e);
    if(first[0]<0||first[0]>board.width||first[1]<0||first[1]>board.height)return;
    this.pointer=e.pointerId;board.setPointerCapture(e.pointerId);
    this.redo=[];const s={points:[first],color:this.color,erase:this.erase,size:(this.erase?Math.max(23,this.size*4):this.size)/this.fit.scale};
    this.steps.push(s);drawPath(ctx,s);this.update();onDrawingStart(this.erase);
  },
  pos(e){return [(e.clientX-this.fit.x)/this.fit.scale,(e.clientY-this.fit.y)/this.fit.scale]},
  move(e){
    if(this.pointer!==e.pointerId||!canPlay())return;
    const s=this.steps.at(-1),p=this.pos(e),last=s.points.at(-1);
    if((p[0]-last[0])**2+(p[1]-last[1])**2<.35)return;
    s.points.push(p);drawPath(ctx,s,s.points.length-2);
  },
  end(e){
    if(this.pointer!==e.pointerId)return;
    if(e.type==='pointerup')this.move(e);
    this.pointer=null;this.commit(this.steps.at(-1)?.erase||false);
  }
};
function setupPen(){
  inkColors.forEach((color,i)=>{
    const item=document.createElement('button');item.style.setProperty('--swatch',color);
    item.setAttribute('aria-label',inkNames[i]);item.title=inkNames[i];
    item.onclick=()=>{pen.erase=false;pen.color=color;pen.update()};
    $('palette').append(item);
  });
  $('ink').oninput=()=>{pen.color=$('ink').value;pen.erase=false;pen.update()};
  document.querySelectorAll('#widths button').forEach(btn=>btn.onclick=()=>{pen.size=Number(btn.dataset.size);pen.update()});
  $('eraser').onclick=()=>{pen.erase=!pen.erase;pen.update()};
  $('undo').onclick=()=>pen.change('undo');$('redo').onclick=()=>pen.change('redo');$('clearBtn').onclick=()=>pen.change('clear');
  board.onpointerdown=e=>pen.begin(e);board.onpointermove=e=>pen.move(e);
  board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>pen.end(e);
  board.oncontextmenu=e=>{e.preventDefault();pen.change('undo')};
}
