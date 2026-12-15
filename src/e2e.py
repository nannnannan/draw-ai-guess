"""Browser + local forwarding service with an isolated fake vision provider. No paid calls."""
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from PIL import Image
import json,base64,io,subprocess,os,time,requests
root=Path(__file__).resolve().parents[1]
base='http://127.0.0.1:18761'
state={'status':200,'delay':0,'value':'房子'}
log=[];server_errors=[]
class Mock(BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_POST(self):
  try:
   doc=json.loads(self.rfile.read(int(self.headers['content-length'])))
   message=doc['messages'][0];content=message['content'];text=content[0]['text']
   assert self.path=='/v1/chat/completions' and len(content)==2 and set(doc)=={'model','messages','stream'}
   assert doc['stream'] is False and doc['model']=='demo-vision' and self.headers.get('Authorization')=='Bearer fake-only'
   assert message['role']=='user' and content[1]['type']=='image_url'
   assert all(word not in text for word in ['食堂大妈','月球','游泳镜','抖勺','天文社长','保密暗号'])
   im=Image.open(io.BytesIO(base64.b64decode(content[1]['image_url']['url'].split(',')[1])))
   assert im.getpixel((0,0))[:3]==(255,255,255) and im.convert('L').getextrema()[0]<240
   s=state.copy();log.append((time.monotonic(),text,im.width))
   time.sleep(s['delay'])
   self.send_response(s['status']);self.send_header('Content-type','application/json');self.end_headers()
   try:self.wfile.write(json.dumps({'choices':[{'message':{'content':s['value']}}]}).encode())
   except OSError:pass
  except Exception as e:server_errors.append(repr(e));raise
mock=ThreadingHTTPServer(('127.0.0.1',0),Mock)
Thread(target=mock.serve_forever,daemon=True).start()
provider='http://127.0.0.1:'+str(mock.server_port)+'/v1'
service=None
try:
 try:status=requests.get(base+'/api/status',timeout=.5).json()
 except requests.exceptions.RequestException:
  env=os.environ.copy();env.pop('OPENAI_API_KEY',None)
  service=subprocess.Popen(['node','draw-api.cjs','--no-open'],cwd=root,env=env,creationflags=subprocess.CREATE_NO_WINDOW,stdout=subprocess.DEVNULL)
  for _ in range(40):
   try:status=requests.get(base+'/api/status',timeout=.6).json();break
   except requests.exceptions.RequestException:time.sleep(.1)
 assert status.get('scenes') and status['game']=='draw-guess'
 with sync_playwright() as p:
  b=p.chromium.launch()
  t=b.new_page(viewport={'width':1366,'height':768})
  errors=[]
  t.on('pageerror',lambda err:errors.append(str(err)))
  t.set_default_timeout(5000)
  t.goto(base+'/#api')
  assert t.locator('#panel').is_visible()
  t.fill('#base',provider+'/chat/completions/')
  t.fill('#model','demo-vision');t.fill('#key','fake-only');t.click('#test')
  expect(t.locator('#testResult')).to_contain_text('已收到')
  assert len(log)==1 and log[0][2]==384 and '场景' not in log[0][1]
  t.select_option('#freq','0');t.click('#enable')
  assert not t.input_value('#key')
  def click(s):t.click('#'+s)
  def brush(dx=0,dy=0):
   r=t.locator('#board').bounding_box();x=r['x']+160+dx;y=r['y']+110+dy
   t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+110,y+80,steps=5);t.mouse.up()
  def demo_seek(ms):t.locator('#seek').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"))}',ms)
  def new():
   click('next')
   if t.locator('#confirmPanel').is_visible():click('confirmGo')
  def custom():
   click('edit')
   for k,v in zip(['extra','look','actor','when','where','how','action'],['披着红披风','戴着泳镜','食堂大妈','趁流星划过时','在月球上','偷偷地','抖勺']):t.fill('#field-'+k,v)
   t.click('#editForm button[type=submit]')
   assert t.locator('#parts .part').count()==7
  assert t.locator('#parts .part').count()==2
  assert t.locator('#trace,#guide').count()==0
  for level,hits in [(0,[2]),(1,[2]),(2,[3,4]),(3,[4,5,7])]:
   t.click('[data-level="'+str(level)+'"]');assert t.locator('#parts .part').count() in hits
  custom(); click('hide')
  assert '食堂大妈' not in t.inner_text('#ticket')
  brush();t.wait_for_timeout(760);assert len(log)==1
  state['value']='一位戴蛙镜的打饭阿姨在月亮上。';click('ask')
  expect(t.locator('#count')).to_have_text('3 / 7')
  assert '场景' in log[-1][1] and log[-1][2]==768
  saved=t.evaluate("document.getElementById('board').toDataURL()")
  click('demo');demo_seek(10000);expect(t.locator('#count')).to_have_text('1 / 2')
  demo_seek(15200);expect(t.locator('#count')).to_have_text('2 / 2')
  assert '戴墨镜的西瓜' in t.inner_text('#word') and '7 / 7' in t.inner_text('#strokeFlag')
  click('changeShow');demo_seek(10000);expect(t.locator('#count')).to_have_text('2 / 5')
  demo_seek(21000);expect(t.locator('#count')).to_have_text('5 / 5')
  click('exitDemo');assert saved==t.evaluate("document.getElementById('board').toDataURL()")
  assert len(log)==2 and t.inner_text('#count')=='3 / 7'
  state['value']=[{'type':'text','text':'披着红斗篷的她趁流星划过，悄悄地抖着勺。'}]
  click('ask');expect(t.locator('#score')).to_have_text('1');assert '食堂大妈' in t.inner_text('#word')
  click('souvenir');t.select_option('#quote','1')
  with t.expect_download() as event:click('savePhoto')
  assert Image.open(event.value.path()).size==(1600,1000)
  t.locator('#photoPanel button[data-close]').first.click()
  assert len(log)==3
  click('referee')
  for j in range(4):t.locator('#choices input').nth(j).uncheck()
  t.click('#judgeForm button')
  expect(t.locator('#score')).to_have_text('0')
  click('referee');t.locator('#choices input').first.check();t.click('#judgeForm button')
  expect(t.locator('#score')).to_have_text('1')
  click('referee');t.click('#judgeForm button');assert t.inner_text('#score')=='1'
  print('PASS body format, secret question, optional demo, 7-slot hits, synonym merge, referee, score')
  new();click('hide');click('edit')
  for k,v in zip(['extra','look','actor','when','where','how','action'],['','戴着礼帽的','天文社长|保密暗号','','在操场上','倒立着','吃火锅|涮火锅']):t.fill('#field-'+k,v)
  t.click('#editForm button[type=submit]');assert '的的' not in t.inner_text('#word')
  state.update(value='保密暗号正在涮火锅')
  brush();click('ask');expect(t.locator('#count')).to_have_text('2 / 5')
  assert t.locator('#word').inner_text().find('保密暗号')<0
  click('clearBtn');expect(t.locator('#hint')).to_be_visible()
  click('undo');expect(t.locator('#hint')).to_be_hidden()
  click('redo');expect(t.locator('#hint')).to_be_visible()
  t.keyboard.press('Control+z');expect(t.locator('#hint')).to_be_hidden()
  t.mouse.click(339,318,button='right');expect(t.locator('#hint')).to_be_visible()
  click('redo');click('eraser');brush();click('undo');click('eraser')
  click('reveal');assert '还差' in t.inner_text('#caption')
  print('PASS custom phrases, optional conditions, private aliases, erase, clear/undo/redo, reveal')
  new();brush();state.update(value='这句话不应进入下一局',delay=.55)
  with t.expect_request('**/api/guess'):click('ask')
  t.wait_for_timeout(90);new();t.wait_for_timeout(700)
  assert '不应' not in t.inner_text('#guess')
  state.update(status=401,delay=0)
  brush();click('ask');expect(t.locator('#error')).to_contain_text('401')
  state.update(status=429);click('ask');expect(t.locator('#error')).to_contain_text('429')
  state.update(status=200,value='<think>无关内容</think>     一只恐龙')
  click('ask');expect(t.locator('#guess')).to_contain_text('一只恐龙')
  assert '无关内容' not in t.inner_text('#guess')
  click('reveal');new()
  t.select_option('#mode','daily')
  state.update(value=t.inner_text('#word'))
  brush();click('ask');expect(t.locator('#score')).to_have_text('2')
  assert '场景' not in log[-1][1]
  print('PASS stale round cancelled, 401/429 and retry, reasoning removed, word mode')
  new();t.select_option('#mode','scene');t.click('[data-level="0"]')
  original=t.inner_text('#word');actor=t.locator('#word .chunk').last.inner_text()
  assert len(actor)>0
  click('hide');assert original not in t.inner_text('#ticket') and t.locator('#caption').is_hidden()
  click('hide');state.update(value=actor)
  brush();click('ask');expect(t.locator('#count')).to_have_text('1 / 2')
  assert '鼠标简笔画' in log[-1][1] and original not in log[-1][1]
  assert '已过关' in t.inner_text('#target') and t.inner_text('#score')=='3'
  assert t.locator('#reveal').is_visible()
  state.update(value=original);brush(44,100);click('ask');expect(t.locator('#count')).to_have_text('2 / 2')
  assert t.inner_text('#score')=='3' and t.locator('#reveal').is_hidden()
  print('PASS easy mode real mouse, quick prompt, 1/2 pass, 2/2 finish, no double point')
  new();click('settings');t.select_option('#freq','4');click('enable')
  old=len(log);state.update(value='画里有只河马')
  brush();brush(75,30);brush(75,-10);t.wait_for_timeout(950)
  assert len(log)==old+1
  brush(33,54);brush(140,45)
  t.wait_for_timeout(4000)
  assert len(log)==old+2 and log[-1][0]-log[-2][0]>3.8
  t.wait_for_timeout(700);assert len(log)==old+2
  click('settings');t.fill('#base','https://example.com/v1');assert t.input_value('#key')==''
  click('close');t.reload();click('settings');assert t.input_value('#key')==''
  assert not t.evaluate('localStorage.length+sessionStorage.length')
  click('close')
  print('PASS automatic coalescing, cooldown, no idle calls, no key retention')
  t.clock.install();click('settings');click('offline')
  brush();t.clock.fast_forward(61000);expect(t.locator('#caption')).to_contain_text('时间到')
  t.goto((root/'你画AI猜.html').as_uri());t.select_option('#mode','daily');brush()
  assert '猜' in t.inner_text('#guess')
  assert not errors,errors
  assert not server_errors,server_errors
  print('PASS 60s timeout, standalone file, no JS or provider errors. Total mock requests',len(log))
  b.close()
finally:
 mock.shutdown()
 if service is not None:
  service.terminate();service.wait(timeout=3)
