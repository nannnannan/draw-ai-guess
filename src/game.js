const decks=new Map();
function drawIndex(name,n){
  let d=decks.get(name);
  if(!d){d={remaining:[],last:-1};decks.set(name,d)}
  if(!d.remaining.length)d.remaining=createDeck(n,d.last);
  return d.last=d.remaining.pop();
}
function pick(){
  if(deckMode==='scene'){
    const pool=festivalDecks[level];
    return pool[drawIndex('festival-'+level,pool.length)];
  }
  const wild=deckMode==='wild';
  const words=(wild?Object.keys(types).slice(-3):Object.keys(types).slice(0,-3)).concat(config?more[wild?1:0]:[]);
  let next=words[drawIndex(deckMode+!!config,words.length)];
  if(round?.question.text===next)next=words[drawIndex(deckMode+!!config,words.length)];
  return makeClassic(next);
}
function canPlay(){return !playingDemo&&round&&!round.done&&!document.querySelector('dialog[open]')}
function newRound(q=pick(),count=true){
  cancelGuess();speak();clearInterval(clockHandle);$('confetti').replaceChildren();
  const number=round?round.number+Number(count):1;
  round={question:q,number,hits:new Set(),log:[],sec:clockLength,done:false,counted:false,
    version:0,lastVersion:0,busy:false,requests:0,start:0,deadline:0,fault:''};
  pen.reset();render();
  if(number>1)playTone('new');
}
function confirmSwitch(action,description='换题将清空画板和本轮进度。'){
  if(round.done||(!pen.bounds&&!round.log.length&&!round.hits.size)){action();return}
  changeText('confirmText',description);
  $('confirmGo').onclick=()=>{$('confirmPanel').close();action()};
  $('confirmPanel').showModal();
}
function finish(reason){
  if(playingDemo)return;
  const wasFull=round.celebrated,win=round.hits.size===round.question.parts.length;
  round.done=true;round.reason=reason;round.celebrated=win;
  updateScore(round);
  cancelGuess();clearInterval(clockHandle);
  if(pen.pointer!==null){
    const pointer=pen.pointer;pen.pointer=null;
    if(board.hasPointerCapture(pointer))board.releasePointerCapture(pointer);
    pen.bounds=drawingBounds();
  }
  if(win&&!wasFull){playTone('win');party()}
  else if(!win){
    $('confetti').replaceChildren();
    if(reason==='timeout')playTone(passed(round)?'hit':'timeout');
  }
  if($('confirmPanel').open)$('confirmPanel').close();
  render();
}
function tick(){
  if(!round.start||round.done||playingDemo)return;
  const next=Math.max(0,Math.ceil((round.deadline-Date.now())/1000));
  if(next===round.sec)return;
  round.sec=next;showTime(next,clockLength,round.done,false);
  if(next>0&&next<=5)playTone('tick');
  if(!next)finish('timeout');
}
function startRoundClock(){
  if(round.start||round.done)return;
  round.start=Date.now();round.deadline=round.start+1000*clockLength;
  clockHandle=setInterval(tick,100);
}
function onDrawingStart(isErasing){
  clearTimeout(pendingGuess);
  if(isErasing)cancelGuess();
  if(config||practice)startRoundClock();
  $('ask').disabled=true;
}
function onDrawingChanged(replace){
  if(replace)cancelGuess();
  round.version++;
  if(!pen.bounds)round.lastVersion=round.version;
  render();schedule();
}
function addGuess(raw,source,label=''){
  if(round.done||playingDemo)return;
  const text=cleanGuess(raw);if(!text)return;
  const old=round.hits.size;
  const match=judge(round.question,text);
  for(const k of match)round.hits.add(k);
  if(text!==round.log[0]?.text||round.log[0]?.source!==source){round.log.unshift({text,source,label});speak(text)}
  if(round.hits.size===round.question.parts.length){finish('won');return}
  updateScore(round);
  playTone(round.hits.size>old?'hit':'guess');render();
}
function setupEditor(){
  const fields=slots.map((def,i)=>{
    const label=document.createElement('label'),input=document.createElement('input');
    label.textContent=def.label;input.id='field-'+def.key;input.placeholder=def.hint;
    input.autocomplete='off';input.maxLength=120;input.required=i===2;
    label.append(input);$('slotFields').append(label);return input;
  });
  function values(){
    return fields.map((field,i)=>{
      const raw=field.value.trim().replaceAll('｜','|');
      let [word,...rest]=raw.split('|');
      word=word.trim().replace(/^[、。，！；]+|[、。，！；]+$/g,'');
      if(i<2)word=word.replace(/的$/,'');
      if(!word)return '';
      if(!rest.length&&word===round.question.parts.find(p=>p.i===i)?.word)return round.question.row[i];
      const known=storyRows.find(row=>row[i].split('|')[0]===word);
      if(known&&!rest.length)return known[i];
      return [word,...rest].join('|');
    });
  }
  function preview(){
    const row=values();
    fields.forEach((field,i)=>{
      const body=row[i].split('|')[0];
      field.setCustomValidity((field.required&&!body)?'请填写这一项。':body.length>14?'请用 14 个字以内描述这一项。':'');
    });
    const needsAction=!row[6]&&(!(row[0]||row[1])||row[3]||row[4]||row[5]);
    if(needsAction)fields[6].setCustomValidity('请补一个动作，或只填主角和装扮。');
    changeText('preview',row[2]&&!needsAction?makeStory(row,-1).text:'需要主角和特征，或者主角和动作。');
    return row;
  }
  $('edit').onclick=()=>{
    fields.forEach((field,i)=>field.value=round.question.parts.find(p=>p.i===i)?.word||'');
    preview();$('editor').showModal();
  };
  $('editForm').oninput=()=>preview();
  $('shuffle').onclick=()=>{
    const row=storyRows[drawIndex('editor',storyRows.length)];
    for(const i of [0,1,3,4,5])if(fields[i].value||i===1||(i===5&&fields[6].value))fields[i].value=row[i].split('|')[0];
    preview();
  };
  $('editForm').onsubmit=e=>{
    e.preventDefault();const row=preview();
    if(!$('editForm').reportValidity())return;
    const same=round.question.parts.length===row.filter(Boolean).length&&round.question.parts.every(p=>row[p.i]===round.question.row[p.i]);
    const q=same?round.question:makeStory(row,-1);$('editor').close();
    confirmSwitch(()=>newRound(q,!!round.start||round.done),'改题会开始新一局，当前画板和本轮进度将清空。');
  };
  $('referee').onclick=()=>{
    $('choices').replaceChildren(...round.question.parts.map(part=>{
      const label=document.createElement('label'),check=document.createElement('input');
      check.type='checkbox';check.value=part.key;check.checked=round.hits.has(part.key);
      label.append(check,' '+part.name+(conceal&&!round.done?'':' · '+part.word));return label;
    }));
    $('judgePanel').showModal();
  };
  $('judgeForm').onsubmit=e=>{
    e.preventDefault();$('judgePanel').close();
    round.hits=new Set(Array.from($('choices').querySelectorAll(':checked'),el=>el.value));
    if(round.done||round.hits.size===round.question.parts.length)finish('judge');
    else{updateScore(round);if(round.hits.size)startRoundClock();render()}
  };
}
function setupHost(){
  setupPen();setupEditor();setupAPI();setupDemo();setupPoster();
  document.querySelectorAll('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',schedule));
  $('sound').onclick=async()=>{
    try{
      audioContext??=new AudioContext();
      if(audioContext.state==='suspended')await audioContext.resume();
      soundEnabled=!soundEnabled;
      setIcon($('sound'),soundEnabled?'sound':'mute');
      $('sound').title=soundEnabled?'关闭音效':'开启音效';
      $('sound').setAttribute('aria-label',$('sound').title);
      if(soundEnabled){playTone('new');toast('已开启音效和本机中文播报。')}else speak();
    }catch{toast('当前浏览器不支持音效。')}
  };
  $('hide').onclick=()=>{conceal=!conceal;render()};
  $('mode').onchange=()=>{
    const value=$('mode').value;$('mode').value=deckMode;
    confirmSwitch(()=>{deckMode=value;newRound()});
  };
  document.querySelectorAll('[data-level]').forEach(btn=>btn.onclick=()=>{
    const value=Number(btn.dataset.level);
    if(round.question.tier===value)return;
    confirmSwitch(()=>{
      level=value;
      newRound(pick(),!!round.start||round.done);
    },'切换难度会重置本轮画板、计时和已猜中的部分。');
  });
  $('next').onclick=()=>passed(round)?newRound():confirmSwitch(()=>newRound());
  $('reveal').onclick=()=>finish('reveal');
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.repeat||document.querySelector('dialog[open]')||/^(?:INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;
    if(playingDemo){if(e.key==='Escape')exitDemo();return}
    const k=e.key.toLowerCase();
    if(e.ctrlKey||e.metaKey){
      if(k==='z'||k==='y'){e.preventDefault();pen.change(k==='y'||e.shiftKey?'redo':'undo')}
      return;
    }
    if(k==='e')$('eraser').click();
    if(k==='h'&&!round.done)$('hide').click();
    if(k==='g'&&config)$('ask').click();
  });
  newRound();
  if(location.hash==='#api'){
    history.replaceState(null,'',location.href.split('#')[0]);
    $('settings').click();
  }
  if(location.hash==='#demo')startDemo();
}
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{toast('浏览器未允许全屏，电脑上也可以按 F11。')}
};
document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement;
  setIcon($('full'),on?'normal':'full');$('full').title=on?'退出全屏':'全屏';
  $('full').setAttribute('aria-label',$('full').title);
});
setupHost();
