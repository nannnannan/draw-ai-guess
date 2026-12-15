// The stage rehearsal is scripted, works offline, and never calls the API.
let demoDuration=16000,easyShow=true;
const scriptLines=[
  [1550,'自行车！车架还在路上？'],
  [4650,'戴着泳镜的阿姨，准备下水捞鱼？'],
  [7800,'食堂大妈！今天吃清蒸泳池？'],
  [11100,'她在月球上给地球打饭？！'],
  [14250,'嘘，她在偷偷地给我加肉！'],
  [17400,'她在抖勺！我的肉又回锅了！']
];
let demoState=null,demoMs=0,demoRunning=false,demoOrigin=0,demoFrame=0,demoSaved=null,lastDemoPaint=-1;
function scriptedRound(ms){
  const q=easyShow?festivalDecks[0][0]:makeStory(storyRows[0],1);
  const script=easyShow?firstScript:scriptLines;
  const log=script.filter(([t])=>ms>=t).map(([,text])=>({source:'demo',text})).reverse();
  const hits=new Set(log.flatMap(item=>judge(q,item.text)));
  const done=ms>=script.at(-1)[0];
  const note=easyShow?stageDirection(ms):done?'说好的加肉呢？只剩一颗豌豆！':log.length>=4?'盯紧那把勺子……':log.length>=2?'你认出这位熟人了吗？':'这两个圆圈像什么？';
  return {question:q,number:1,hits,log,done,demo:true,easyDemo:easyShow,duration:demoDuration/1000,sec:Math.ceil((demoDuration-ms)/1000),note};
}
function demoAt(ms,silent=false){
  demoMs=Math.min(demoDuration,Math.max(0,ms));
  const prior=demoState,now=scriptedRound(demoMs);
  demoState=now;
  if(!prior||prior.log.length!==now.log.length||prior.sec!==now.sec||prior.note!==now.note){
    display(publicView(now));
    if(now.done&&!prior?.done){party(13);if(!silent)playTone('win')}
    if(!now.done)$('confetti').replaceChildren();
    if(!silent&&prior&&now.log.length>prior.log.length&&!now.done)playTone(prior.hits.size<now.hits.size?'hit':'guess');
    if(!silent&&prior&&now.log.length>prior.log.length)speak(now.log[0].text);
  }
  if(easyShow)drawMouseSample(demoMs);else drawSample(demoMs);
  $('seek').value=demoMs;
  changeText('elapsed',Math.floor(demoMs/1000)+' / '+demoDuration/1000+' 秒');
}
function setPlaying(running){
  cancelAnimationFrame(demoFrame);demoRunning=running;
  labelButton('pause',running?'暂停':demoMs>=demoDuration?'重播':'继续');setIcon($('pause'),running?'pause':'play');
  
  if(!running){speak();return}
  demoOrigin=performance.now()-demoMs;lastDemoPaint=-1;
  function frame(now){
    if(!playingDemo||!demoRunning)return;
    if(now-lastDemoPaint>=1000/45||lastDemoPaint<0){
      demoAt(now-demoOrigin);lastDemoPaint=now;
      if(demoMs>=demoDuration){setPlaying(false);return}
    }
    demoFrame=requestAnimationFrame(frame);
  }
  demoFrame=requestAnimationFrame(frame);
}
function selectShow(easy){
  easyShow=easy;setPlaying(false);demoState=null;
  demoDuration=easy?16000:22000;
  $('seek').max=demoDuration;$('strokeFlag').hidden=!easy;
  changeText('changeShow',easy?'看压轴':'看七笔');
  labelButton('showTag',easy?'鼠标七笔 · 剧本演示':'月球食堂 · 剧本演示');
  demoAt(0,true);setPlaying(true);
}
function startDemo(){
  if(playingDemo||pen.pointer!==null)return;
  clearTimeout(toastHandle);$('toast').hidden=true;
  cancelGuess();speak();clearInterval(clockHandle);
  const frozen=makeCanvas(board.width,board.height);
  frozen.getContext('2d').drawImage(board,0,0);
  demoSaved={width:board.width,height:board.height,started:Date.now(),frozen};
  playingDemo=true;demoState=null;$('error').hidden=true;$('confetti').replaceChildren();
  document.body.classList.add('demoing');selectShow(true);
}
function exitDemo(){
  if(!playingDemo)return;
  setPlaying(false);playingDemo=false;demoState=null;$('confetti').replaceChildren();
  document.body.classList.remove('demoing');$('strokeFlag').hidden=true;
  board.width=demoSaved.width;board.height=demoSaved.height;
  ctx.drawImage(demoSaved.frozen,0,0);
  if(round.start&&!round.done){
    round.deadline+=Date.now()-demoSaved.started;clockHandle=setInterval(tick,100);
  }
  demoSaved=null;
  if(location.hash==='#demo')history.replaceState(null,'',location.href.split('#')[0]);
  render();schedule();
}
function setupDemo(){
  $('demo').onclick=startDemo;$('exitDemo').onclick=exitDemo;
  $('changeShow').onclick=()=>selectShow(!easyShow);
  $('pause').onclick=()=>{
    if(demoMs>=demoDuration)demoAt(0,true);
    setPlaying(!demoRunning);
  };
  $('replay').onclick=()=>selectShow(easyShow);
  $('seek').oninput=()=>{
    demoAt(Number($('seek').value),true);setPlaying(false);
  };
}
