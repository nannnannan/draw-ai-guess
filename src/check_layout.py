from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
root=Path(__file__).resolve().parents[1]
art=root/'.artifacts'/'draw-festival'
art.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch()
 t=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
 t.on('pageerror',lambda error:print('ERROR',error))
 t.on('console',lambda msg:print('Console',msg.text[:150]) if msg.type=='error' else None)
 t.set_default_timeout(3000)
 t.goto((root/'你画AI猜.html').as_uri())
 def snap(name):
  clip=t.evaluate("""()=>[...document.querySelectorAll('body,.shell,.mast,.commentator,.controls,.ticket,.drawing,#parts,.tools,.bubble,#word,#log')].filter(n=>n.clientWidth&&(n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1)).map(n=>[n.id||n.className,n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight])""")
  print(name,clip)
  t.screenshot(path=art/(name+'.png'),full_page=True)
 snap('home')
 t.click('[data-level="3"]')
 snap('hard')
 t.click('#demo')
 def seek(ms):t.locator('#seek').evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("input"))}',ms)
 for ms in (5000,9000,11500,15000):
  seek(ms)
  snap('demo'+str(ms))
 t.click('#changeShow');seek(21500);snap('demo21500')
 t.click('#exitDemo')
 for w,h in [(1920,1080),(1280,720),(1024,768),(1440,900),(1280,625),(390,844),(800,600)]:
  t.set_viewport_size({'width':w,'height':h})
  snap('base'+str(w)+'x'+str(h))
  t.click('#demo')
  seek(21000)
  snap('reveal'+str(w)+'x'+str(h))
  t.click('#exitDemo')
 b.close()
