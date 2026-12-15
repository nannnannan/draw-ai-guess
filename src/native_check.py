import os,sys,subprocess,threading,json,base64,io
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from PIL import Image
root=Path(__file__).resolve().parents[1]
work=root/'.artifacts'/'draw-festival'
record=[]
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_POST(self):
  body=json.loads(self.rfile.read(int(self.headers['content-length'])))
  assert self.path=='/v1/chat/completions' and self.headers['Authorization']=='Bearer demo-only'
  assert body['model']=='local-test' and set(body)=={'model','stream','messages'}
  msg=body['messages'][0]['content']
  prompt=msg[0]['text']
  assert len(msg)==2 and '红披风' not in prompt and '抖勺' not in prompt and '食堂大妈' not in prompt
  im=Image.open(io.BytesIO(base64.b64decode(msg[1]['image_url']['url'].split(',')[1])))
  assert im.getpixel((2,2))[:3]==(255,255,255) and im.convert('L').getextrema()[0]<95
  record.append((im.width,len(prompt)))
  if len(record)==1:
   answer='房子'; assert im.width==384 and '场景' not in prompt
  elif len(record)<4:
   answer='戴着泳镜的打饭阿姨在月球上' if len(record)==2 else '披着红披风的人趁流星划过时悄悄地抖勺'
   assert im.width==768 and '场景' in prompt
  else:
   assert im.width==768 and '鼠标简笔画' in prompt and '西瓜' not in prompt and '墨镜' not in prompt
   answer='一块西瓜' if len(record)==4 else '戴着墨镜的西瓜'
  data=json.dumps({'choices':[{'message':{'content':answer}}]},ensure_ascii=False).encode('utf8')
  self.send_response(200);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
th=threading.Thread(target=server.serve_forever,daemon=True);th.start()
for name in ('verify-fail.txt','verify-result.txt'):
 (work/name).unlink(missing_ok=True)
try:
 env={**os.environ,'DRAW_TEST_PORT':str(server.server_port)}
 env.pop('OPENAI_API_KEY',None)
 r=subprocess.run([str(work/'verify.exe')],env=env,cwd=work,timeout=35)
 print('native process status',r.returncode,'requests',record)
 for name in ('verify-result.txt','verify-fail.txt'):
  if (work/name).exists():print((work/name).read_text('utf-8-sig')[:2500])
 assert (work/'verify-result.txt').is_file() and not (work/'verify-fail.txt').exists() and len(record)==5
 assert 'PASS' in (work/'verify-result.txt').read_text('utf-8-sig')
finally:
 server.shutdown()
