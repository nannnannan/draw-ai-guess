// Original marker illustration, drawn by stroke length. Coordinates are in a 1120 × 620 space.
let demoLayers=null;
function makeIllustration(){
  const layers=[];
  const ink='#252139',white='#fffefa',yellow='#ffda52',coral='#ff7770',blue='#68d8ec',skin='#ffdbc0',mint='#87e3bb',hair='#423451',grey='#d7d4eb';
  function path(at,duration,d,fill='',width=5,color=ink,group=''){
    layers.push({at,duration,d,shape:new Path2D(d),fill,width,color,group});
  }
  function ellipse(at,duration,x,y,a,b,fill='',sw=5,stroke=ink,group=''){
    path(at,duration,'M'+(x-a)+' '+y+'a'+a+' '+b+' 0 1 0 '+(2*a)+' 0a'+a+' '+b+' 0 1 0 '+(-2*a)+' 0Z',fill,sw,stroke,group);
  }
  const dot=(at,x,y,r,fill=ink,group='')=>ellipse(at,85,x,y,r,r,fill,0,ink,group);
  function shine(at,x,y,s,fill=yellow){
    path(at,250,'M'+x+' '+(y-s)+'q2 '+(s-2)+' '+s+' '+s+'q-'+(s-2)+' 2 -'+s+' '+s+'q-2 -'+(s-2)+' -'+s+' -'+s+'q'+(s-2)+' -2 '+s+' -'+s+'Z',fill,3.7);
  }
  // Moon and craters.
  path(8390,1070,'M17 514Q71 443 173 425Q314 391 468 406Q681 373 921 426Q1030 447 1103 506L1106 603Q558 622 14 603Z','#efedff',0);
  path(8400,1190,'M17 514Q71 443 173 425Q314 391 468 406Q681 373 921 426Q1030 447 1103 506','',6);
  ellipse(9000,330,126,503,75,21,'#c3bee7',4.5);
  path(9110,200,'M62 504Q128 480 192 503M98 543q27 12 52 1M33 565q34 17 49 3','',3.2);
  ellipse(9480,210,220,453,30,8,grey,3.5);
  ellipse(9410,270,1024,501,50,16,'#c7c1ed',4);
  path(9560,270,'M983 504q36-19 84-1M1012 532q22 10 48 1M139 463l20-3M72 457l13-5','',3.4);
  dot(9370,57,532,4);dot(9440,42,542,2.7);dot(9410,209,563,4);
  ellipse(9600,220,1047,577,36,10,'#cbc6ee',3.6);
  // A flag with a cheese-coloured crescent.
  path(9940,360,'M115 432L92 257M105 432l13-3 15 4','',5);
  path(10100,320,'M94 266Q113 249 153 261Q185 274 209 253L220 321Q194 340 161 328Q126 316 103 334Z',coral,4.5);
  path(10310,250,'M158 278Q142 302 177 305Q146 324 135 301Q130 281 158 278Z',yellow,3.5);
  dot(10100,92,256,6);
  // The Earth is also watching the ladle.
  ellipse(9240,880,927,116,77,77,'#93c5ff',5.5);
  path(9610,450,'M874 63Q898 38 938 41L930 58 910 64 905 79 886 79 878 99 856 90Q858 80 874 63Z',mint,3.5);
  path(9810,430,'M977 61Q1005 86 1002 125L976 120 969 144 956 134 949 112 933 108 929 89 950 78 956 63Z',mint,3.5);
  path(9950,350,'M855 134Q873 124 886 137L904 148 898 168 878 171Q862 157 855 134Z',mint,3.5);
  path(10200,330,'M959 169q-13-8-20 2t-3 20l18-4 13-9z',mint,3.3);
  path(10430,480,'M846 104C786 138 795 181 884 164Q1000 147 1035 84Q1043 67 995 74','',3.3,ink);
  dot(10780,1025,66,6,yellow);
  // Distant stars and doodle orbits.
  [[76,146,21],[208,80,13],[680,72,24],[783,135,11],[723,173,10],[1050,211,23],[1009,348,10],[52,360,13],[183,373,14],[611,113,8]].forEach(([x,y,s],i)=>shine(9820+120*i,x,y,s,i%4===1?white:yellow));
  [[120,78],[66,192],[240,133],[73,309],[157,208],[659,178],[722,100],[803,71],[1057,139],[1032,284],[975,385]].forEach(([x,y],i)=>dot(10200+i*80,x,y,i%3===0?4:3,'#5f528b'));
  path(10900,320,'M157 157l31-24m-17 33 16-10M604 53l17-18M1062 296l26-17m-19 28 18-11','',3.5);
  // Body, apron and sleeves.
  path(4820,620,'M340 285Q269 291 236 345L300 410L286 515L568 517L544 405L608 365Q580 295 496 287Z',mint,6);
  path(5020,330,'M365 279L365 325Q407 361 452 321L451 273Z',skin,5);
  path(5240,310,'M306 302L332 291L353 356L475 353L484 291L510 296L513 427L522 513L308 513L316 392Z',white,5.5);
  path(5450,220,'M351 377H479M409 396Q430 417 455 396','',3.5,'#706587');
  ellipse(5530,110,344,367,6,6,yellow,3);
  ellipse(5570,110,489,366,6,6,yellow,3);
  path(5520,380,'M269 313Q230 324 218 375L270 416L326 348Z','#65cda7',5.5);
  path(5640,290,'M532 298Q582 299 601 354L546 384L516 351Z','#65cda7',5);
  path(5730,400,'M545 376Q555 417 599 415Q633 413 657 368L623 332L593 353L583 343Z',skin,5);
  path(5790,220,'M539 354L588 327L601 348L547 378Z',white,4.5);
  // Hair, face and curled fringe. Goggles are drawn first on the timeline.
  path(2260,450,'M273 119C206 93 250 9 309 32C344 1 392 36 373 80L306 121Z',hair,6);
  path(2420,230,'M261 85q-5-34 30-35m41 3q18 0 17 20','',5,'#8a7193');
  path(2490,210,'M273 109Q302 66 345 76L353 102 301 129Z',coral,4.5);
  path(2350,660,'M286 245Q239 232 249 174Q249 94 338 70Q427 33 493 92Q544 116 541 197Q561 246 507 280L315 272Z',hair,6);
  path(2640,330,'M308 208Q283 177 264 204C249 223 281 256 309 243M517 193Q547 169 554 196T520 232',skin,5);
  path(2540,670,'M304 157Q321 97 420 102Q509 97 528 169L527 215C551 272 481 314 418 311C333 321 284 267 304 218Z',skin,5.5);
  path(2920,440,'M300 181Q287 126 340 86Q393 51 478 92Q512 105 520 139Q487 142 461 113Q437 146 412 145Q422 129 423 115Q383 151 347 140Q356 129 359 119Q338 163 300 181Z',hair,4.8);
  path(3040,270,'M303 121q21-32 66-39m20-4 16-1M280 214l9 9','',4.4,'#917e9e');
  path(3080,240,'M307 233l-18 5 5 10','',3.5);
  ellipse(3130,150,296,253,10,12,yellow,3.5);
  path(3160,230,'M291 167L344 180L339 208L290 194Z',coral,4.5);
  path(3240,220,'M507 158l34-5 3 24-33 7Z',coral,4);
  path(3260,260,'M343 145q13-14 36-9M459 132q22-10 36 2','',6);
  ellipse(3340,130,349,245,22,10,'#ffa9a5',0);
  ellipse(3390,140,491,232,20,9,'#ffa9a5',0);
  path(3570,240,'M409 222q-6 16 12 12M432 258q10-13 17-5l-4 7 7 6q-11 8-22 0','',4.5);
  path(3670,240,'M322 239l-4 6m15-5-3 7M505 228l-2 7m10-7-2 6','',3.4,'#da625f');
  // A pair of large, slightly mismatched swim goggles.
  path(1190,280,'M416 184Q428 172 442 182L443 202Q429 192 414 205Z',blue,4.6);
  ellipse(80,650,374,194,51,45,'#6bcef6',5.8);
  ellipse(740,600,477,184,48,43,'#6bcef6',5.8);
  ellipse(1680,270,375,194,39,33,'#e5f9ff',3.9);
  ellipse(1960,280,478,184,36.5,31,'#e5f9ff',3.9);
  path(3550,130,'M343 192l18-19M451 183l18-18M349 198l10-10M457 189l6-6','',5.4,white);
  ellipse(3800,180,389,197,8,13,ink,1,ink,'eye');
  ellipse(3970,180,492,189,8,13,ink,1,ink,'eye');
  dot(4040,391,191,2.7,white,'eye');dot(4140,494,183,2.7,white,'eye');
  path(4160,240,'M386 220l7 1M482 211l8 1','',3.3,'#7196aa');
  // Counter and space cafeteria.
  path(6250,490,'M215 488Q545 481 963 489L992 542Q671 554 188 540Z','#ffda70',5.4);
  path(6630,360,'M188 540Q623 549 992 542L988 576Q509 583 190 573Z','#ffb84f',5);
  path(6870,220,'M212 554l36 2M917 559h43M684 561l25-1','',3.3);
  // The raised arm and shush gesture.
  path(12460,520,'M245 392Q252 445 294 461Q336 477 406 392L437 373Q474 358 471 331L457 294L457 264Q455 249 446 249Q434 247 432 261L428 297Q419 282 405 295Q390 289 384 302Q367 302 368 326L373 347L310 387 286 362Z',skin,5.3);
  path(12740,390,'M429 296Q415 307 432 322L451 329Q460 346 440 352M404 296L418 317M384 303L396 323M370 345L390 353M299 390l9-5','',4.4);
  path(5890,240,'M230 363L282 332L301 366L244 400Q233 393 230 363Z',white,5.1);
  path(13100,230,'M480 274l21-6M479 286l17 4M483 256l12-10','',4.3);
  // Serving arm and the moving spoon.
  path(6320,520,'M574 368L787 228L803 248L588 389Q570 388 574 368Z','#c7d8e6',5.3,ink,'ladle');
  path(6480,340,'M668 319L787 241','',3,white,'ladle');
  path(6640,500,'M770 232Q835 251 910 222Q905 283 859 292Q801 296 770 232Z','#a9c8e4',5.6,ink,'ladle');
  ellipse(6840,350,840,228,71,16,'#dce5f2',4.2,ink,'ladle');
  path(7120,190,'M799 251Q811 270 828 272','',6,white,'ladle');
  path(6960,300,'M592 352Q596 338 606 339Q608 325 619 328Q621 315 636 320Q646 309 659 320Q680 340 668 355Q669 370 653 371Q648 387 634 379Q624 391 613 378Q603 376 592 352Z',skin,5);
  path(7100,200,'M605 340l18 22M619 330l16 21M637 322l12 16M656 357q-13-12-20 0l-4 7','',4);
  // A deep dish of peas and meat.
  path(6490,320,'M401 444L367 433Q348 435 360 450L412 473M663 439L701 429Q718 430 706 446L655 468','#ced7e8',4.6);
  path(6600,420,'M393 431Q396 491 444 520Q515 539 620 520Q662 502 672 430Z','#92a9e7',5.6);
  ellipse(6870,350,532,433,140,27,'#e1e9ff',5);
  path(7060,330,'M412 435q5-22 31-18q0-19 26-18q10-17 29-4q16-19 32-5q20-14 42 8q17-8 31 10q24-10 36 12q14-1 13 15Q524 465 412 435Z','#87d485',4.3);
  path(7250,260,'M451 416l12-14 29 10-5 22-33 1ZM535 403l9-20 37 15-7 28-38-6Z','#f28d64',4.4);
  path(7420,270,'M466 414l12 5M549 395l20 9M438 480q37 13 67 10M445 497l23 5','',4,white);
  [[439,428],[506,417],[494,431],[521,425],[593,414],[610,429],[566,435],[630,421]].forEach(([x,y],i)=>ellipse(7410+65*i,120,x,y,9,8,'#b3eb7b',3.5));
  path(7530,410,'M497 377c-29-25 18-27-8-49M523 371c-15-13 15-23 0-35','',4,'#8a82a8');
  // Bowl waiting for its only pea.
  path(7010,300,'M757 441Q766 511 820 524L906 524Q949 517 965 442Z',white,5);
  ellipse(7200,340,861,440,104,21,'#eceafc',5);
  path(7500,270,'M767 469Q861 499 954 465M819 523L819 535H904L906 523','',5.5,'#536ee2');
  path(7590,220,'M839 497v6M888 497v6M853 507Q866 499 877 507','',4);
  // A tiny bouncing pea and a much larger piece of meat.
  path(12810,240,'M791 222l6-32 44-9 9 37-7 12-42 2Z','#ff925e',5,ink,'meat');
  path(12960,160,'M800 201l38-8M814 220l15-4','',5,'#ffeed5','meat');
  ellipse(12910,240,869,215,12,12,'#a6e875',4.2,ink,'pea');
  dot(13080,866,211,3.1,white,'pea');
  path(13740,310,'M752 215Q749 179 771 161M744 195l-5-12M926 206q12 28-3 52M943 213l5 18','',5,ink,'shake');
  path(16650,240,'M589 373l-18-15M627 362l6-19M656 396l21-7','',4.8,ink,'splash');
  path(16950,270,'M838 418l-10-18M854 401l4-19M876 408l16-16','',4.3,ink,'splash');
  shine(17120,735,370,12);shine(17400,967,309,17);
  return layers;
}

function drawSample(ms){
  demoLayers??=makeIllustration();
  if(board.width!==1680||board.height!==930){board.width=1680;board.height=930}
  ctx.clearRect(0,0,board.width,board.height);
  ctx.save();ctx.scale(1.5,1.5);ctx.lineCap='round';ctx.lineJoin='round';
  const clamp=x=>Math.max(0,Math.min(1,x));
  const beat=clamp((ms-13600)/600)*clamp((16450-ms)/650);
  const shake=beat*Math.sin((ms-13600)/49)*.090;
  const meat=clamp((ms-15550)/1010),pea=clamp((ms-16090)/940);
  function tilt(){ctx.translate(629,343);ctx.rotate(shake);ctx.translate(-629,-343)}
  for(const x of demoLayers){
    if(ms<=x.at)continue;
    const progress=clamp((ms-x.at)/x.duration);
    if(x.group==='meat'&&meat===1)continue;
    if(x.group==='shake'&&ms>16400)continue;
    if(x.group==='splash'&&ms>18900)continue;
    ctx.save();
    if(x.group==='eye'){
      const blink=1-.94*Math.pow(Math.max(0,Math.cos((ms%4050-1880)/4050*Math.PI*2)),450);
      ctx.translate(ms<13800?-4:3,190+Math.max(0,meat-.25)*8);ctx.scale(1,blink);ctx.translate(0,-190);
    }
    if(x.group==='ladle'||(x.group==='meat'&&!meat)||(x.group==='pea'&&!pea))tilt();
    if(x.group==='meat'&&meat){
      ctx.translate(820-206*meat,205-265*meat+498*meat*meat);ctx.rotate(-4*meat);ctx.translate(-820,-205);
    }
    if(x.group==='pea'&&pea){
      ctx.translate(869-18*pea,215+223*pea*pea-65*Math.sin(Math.PI*pea));ctx.translate(-869,-215);
    }
    if(x.fill&&progress>.62){
      ctx.globalAlpha=clamp((progress-.62)/.38);ctx.fillStyle=x.fill;ctx.fill(x.shape);ctx.globalAlpha=1;
    }
    if(x.width){
      ctx.lineWidth=x.width;ctx.strokeStyle=x.color;
      if(progress<1){
        if(!x.len){
          const elem=document.createElementNS('http://www.w3.org/2000/svg','path');
          elem.setAttribute('d',x.d);x.len=elem.getTotalLength()||1;
          const count=Math.max(2,Math.ceil(x.len/2));
          x.points=Array.from({length:count+1},(_,i)=>elem.getPointAtLength(x.len*i/count));
        }
        ctx.beginPath();
        for(let i=0;i<=progress*(x.points.length-1);i++){
          const p=x.points[i],last=x.points[i-1];
          if(!last||Math.hypot(p.x-last.x,p.y-last.y)>4)ctx.moveTo(p.x,p.y);
          else ctx.lineTo(p.x,p.y);
        }
        ctx.stroke();
      }else ctx.stroke(x.shape);
    }
    ctx.restore();
  }
  ctx.restore();
}

