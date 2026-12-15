// A local-only souvenir. Neither the answer nor these rendered pixels enter imageFor().
function paintPoster(){
  const surface=$('poster'),c=surface.getContext('2d');
  const colors={ink:'#242239',purple:'#5846e9',yellow:'#ffe16b',mint:'#abf0c8',white:'#fff',lav:'#e7e3ff'};
  const {ink,purple,yellow,mint,white,lav}=colors;
  const q=round.question,chosen=round.log[Number($('quote').value)];
  function card(x,y,w,h,r,bg,shadow=true){
    const border=(dx,dy,fill)=>{c.beginPath();c.roundRect(x+dx,y+dy,w,h,r);c.fillStyle=fill;c.fill();c.lineWidth=4;c.strokeStyle=ink;c.stroke()};
    if(shadow)border(6,8,ink);border(0,0,bg);
  }
  function font(px,weight=800){c.font=weight+' '+px+'px "Microsoft YaHei UI","Microsoft YaHei",sans-serif'}
  function text(s,x,y,px,tint=ink,weight=800){
    font(px,weight);c.fillStyle=tint;c.textBaseline='middle';c.fillText(s,x,y);
  }
  function paragraph(s,x,y,w,h,size){
    const chars=Array.from(s);
    let lines;
    do{
      font(size);lines=[''];
      for(const ch of chars){
        const line=lines.at(-1);
        if(c.measureText(line+ch).width>w&&line.length)lines.push(ch);
        else lines[lines.length-1]+=ch;
      }
      if(lines.length*size*1.32<=h||size<=20)break;size--;
    }while(true);
    for(let i=0;i<lines.length;i++)text(lines[i],x,y+h/2+(i-(lines.length-1)/2)*size*1.32,size);
  }
  c.fillStyle='#fbf9ef';c.fillRect(0,0,surface.width,surface.height);
  c.fillStyle='#eae7de';
  for(let y=15;y<1000;y+=20)for(let x=15;x<1600;x+=20)c.fillRect(x,y,2.5,2.5);
  text('你画',55,75,61);text('AI',189,75,66,purple,900);text('猜',270,75,61);
  c.save();c.translate(350,48);c.rotate(-.075);card(0,0,144,55,11,yellow,false);text('社团节',22,28,32);c.restore();
  text('第 '+countText(round.number)+' 题',1298,73,34);
  c.save();c.translate(1498,65);c.rotate(.2);c.fillStyle=yellow;c.lineWidth=4;c.strokeStyle=ink;
  const star=new Path2D('M0 -38L11 -13L38 -10L18 9L23 37L0 23L-25 37L-18 9L-39 -10L-12 -13Z');c.fill(star);c.stroke(star);c.restore();
  card(54,145,1482,170,26,yellow);
  text('画题',87,228,34);
  c.save();c.strokeStyle='#8c733b';c.lineWidth=3;c.beginPath();c.moveTo(187,170);c.lineTo(187,289);c.stroke();c.restore();
  paragraph(q.text,221,155,1274,150,46);
  card(54,355,930,577,28,white);
  c.fillStyle='#e2dfef';for(let y=379;y<918;y+=26)for(let x=78;x<967;x+=26){c.beginPath();c.arc(x,y,1.7,0,7);c.fill()}
  const scale=Math.min(890/board.width,541/board.height);
  c.drawImage(board,519-board.width*scale/2,644-board.height*scale/2,board.width*scale,board.height*scale);
  card(1016,355,520,577,28,lav);
  text(chosen?.source==='api'?'AI 猜的是':chosen?'离线猜的是':'本局画作',1052,412,33,purple);
  card(1050,464,449,278,19,white);
  paragraph(chosen?chosen.text:'等你来猜！',1072,476,404,252,42);
  text('累计猜中',1052,806,32);
  text(round.hits.size+' / '+q.parts.length,1340,806,46,purple);
  const width=(448-(q.parts.length-1)*8)/q.parts.length;
  q.parts.forEach((part,i)=>{
    const x=1051+i*(width+8);
    card(x,848,width,52,10,round.hits.has(part.key)?mint:white,false);
    const size=q.parts.length>5?20:24;
    text(part.name,x+width/2-size,875,size);
  });
}
function setupPoster(){
  const panel=$('photoPanel'),quote=$('quote');
  $('souvenir').onclick=()=>{
    if(!round.done||!pen.bounds||playingDemo)return;
    quote.replaceChildren(...round.log.map((item,i)=>new Option(item.text,''+i)));
    $('quoteLabel').hidden=quote.hidden=!round.log.length;
    changeText('saveResult','');paintPoster();panel.showModal();
  };
  quote.onchange=()=>{changeText('saveResult','');paintPoster()};
  $('savePhoto').onclick=()=>{
    const url=$('poster').toDataURL('image/png');
    if(nativeHost){
      window.chrome.webview.postMessage('poster:'+url);
    }else{
      const a=document.createElement('a');
      a.download='你画AI猜-社团节-第'+countText(round.number)+'题.png';a.href=url;a.click();
    }
  };
  if(nativeHost)window.chrome.webview.addEventListener('message',e=>{
    if(e.data==='poster-saved')changeText('saveResult','已保存到你选择的文件夹。');
    if(e.data==='poster-failed')changeText('saveResult','没有保存成功，请换一个有写入权限的文件夹。');
  });
}
