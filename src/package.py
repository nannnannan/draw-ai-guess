from pathlib import Path
import shutil, hashlib,zipfile
src=Path(__file__).resolve().parent
root=src.parent
dest=root/'你画AI猜·社团节'
backup=dest/'备用网页版'
backup.mkdir(exist_ok=True,parents=True)
files=[dest/'你画AI猜.exe']
assert files[0].is_file()
for srcfile,target in [(root/'media'/'seven-strokes.mp4',dest/'社团节样片·鼠标七笔.mp4'),
                       (root/'media'/'moon-canteen.mp4',dest/'社团节样片·月球食堂.mp4'),
                       (root/'third-party'/'WebView2-LICENSE.txt',backup/'WebView2-LICENSE.txt'),
                       *[(root/name,backup/name) for name in ['你画AI猜.html','draw-api.cjs','启动你画AI猜.cmd']]]:
 shutil.copy2(srcfile,target)
 files.append(target)
guide=dest/'现场说明.txt'
guide.write_text((src/'现场说明.txt').read_text('utf-8-sig'),encoding='utf-8-sig')
files.append(guide)
archive=root/'Draw-AI-Guess-Windows-x64.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=8) as z:
 for f in files:z.write(f,f.relative_to(root).as_posix())
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None and len(z.namelist())==len(files)
 for file in files:
  name=file.relative_to(root).as_posix()
  data=z.read(name)
  assert data==file.read_bytes()
  assert b'fake-only' not in data and b'demo-only-key' not in data
  print(name,len(data),hashlib.sha256(data).hexdigest()[:12])
print('ZIP verified',archive.stat().st_size)
