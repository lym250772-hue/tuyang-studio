from pathlib import Path
import sys,json
b=Path(__file__).resolve().parents[1]
qa=b/'tests'/'artifacts'
qa.mkdir(exist_ok=True)
def read(path):return path.read_text(encoding='utf-8-sig')
from playwright.sync_api import sync_playwright, Error
p=sync_playwright().start()
try:
 browser=p.chromium.launch(headless=True,channel='msedge',args=['--disable-background-networking'])
except Error:
 browser=p.chromium.launch(headless=True)
ctx=browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1,accept_downloads=True)
ctx.set_offline(True)
page=ctx.new_page()
page.set_default_timeout(5500)
errors=[]
page.on("pageerror",lambda er:errors.append(str(er)))
def start(share=False):
 page.goto((next(b.glob('*分享版*.html')) if share else b/'index.html').as_uri())
 page.wait_for_timeout(180)
def snap(n,css=None):
 page.wait_for_timeout(130)
 (page.locator(css) if css else page).screenshot(path=str(qa/(n+'.png')),animations='disabled')
def ev(s,*args):return page.evaluate(s,*args)
def click(s):page.locator(s).first.click()
def btn(s):page.get_by_text(s,exact=True).first.click()
def stop():
 print('page errors',errors)
 browser.close();p.stop()


start()
import xml.etree.ElementTree as ET
def data(n,s):
 (qa/n).write_text(json.dumps(s,ensure_ascii=False,indent=2),encoding='utf8')
def hexkey(k,v):
 t=page.locator('#right input[type=text][data-key='+k+']')
 t.fill(v);t.press('Tab')
def action(k):click('[data-do="'+k+'"]')
def pick(k):click('#paper [data-hit="'+k+'"]')
def item(k):return ev("style(G.m.get('"+k+"'))")
def out(s):return ev("spec("+str(s).lower()+")")
def down(key):
 with page.expect_download(timeout=5000) as d:ev("action('"+key+"')")
 d.value.save_as(qa/d.value.suggested_filename)
snap('工作台')
a=item('fc2')
hexkey('fill','#EAC595')
print(item('fc1')['fill'])
assert item('fc1')['fill']=='#EAC595' and item('fc2')==a
action('opt:prism');click('input[data-key=back]')
hexkey('backFill','#D8EEF5')
action('tab:effect');action('opt:rise')
assert item('fc2')==a
action('library')
page.locator('#libkey').fill('浅杏投影')
action('collect');action('close')
pick('fc2')
assert ev('chosen')==['fc2']
action('library');action('use:0')
assert item('fc2')['fill']=='#EAC595'
action('undo')
assert item('fc2')==a
page.locator('[data-pick=channel]').click()
hexkey('fill','#E8F1F8')
assert item('fc1')['fill']=='#EAC595'
assert item('channel')['fill']=='#E8F1F8'
pick('fc1')
page.wait_for_timeout(400)
before=ev('S')
page.reload();page.wait_for_timeout(300)
assert ev('S')==before
assert item('fc2')==a
action('role')
hexkey('fill','#B6E5D4')
assert item('fc1')['fill']=='#EAC595' and item('fc2')['fill']=='#B6E5D4'
action('one')
action('tab:effect')
snap('仅改一处')
action('undo')
page.locator('#paper [data-hit="fc2"]').click(modifiers=['Shift'])
assert len(ev("chosen"))==2
hexkey('stroke','#AA715F')
assert item('fc1')['stroke']==item('fc2')['stroke']=='#AA715F'
action('undo')
pick('fc1')
css=out(False);base=out(True)
assert base['module_style']['overrides']=={} and base['module_style']['model'] is None
for a in [css,base]:
 assert a['schema_version']=='diagram_spec.v1' and a['module_style']['version']==3
 assert {'style','content','meta','purpose','layout'} <= a.keys()
assert css['module_style']['resolved']['fc1']['fill']=='#EAC595'
assert 'fc2' not in css['module_style']['overrides']
for k in ['svg','png','spec','style','card','save']:down(k)
data('model_graph.json',ev("demoGraph"))
assert 'NaN' not in read(qa/'diagram.svg')
ET.fromstring(read(qa/'diagram.svg'));ET.fromstring(read(qa/'style_card.svg'))
from PIL import Image
print(Image.open(qa/'preview_2400.png').size)
page.locator('#load').set_input_files(qa/'model_graph.json');page.wait_for_timeout(200)
assert ev("G.name")=='Image block'
print("style roundtrip")
page.locator('#load').set_input_files(qa/'studio_project.json');page.wait_for_timeout(200)
assert ev("G.id")=='sc'
assert out(False)==css
ev("action('to:res')")
assert item('conv1')['fill']!='#EAC595'
ev("importData({...demoGraph,nodes:demoGraph.nodes.map(n=>({...n,style_key:n.id==='conv'?'浅杏投影':null}))})")
assert item('conv')['fill']=='#EAC595'
data('named.json',ev("S.custom"));data('named_style.json',out(False))
snap('导入后样式','#paper')
ev("importData({...demoGraph,nodes:demoGraph.nodes.map(n=>({...n,bbox:null}))})")
assert ev("G.card")
data('unplaced.json',ev('S.custom'))
print('custom',ev('G.name'),ev("G.items.length"))
ev("action('to:sc')");ev("pick('X')")
page.locator('#pic').set_input_files(qa/'工作台.png');page.wait_for_timeout(250)
assert ev("!!doc().assets.X")
with page.expect_download(timeout=5000) as d:ev("action('png')")
d.value.save_as(qa/'image_check.png')
ev("action('to:res')")
assert ev("!doc().assets?.X")
print('image separated')
ev("action('to:sc')");ev("pick('X')");ev("action('remove')")
ev("S=defaults();loadG();refresh()")
print('combinations',ev("""() => {let cnt=0;const n=primary();let svg=new DOMParser();
for(let a of Object.keys(shapes))for(let b of Object.keys(effects))for(let c of Object.keys(patterns)){
 let s=sample(n,{...style(n),shape:a,effect:b,pattern:c,back:true,backPattern:c});
 if(s.includes('NaN')||s.includes('undefined')||svg.parseFromString(s,'image/svg+xml').querySelector('parsererror'))throw Error([a,b,c].join('/'))
 cnt++
}
return cnt}"""))
for i in range(5):
 ev("action('to:'+builtins["+str(i)+"].id)")
 (qa/(str(i)+'.svg')).write_text(ev("draw()"),encoding="utf8")

print('checking gallery and non-vision imports')
ev("""() => { for(let i=0;i<recipes.length;i++){
 let r=readyLook(i), n=G.items.find(n=>n.kind===r.kind)||builtins[0].items.find(n=>n.kind===r.kind);
 if(!sample(n,r.style,true))throw Error(r.key)
} }""")
ev("action('to:sc')")
ev("pick('fc1')")
click('[data-do=library]');click('[data-do="recipe:9"]')
assert item("fc1")["backShape"]=="bevel" and item("fc2")["back"]==False
ev("action('undo')")
ev("action('to:u')");ev("pick('enc0')")
click('[data-do=role]')
click('[data-do="opt:round"]')
assert "NaN" not in ev("draw()")
assert item('enc1')['shape']=='round'
ev("action('to:qkv')")
ev("pick('K')")
ev("action('recipe:7')");ev("pick('project')");ev("action('recipe:12')")
ev("pick('edge.A.prod')");ev("action('recipe:20')")
assert item('edge.A.prod')['stroke']=='#258472'
assert item("project")["fill"]=="#EEF5FC" and item("K")["fill"]=="#F5D4D8"
ev("action('to:sc')");ev("pick('projectD')");ev("action('recipe:4')")
ev("pick('spatial')");ev("action('recipe:12')");ev("pick('channel')");ev("action('recipe:15')")
ev("pick('filterH')");ev("action('recipe:5')");ev("pick('projectD')")
snap('工作台_示例')
ev('S.swatches=recipes.map((_,i)=>readyLook(i))')
data('examples.json',ev('S'))
data('collection.json',out(True))
assert len(out(True)['module_style']['swatches'])==22
for w in [390,890,1024,1366,1440]:
 page.set_viewport_size({'width':w,'height':900})
 assert ev("document.body.scrollWidth<=window.innerWidth")
print('success')
assert not errors

stop()
