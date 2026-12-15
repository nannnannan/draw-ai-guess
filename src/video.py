"""Record a stage demonstration from the same UI and timeline as the playable build."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import wave, subprocess, re, sys, math, os
import imageio_ffmpeg,numpy as np
root=Path(__file__).resolve().parents[1]
out=root/'.artifacts'/'draw-festival'
out.mkdir(parents=True,exist_ok=True)
quick='--moon' not in sys.argv
clip='quick' if quick else 'moon'
preview=root/'media'/('seven-strokes.mp4' if quick else 'moon-canteen.mp4')
fps=30
duration=16 if quick else 22
sample_rate=44100
voice=np.zeros((sample_rate*duration,2))
bed=np.zeros_like(voice)
rng=np.random.default_rng(8)
def mix(buffer,t0,a,pan=0):
 i=int(t0*sample_rate);n=min(len(a),len(buffer)-i)
 if n>0:
  buffer[i:i+n,0]+=a[:n]*np.sqrt(1-pan)
  buffer[i:i+n,1]+=a[:n]*np.sqrt(1+pan)
def note(t0,hz,d=0.18,v=0.08,p=0,tone=0):
 t=np.arange(round(d*sample_rate))/sample_rate
 phase=t*hz*2*math.pi
 wave1=np.sin(phase)+.29*np.sin(2*phase)+.085*np.sin(3*phase)
 if tone==1:wave1=np.sin(phase*1.003)+.26*np.sin(3.99*phase)
 if tone==2:wave1=np.sin(phase*np.exp(-3*t))
 if tone==3:wave1=rng.normal(0,1,len(t))
 a=v*wave1*np.minimum(1,t/.005)*np.exp(-t/d*4.8)
 mix(bed,t0,a,p)
def arp(at,keys,step=.09,v=.08):
 for i,hz in enumerate(keys):note(at+step*i,hz,.34,v,(i-1)*.13,1)
show=(root/'src'/('mouse-demo.js' if quick else 'show.js')).read_text('utf-8')
lines=re.findall(r"\[(\d+),'([^']+)'\]",show)
assert len(lines)==(4 if quick else 6)
prefix='quick' if quick else 'line'
for i,(ms,line) in enumerate(lines):
 with wave.open(str(out/f'{prefix}-4-{i}.wav')) as f:
  assert f.getnchannels()==1 and f.getframerate()==22050 and f.getsampwidth()==2
  y=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype(float)/32768
  y=np.interp(np.arange(0,len(y),.5),np.arange(len(y)),y)
  y=.7*y/max(.02,np.max(np.abs(y)))
  when=int(ms)/1000
  assert when+len(y)/sample_rate< (float(lines[i+1][0])/1000 if i+1<len(lines) else duration)
  mix(voice,when+.045,y)
  if i==0:arp(when,[523,392])
  elif i==len(lines)-1:arp(when,[523,659,784,1047],.115,.12)
  else:arp(when,[660,880])
# A short, original plucked jingle. Leave room for the voice and for the punchline.
for bar in range(duration//2):
 base=bar*2
 chord=[[130.81,329.63,392],[110,261.63,329.63],[87.31,220,349.23],[98,246.94,392]][bar%4]
 if bar==duration//2-1:chord=[130.81,329.63,392]
 for beat in range(4):
  t=base+beat*.5
  if (11.3<t<12.5 if quick else 16.1<t<17.4) or t>duration-.6:continue
  if beat%2==0:note(t,chord[0]*(1 if beat==0 else 1.5),.39,.055,-.11)
  note(t+.25,chord[1],.15,.017,-.32)
  note(t+.25,chord[2],.17,.018,.32)
  if beat in [1,3]:note(t,0,.07,.012,.1,3)
  if beat==3:note(t+.25,chord[2]*2,.22,.025,.44,1)
arp(.04,[523.25,659.25,784,1046.5],.115,.073)
if quick:
 for j,tap in enumerate([.38,2.77,5.24,5.79,6.34,8.26,11.55]):
  note(tap,.96*(480+70*j),.135,.072,-.22,2)
else:
 for i in range(6):note(13.97+i*.24,260+40*(i%2),.105,.04,.42,2)
 note(16.48,355,.28,.085,.16,2)
 note(17.02,625,.25,.085,.5,2)
arp(duration-1.3,[523.25,659.25,783.99,1046.5,1318.51],.145,.072)
note(duration-.61,261.63,.61,.10,0)
audio=voice+bed
audio*=.89/max(np.max(abs(audio)),.75)
audio[-900:]*=np.linspace(1,0,900)[:,None]
with wave.open(str(out/(clip+'-mix.wav')),'wb') as f:
 f.setparams((2,2,sample_rate,0,'NONE','NONE'))
 f.writeframes((audio*32767).astype('<i2').tobytes())
with sync_playwright() as p:
 b=p.chromium.launch()
 t=b.new_page(viewport={'width':1920,'height':1080})
 t.goto((root/'你画AI猜.html').as_uri()+'#demo')
 if not quick:t.click('#changeShow')
 t.evaluate("""times=>{const slider=document.querySelector('#seek');
 window.goFrame=(ms)=>{
  slider.value=String(ms);slider.dispatchEvent(new Event('input'));
  for(const a of document.getAnimations()){
   a.pause();
   if(a.animationName==='fall') a.currentTime=Math.max(0,ms-times.at(-1));
   if(a.animationName==='blink') a.currentTime=ms;
   if(a.animationName==='pop') a.currentTime=ms-times.filter(v=>v<=ms).pop();
  }
 };slider.step=1;goFrame(0);}""",[0]+[int(ms) for ms,line in lines])
 t.add_style_tag(content="""
 .actions,body.demoing .demo-controls{display:none!important}
 #showTag{margin-left:auto;font-size:21px}
 .bubble{text-wrap:balance}
 .commentator{padding:28px;gap:24px}
 #log .record{padding:.43em 0}
 #log{overflow:hidden}
 .ticket{transition:none}
 #hint{display:none}
 .line{margin-bottom:14px}
 #showNote{font-size:24px}
 #parts .part{font-size:21px;padding:14px 0}
 #log .record:nth-child(n+4){display:none}
 *{transition:none!important}
 .avatar{width:118px}
 """)
 cmd=[imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',str(fps),'-vcodec','png','-i','-','-i',str(out/'mix.wav'),'-map','0:v','-map','1:a','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-vcodec','libx264','-preset','veryfast','-crf','16','-threads','4','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-acodec','aac','-b:a','160k','-movflags','+faststart',str(out/'preview.mp4')]
 cmd[cmd.index(str(out/'mix.wav'))]=str(out/(clip+'-mix.wav'))
 cmd[-1]=str(out/(clip+'-preview.mp4'))
 job=subprocess.Popen(cmd,stdin=subprocess.PIPE)
 try:
  for i in range(fps*duration):
   ms=round(i*1000/fps)
   t.evaluate('ms=>goFrame(ms)',ms)
   frame=t.screenshot(type='png')
   job.stdin.write(frame)
   if i in (60,155,240,345,360,450,475,493,529,645):(out/f'{clip}-{i}.png').write_bytes(frame)
   if i%120==0:print('Rendered',i,flush=True)
 finally:
  job.stdin.close();code=job.wait();b.close()
 assert code==0
 (out/(clip+'-preview.mp4')).replace(preview)
 print(preview.name,preview.stat().st_size)
