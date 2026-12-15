const nativeHost=location.origin==='https://drawgame.local';
const hosted=nativeHost||location.origin==='http://127.0.0.1:18761';
const clockLength=60;
let config=null,practice=!hosted,round=null,deckMode='scene',level=0,wins=0,conceal=false;
let playingDemo=false,clockHandle,toastHandle,partyHandle,soundEnabled=false,audioContext;
const talkName={offline:'离线',api:'AI',demo:'预演'};
const countText=n=>String(n).padStart(2,'0');
function toast(message){
  clearTimeout(toastHandle);$('toast').hidden=false;$('toast').textContent=message;
  toastHandle=setTimeout(()=>$('toast').hidden=true,3100);
}
function changeText(id,text){
  const el=$(id);if(el.textContent!==String(text))el.textContent=text;
}
function labelButton(id,label){
  const el=$(id).querySelector('span');if(el)el.textContent=label;
}
function playTone(kind){
  if(!soundEnabled||!audioContext)return;
  const notes={win:[523,659,784,1047],hit:[660,880],guess:[420],timeout:[523,392,294],tick:[294],new:[392,523]}[kind]||[];
  const start=audioContext.currentTime;
  notes.forEach((hz,i)=>{
    const osc=audioContext.createOscillator(),amp=audioContext.createGain();
    const t=start+.115*i;osc.type='sine';osc.frequency.value=hz;
    osc.connect(amp);amp.connect(audioContext.destination);
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(.09,t+.012);
    amp.gain.exponentialRampToValueAtTime(.0001,t+.265);
    osc.start(t);osc.stop(t+.29);
  });
}
let voiceUnavailable=false;
function speak(text=''){
  if(text&&(!soundEnabled||voiceUnavailable))return;
  if(nativeHost){window.chrome?.webview?.postMessage('say:'+text.slice(0,86));return}
  if(!window.speechSynthesis)return;
  speechSynthesis.cancel();
  if(!text)return;
  const voice=speechSynthesis.getVoices().find(v=>v.localService&&/^zh[-_]CN/i.test(v.lang));
  if(!voice)return;
  const line=new SpeechSynthesisUtterance(text);
  line.lang='zh-CN';line.voice=voice;line.rate=1.21;speechSynthesis.speak(line);
}
if(nativeHost)window.chrome?.webview?.addEventListener('message',e=>{
  if(e.data==='voice-unavailable'){voiceUnavailable=true;toast('本机没有可用的中文语音，保留音效。')}
});
function party(seed=Date.now()){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const items=[];let s=seed+32;
  const random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
  for(let i=0;i<68;i++){
    const item=document.createElement('i');
    item.style.cssText='--x:'+100*random()+'%;--t:'+(1.5+1.5*random())+'s;--d:'+(.6*random())+'s;--a:'+(random()*1100-550)+'deg;--dx:'+(random()*450-225)+'px;background:'+inkColors[1+i%5];
    items.push(item);
  }
  clearTimeout(partyHandle);$('confetti').replaceChildren(...items);
  partyHandle=setTimeout(()=>$('confetti').replaceChildren(),3850);
}
function publicView(r){
  const q=r.question,total=q.parts.length,win=r.hits.size===total,pass=passed(r);
  const secret=!r.done&&(conceal||r.demo);
  const tokens=secret?[]:q.tokens.map(({key,text})=>({key,text}));
  const latest=r.log[0];
  let speech=latest?.text||(r.demo?(r.easyDemo?'七笔？我猜三笔就够了！':'来吧，这一局我猜！'):r.done?'这题我先记在小本本上。':q.story?'放手画，我负责脑补！':'第一笔，给我一点灵感！');
  if(!r.demo&&latest)speech=q.story?('我猜，'+latest.text+'？'):('我猜是'+latest.text+'？');
  if(r.demo&&latest&&speech.length>10&&!r.easyDemo){
    speech=speech.replace(/^(.*?[！，])(?=.{3})/,'$1\n').replace('她在月球上给','她在月球上\n给');
  }
  if(r.done&&win&&!q.story)speech='猜中了！是'+q.text+'！';
  const waiting=!r.demo&&!practice&&!config;
  if(waiting&&!latest&&!r.done)speech='你随手画，我放胆猜！';
  const offlineSpeech=!r.demo&&(latest?latest.source==='offline':!config&&practice);
  const speaker=r.demo?'预演猜猜员':!offlineSpeech?'AI 猜猜员':q.story?'离线脑补':'离线猜图';
  const engine=r.demo?'剧本演示':waiting?'等待连接':r.busy?'正在看图…':config?(r.fault?'请求暂停':config.freq?'自动猜图':'手动猜图'):q.story?'按轮廓编故事':'本地轮廓匹配';
  const missing=q.parts.filter(p=>!r.hits.has(p.key)).map(p=>p.word);
  let caption=!secret?hintFor(q):'';
  if(r.done){
    if(win)caption=r.demo?(r.easyDemo?'七笔画完，两项全中。轮到你了！':'五条线索，全猜中了！碗里还剩几颗豌豆？'):'全部命中！这一局拿下了。';
    else caption=(r.reason==='timeout'?'时间到！':'')+(pass?'过关啦！':'')+'还差「'+missing.join('」「')+'」';
  }else if(pass&&!r.demo){
    caption=secret?'过关啦！可以继续画，也可以换一题。':'过关啦！再补「'+missing.join('」「')+'」就能全中。';
  }
  const subtitle=r.demo?(r.log.length?'预演 · 第 '+r.log.length+' 猜':'预演中'):config?'本轮请求 '+r.requests+' 次':r.log.length?'共猜 '+r.log.length+' 次':'';
  return {
    tokens,hiddenText:secret?(r.demo?(r.easyDemo?'只画七笔，你能比 AI 先猜到吗？':'猜一猜，画里到底发生了什么？'):'题目已藏好，画给大家看！'):'',
    caption,pass,needed:passMark(q),win:r.done&&win,done:r.done,sec:r.sec,duration:r.demo?r.duration:clockLength,
    parts:q.parts.map(p=>({name:p.name,key:p.key,hit:r.hits.has(p.key)})),
    hits:r.hits.size,number:r.number,score:r.demo?Number(pass):wins,speaker,engine,
    active:!!config&&!r.demo&&!r.fault,busy:!!r.busy,speech,subtitle,demo:!!r.demo,
    hasDrawing:r.demo||!!pen.bounds||pen.pointer!==null,
    records:r.log.slice(1,r.demo?5:14).map(item=>({name:talkName[item.source],text:item.text})),
    note:r.demo?r.note:r.done?(win?'全中！给画手一点掌声！':'下一位，准备上场！'):'你猜到了吗？',
    empty:r.demo?'从几根线条开始，看看会猜成什么。':waiting?'点击「接入 API」填写视觉模型，或点上方「看演示」。':config?(config.freq?'停笔后自动猜，猜对的部分会亮起来。':'画好后点「现在猜」，或按 G 键。'):'离线练习按轮廓联想，完整看图请接入 API。'
  };
}
function showTime(sec,duration,done,demo){
  changeText('time',sec);
  $('timebar').style.transform='scaleX('+Math.max(0,Math.min(1,sec/duration))+')';
  $('ticket').classList.toggle('ending',!demo&&sec<=10&&!done);
}
function display(v){
  document.body.classList.toggle('demoing',v.demo);
  $('ticket').classList.toggle('revealed',v.done);$('ticket').classList.toggle('won',v.win);
  $('ticket').classList.toggle('pass',v.pass);
  changeText('ticketName',v.done?'揭晓':v.demo?'预演':'画题');
  changeText('round',countText(v.number));
  const words=v.tokens.map(tok=>{
    const seg=document.createElement('span');
    seg.textContent=tok.text;
    const style=['look','extra'].includes(tok.key)?'modifier':['when','where','how'].includes(tok.key)?'adverb':'';
    const p=v.parts.find(part=>part.key===tok.key);
    seg.className='chunk '+(p?.hit?'solved':style);
    if(p)seg.title=p.name+(p.hit?' · 已猜中':'');
    return seg;
  });
  if(v.hiddenText)changeText('word',v.hiddenText);else $('word').replaceChildren(...words);
  const len=$('word').textContent.length;
  $('word').className=len>42?'extra-long':len>28?'long':'';
  changeText('caption',v.caption);$('caption').hidden=!v.caption;
  showTime(v.sec,v.duration,v.done,v.demo);
  changeText('score',v.score);changeText('speaker',v.speaker);changeText('engine',v.engine);
  $('stateDot').classList.toggle('on',v.active||v.win);$('bot').classList.toggle('thinking',v.busy);
  const bubble=$('bubble');
  if($('guess').textContent!==v.speech){
    changeText('guess',v.speech);bubble.classList.remove('pop');
    void bubble.offsetWidth;bubble.classList.add('pop');
  }
  bubble.classList.toggle('win',v.win);bubble.classList.toggle('wrap',v.speech.length>30);
  changeText('hitLabel',v.win?'全部猜中！':v.done?'本轮结算':'累计猜中');
  $('target').hidden=v.win||v.parts.length===1;
  changeText('target',v.pass?'已过关':v.done?'再来一局':'猜中 '+v.needed+' 项过关');
  $('target').classList.toggle('pass',v.pass);
  changeText('count',v.hits+' / '+v.parts.length);
  const bar=$('parts');
  bar.style.setProperty('--num',v.parts.length);bar.classList.toggle('many',v.parts.length>5);
  bar.replaceChildren(...v.parts.map(p=>{
    const el=document.createElement('span');el.textContent=p.name;el.className='part'+(p.hit?' hit':'');
    el.setAttribute('aria-label',p.name+(p.hit?'已猜中':'未猜中'));return el;
  }));
  changeText('status',v.subtitle);
  const history=v.records.map(entry=>{
    const el=document.createElement('div');el.className='record';
    const tag=document.createElement('b'),text=document.createElement('span');
    tag.textContent=entry.name;text.textContent=entry.text;el.append(tag,text);return el;
  });
  if(!history.length){
    const empty=document.createElement('div');empty.className='empty';empty.textContent=v.empty;history.push(empty);
  }
  $('log').replaceChildren(...history);
  $('hint').hidden=v.hasDrawing||v.done;
  changeText('showNote',v.demo?v.note:'');
}
function render(){
  if(playingDemo||!round)return;
  display(publicView(round));
  const q=round.question;
  $('mode').value=deckMode;$('levels').hidden=!q.story;$('edit').hidden=!q.story;
  document.querySelectorAll('[data-level]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.level)===q.tier));

  $('hide').hidden=round.done;setIcon($('hide'),conceal?'eye':'eyeOff');labelButton('hide',conceal?'看题':'藏题');
  $('reveal').hidden=round.done;$('guessTools').hidden=round.done;
  $('souvenir').hidden=!round.done||!pen.bounds;
  labelButton('next',round.done||passed(round)?'下一题':'换一题');
  $('ask').hidden=!config;$('ask').disabled=round.busy||!pen.bounds||round.done||pen.pointer!==null;
  labelButton('ask',round.busy?'猜图中…':round.fault?'重试':'现在猜');
  $('settings').classList.toggle('connected',!!config&&!round.fault);labelButton('settings',round.fault?'检查 API':config?'API 已启用':'API 设置');
  changeText('error',round.fault||'');$('error').hidden=!round.fault||round.done;
  if(!config&&!practice){
    $('ask').hidden=false;$('ask').disabled=false;labelButton('ask','接入 API');
  }
  $('guessTools').hidden=round.done||(!config&&practice);
  changeText('hintTitle',q.tier===0&&!conceal?'按住左键，画歪了也没关系':'按住鼠标左键，画下第一笔');
  changeText('hintSub',!config&&!practice?'可先试画 · 接入 API 后开始计时':'落笔开始计时 · 右键撤销');
  pen.update();
}
