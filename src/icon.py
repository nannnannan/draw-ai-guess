from pathlib import Path
import re,struct
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
svg=re.search(r'<svg class="pencil".*?</svg>',(root/'index.html').read_text('utf8'),re.S)[0]
png=[]
sizes=[16,24,32,48,64,96,128,256]
with sync_playwright() as p:
 b=p.chromium.launch()
 t=b.new_page(viewport={'width':256,'height':256})
 t.set_content('<style>body{margin:0;background:none}div{background:#fff5ba;border-radius:22%;display:grid;place-items:center;color:#242239}svg{width:99%;transform:rotate(-5deg)}</style><div>'+svg+'</div>')
 for size in sizes:
  t.query_selector('div').evaluate('(e,s)=>e.style.cssText="width:"+s+"px;height:"+s+"px"',size)
  png.append(t.locator('div').screenshot(omit_background=True))
 b.close()
offset=6+16*len(png)
with (root/'app.ico').open('wb') as f:
 f.write(struct.pack('<HHH',0,1,len(png)))
 for s,data in zip(sizes,png):
  f.write(struct.pack('<BBBBHHII',s%256,s%256,0,0,1,32,len(data),offset));offset+=len(data)
 for data in png:f.write(data)
