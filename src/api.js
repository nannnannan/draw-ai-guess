const apiPanel=$('panel'),base=$('base'),key=$('key'),envKey=$('envKey'),testResult=$('testResult');
let hasEnv=false,testCall=null,activeCall=null,pendingGuess,prevSentAt=0;
async function callAPI(cfg,image,signal,mode='word'){
  const headers={'Content-Type':'application/json'};
  if(nativeHost)headers['X-Draw-ID']=crypto.randomUUID();
  const cancel=()=>window.chrome?.webview?.postMessage('cancel:'+headers['X-Draw-ID']);
  if(nativeHost)signal.addEventListener('abort',cancel,{once:true});
  try{
    const response=await fetch('/api/guess',{method:'POST',headers,signal,
      body:JSON.stringify({base:cfg.base,model:cfg.model,key:cfg.key,env:cfg.env,image,mode})});
    const result=await response.json();
    if(!response.ok||typeof result.guess!=='string'||!cleanGuess(result.guess))throw Error(result.error||'模型没有返回可用的答案。');
    return result.guess;
  }finally{signal.removeEventListener('abort',cancel)}
}
function describeError(e){return e instanceof TypeError?(nativeHost?'请求未完成，请检查接口地址或重启游戏。':'本机服务连接失败，请重新双击启动脚本。'):e.message}
function updateSettings(){
  const officialURL=/^https:\/\/api\.openai\.com(?:\/v1(?:\/chat\/completions)?)?\/*$/.test(base.value.trim());
  $('envRow').hidden=!hasEnv||!officialURL;
  if($('envRow').hidden)envKey.checked=false;
  key.disabled=envKey.checked;
  if(key.disabled)key.value='';
  key.placeholder=envKey.checked?'使用本机环境密钥':'只保留在页面内，刷新后清除';
}
function edited(){
  testCall?.abort();testCall=null;$('test').disabled=false;testResult.textContent='';
}
function readConfig(){
  const cfg={base:base.value.trim(),model:$('model').value.trim(),env:envKey.checked,key:key.value.trim(),freq:Number($('freq').value)};
  let url;try{url=new URL(cfg.base)}catch{throw Error('请填完整的接口地址。')}
  const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if(url.username||url.password||url.search||url.hash||!(url.protocol==='https:'||(local&&url.protocol==='http:')))throw Error('请使用 HTTPS 地址，或本机 HTTP 地址。请勿将密钥写入网址。');
  if(!cfg.model)throw Error('请填写支持图片输入的模型名。');
  if(!local&&!cfg.key&&!cfg.env)throw Error('请填密钥，或勾选使用本机密钥。');
  return cfg;
}
function setupAPI(){
  if(hosted)fetch('/api/status').then(res=>res.json()).then(info=>{
    hasEnv=info.env;updateSettings();
    if(!info.scenes)toast('旧版服务无法猜长句。请关闭旧服务，重新双击启动脚本。');
  }).catch(()=>{});
  $('settings').onclick=()=>{
    $('fileInfo').hidden=hosted;$('apiForm').hidden=!hosted;
    if(config){
      base.value=config.base;$('model').value=config.model;key.value=config.key;envKey.checked=config.env;$('freq').value=config.freq;
    }
    edited();updateSettings();apiPanel.showModal();
  };
  apiPanel.addEventListener('close',()=>{edited();key.value=''});
  base.oninput=()=>{key.value='';edited();updateSettings()};
  envKey.onchange=()=>{edited();updateSettings()};
  key.oninput=$('model').oninput=edited;
  $('test').onclick=async()=>{
    let cfg;try{cfg=readConfig()}catch(e){testResult.textContent=e.message;return}
    const request=testCall=new AbortController();
    $('test').disabled=true;testResult.textContent='正在发送一张房子简笔画…';
    try{
      const result=await callAPI(cfg,imageFor(true),request.signal);
      if(testCall===request)testResult.textContent='已收到「'+result+'」，示例画的是房子。';
    }catch(e){if(testCall===request)testResult.textContent=describeError(e)}
    finally{if(testCall===request){testCall=null;$('test').disabled=false}}
  };
  function apply(next){
    cancelGuess();config=next;practice=!next;prevSentAt=0;round.fault='';round.lastVersion=round.version;
    key.value='';envKey.checked=false;apiPanel.close();
    if(!next&&!round.question.story&&!Object.hasOwn(types,round.question.text)&&!round.start&&!round.done)newRound();
    else{
      if(next&&pen.bounds&&!round.done)startRoundClock();
      render();
    }
    toast(next?'已启用视觉模型。继续作画或点击「现在猜」。':'已切换到离线模式。');
  }
  $('enable').onclick=()=>{try{apply(readConfig())}catch(e){testResult.textContent=e.message}};
  $('offline').onclick=()=>apply(null);
  $('ask').onclick=()=>{if(!config)$('settings').click();else requestGuess(true)};
}
function cancelGuess(){
  clearTimeout(pendingGuess);
  activeCall?.abort();activeCall=null;
  if(round)round.busy=false;
}
function schedule(){
  clearTimeout(pendingGuess);
  if(!canPlay()||!pen.bounds||pen.pointer!==null||round.busy||round.fault||round.lastVersion===round.version)return;
  if(config?!config.freq:!practice)return;
  const delay=config?Math.max(680,prevSentAt+config.freq*1000-Date.now()):round.question.story?520:0;
  if(delay===0)requestGuess(false);
  else pendingGuess=setTimeout(()=>requestGuess(false),delay);
}
async function requestGuess(manual){
  if(!canPlay()||!pen.bounds||pen.pointer!==null||round.busy||(!manual&&(round.fault||round.lastVersion===round.version)))return;
  clearTimeout(pendingGuess);
  round.lastVersion=round.version;
  if(!config){
    if(!practice)return;
    const label=contour(pen.bounds);
    const line=round.question.story?adlibs[label][round.log.filter(item=>item.label===label).length%2]:label;
    addGuess(line,'offline',label);
    return;
  }
  const request=activeCall=new AbortController(),originRound=round;
  round.busy=true;round.requests++;round.fault='';prevSentAt=Date.now();render();
  try{
    const mode=!round.question.story?'word':round.question.parts.length<=3?'quick':'scene';
    const answer=await callAPI(config,imageFor(),request.signal,mode);
    if(request===activeCall&&round===originRound&&!round.done&&!playingDemo){
      tick();if(!round.done)addGuess(answer,'api');
    }
  }catch(e){
    if(request===activeCall&&round===originRound)round.fault=describeError(e);
  }finally{
    if(request===activeCall){activeCall=null;round.busy=false;render();schedule()}
  }
}
