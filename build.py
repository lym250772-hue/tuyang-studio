from pathlib import Path
import json
root=Path(__file__).resolve().parent
src=root/'src'
def read(p):return p.read_text(encoding='utf-8-sig')
p=src/'palettes.json'
if not json.loads(read(p)):
 raise ValueError("src/palettes.json must contain the bundled palettes")
html=read(src/'editor.html').replace('/* CSS */',read(src/'studio.css'))
html=html.replace('// PALETTES','const palettes='+read(p))
for module in ['model','render','app','io','library','presets','start']:
 path=src/(module+'.js')
 body=read(path)
 html=html.replace('// '+module.upper()+'\n',body+'\n')
for target in (root/'index.html',root/'skills'/'module-style-bridge'/'assets'/'studio.html'):
 target.write_bytes(html.encode('utf-8'))
print('Built',len(html.encode('utf-8')),'bytes')
