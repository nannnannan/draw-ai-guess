// Small inline drawings keep the game self-contained on an exhibition computer.
const iconShapes={

  photo:'M3 7H8L10 4H14L16 7H21V20H3ZM16 13A4 4 0 1 1 8 13 4 4 0 1 1 16 13M18 10H18.2',
  play:'M7 4L20 12 7 20Z',pause:'M8 5V19M16 5V19',
  settings:'M9 4L10 2H14L15 4 18 5 20 5 22 9 20 11V13L22 15 20 19 17 18 15 20 14 22H10L9 20 6 18 4 19 2 15 4 13V11L2 9 4 5 7 6ZM15.4 12A3.4 3.4 0 1 1 8.6 12 3.4 3.4 0 1 1 15.4 12',
  down:'M6 9L12 15 18 9',full:'M3 9V4H9M15 4H21V9M21 15V20H15M9 20H3V15',
  normal:'M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21',
  sound:'M11 4L6 9H3V15H6L11 20ZM15 8Q19 12 15 16M18 5Q25 12 18 19',
  mute:'M11 4L6 9H3V15H6L11 20ZM16 10L21 15M21 10L16 15',
  edit:'M4 16L16 4Q18 2 20 4T20 8L8 20 3 21ZM14 6L18 10M5 15L9 19',
  eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12 3 3 0 1 1 15 12',
  eyeOff:'M3 3L21 21M8 6Q15 3 22 12L19 16M16 18Q8 21 2 12L5 8M9 9Q7 17 15 15',
  timer:'M20.5 13.5A8.5 8.5 0 1 1 3.5 13.5 8.5 8.5 0 1 1 20.5 13.5M10 2H14M12 2V5M19 7L21 5M12 13.5L15 10',
  erase:'M3 13L13 3Q14 2 15 3L21 9Q22 10 21 11L12 20H8L3 15Q2 14 3 13ZM8 8L16 16M12 20H22',
  undo:'M4 11L9 6M4 11L9 16M4 11H15A5.2 5.2 0 0 1 20 16V19',
  redo:'M20 11L15 6M20 11L15 16M20 11H9A5.2 5.2 0 0 0 4 16V19',
  bin:'M3 6H21M9 6V3H15V6M5 7L6 20Q6 21 8 21H16Q18 21 18 20L19 7M10 10V17M14 10V17',
  cup:'M6 4H18L17 10Q16 15 12 15Q8 15 7 10ZM6 6H2Q2 12 7 12M18 6H22Q22 12 17 12M12 15V20M8 21H16',
  replay:'M3 9A9 9 0 1 1 4 17M3 3V9H9',
  spark:'M10 3Q10 11 2 12Q10 13 10 21Q11 13 18 12Q11 11 10 3ZM19 3V8M16.5 5.5H21.5M19 17V21M17 19H21',
  flag:'M5 22V4Q8 1 13 4T21 4V14Q18 16 13 14T5 14',
  arrow:'M4 12H20M13 5L20 12 13 19',close:'M5 5L19 19M5 19L19 5',
  film:'M2 6H22V20H2ZM7 6V20M17 6V20M3 10H6M3 15H6M18 10H21M18 15H21',
  shuffle:'M3 6H5Q9 6 12 12T19 18H22M18 14L22 18 18 22M3 18Q7 18 9 15M14 9Q16 6 19 6H22M18 2L22 6 18 10',
  exit:'M10 4H4V20H10M8 12H22M17 7L22 12 17 17',check:'M4 12L10 18 20 6'
};
function icon(name){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="2.15" stroke-linejoin="round" stroke-linecap="round" fill="'+(name==='play'?'currentColor':'none')+'"><path d="'+iconShapes[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon)});
function setIcon(el,name){
  const box=el.querySelector('i');if(!box||box.dataset.icon===name)return;
  box.dataset.icon=name;box.innerHTML=icon(name);
}
const botArt='<svg viewBox="0 0 144 117" fill="none" stroke="#242239" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">'
 +'<path d="M113 26l5-10M124 32l10-5M130 44h9" stroke="#5a4ae6" stroke-width="4"/>'
 +'<g transform="rotate(-8 70 66)">'
 +'<path d="M62 32Q70 22 63 14"/><circle cx="61" cy="10" r="7" fill="#ffcf39"/>'
 +'<path d="M23 52H15q-9 0-9 10v10q0 11 10 11h7M115 52h5q10 0 10 10v10q0 11-10 11h-6" fill="#8271fa"/>'
 +'<rect x="17" y="29" width="103" height="71" rx="29" fill="#fffefa"/>'
 +'<path d="M19 75q8 18 35 18h35q20 0 28-17-3 21-27 21H46Q25 97 19 75Z" fill="#cbc5fe" stroke="none"/>'
 +'<rect x="28" y="42" width="81" height="43" rx="20" fill="#26243c"/>'
 +'<g fill="#8cffe1" stroke="none" class="bot-eyes"><rect x="44" y="55" width="7.5" height="15" rx="4"/><rect x="84" y="55" width="7.5" height="15" rx="4"/></g>'
 +'<path d="M62 66Q68 76 74 66" stroke="#8cffe1" stroke-width="3.8"/>'
 +'<path d="M40 71h5M91 71h5" stroke="#ff8d93" stroke-width="4"/>'
 +'<path d="M25 95q-10-9-19-2t2 15q13 5 21-4zM105 93q9-11 21-3t-2 16q-11 7-20-3z" fill="#fffefa"/>'
 +'<path d="M18 98l-2 4M112 97l2 4" stroke-width="3"/></g></svg>';
$('bot').innerHTML=botArt;

