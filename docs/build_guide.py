"""Build the offline handbook with screenshots embedded for portable reading."""
from pathlib import Path
import base64
import re
import markdown
base=Path(__file__).resolve().parents[1]
here=base/'docs'
src=(here/'使用指南.md').read_text(encoding='utf-8-sig')
body=markdown.markdown(src, extensions=['tables','fenced_code'])
def picture(m):
    name=m.group(1)
    path=(here/name).resolve()
    if base not in path.parents or path.suffix!='.png':
        raise ValueError(name)
    return 'src="data:image/png;base64,'+base64.b64encode(path.read_bytes()).decode()+'"'
body=re.sub('src="([^"]+)"',picture,body)
body=body.replace('href="../','href="')
body=body.replace('<table>','<div class="table"><table>').replace('</table>','</table></div>')
nav=[]
def header(m):
    k,t=m.groups()
    nav.append(f'<a href="#s{k}"><span>{k}</span>{t}</a>')
    return f'<h2 id="s{k}"><span>{k}</span>{t}</h2>'
body=re.sub('<h2>([0-9]+)　(.+?)</h2>',header,body)
html="""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<title>图样 Studio 3 · 图文使用指南</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:light;--blue:#1b638f;--ink:#1e3747;--line:#d7e4ed;--mut:#587286}
body{background:#fff;color:var(--ink);margin:0;font:16px/1.85 "Segoe UI","Microsoft YaHei",sans-serif}
.layout{display:grid;grid-template-columns:260px minmax(0,840px);gap:52px;max-width:1210px;margin:auto;padding:38px 32px 100px}
aside{position:sticky;top:27px;height:fit-content;max-height:95vh;overflow:auto}
.logo{display:flex;gap:10px;align-items:center;font-size:21px;font-weight:650}
.logo svg{width:37px;height:37px}.logo b{font:600 21px Georgia}
nav{margin:28px 0 16px;border-top:1px solid var(--line);padding:15px 0}
nav a{display:flex;gap:9px;font-size:14px;padding:10px 9px;color:var(--mut);border-radius:7px;text-decoration:none}
nav a.active,nav a:hover{color:#174d72;background:#eaf4fb}
nav span,h2 span{font:500 14px/1.9 Consolas,monospace;color:#41769a}
h1{font-size:36px;letter-spacing:-.6px;margin:0 0 8px;line-height:1.4}
h1+p{font-size:18px;color:#436076;margin-top:0}
h2{display:flex;gap:12px;align-items:baseline;font-size:24px;margin:54px 0 19px;border-top:1px solid var(--line);padding-top:22px;line-height:1.45;scroll-margin-top:12px}
h2 span{font-size:19px}
a{color:var(--blue);text-underline-offset:4px}
button,.start{font:inherit;font-size:14px;text-decoration:none;display:inline-block;border:1px solid #cfdeea;border-radius:7px;color:#155984;background:white;padding:6px 12px;cursor:pointer}
.start{background:#1d628f;color:#fff;border-color:transparent;margin-right:5px}
section{min-width:0}p{margin:16px 0}li{margin-bottom:9px}ul,ol{padding-left:26px}
li::marker{color:var(--blue);font-weight:bold}
img{max-width:100%;display:block;cursor:zoom-in;border-radius:7px;border:1px solid var(--line);margin:auto}
.table{overflow:auto;border:1px solid var(--line);border-radius:8px;margin:18px 0}
table{border-collapse:collapse;width:100%;font-size:14.5px}
th,td{padding:11px 14px;text-align:left;vertical-align:top}
td:first-child{min-width:130px;font-weight:600}
th{background:#edf5fa;color:#275473}
td{border-top:1px solid var(--line)}
code{font: .94em/1.7 Consolas,"Microsoft YaHei",monospace;background:#eef4f8;padding:2px 4px;border-radius:4px;color:#235675;overflow-wrap:anywhere}
pre{white-space:pre-wrap;background:#f4f8fb;border:1px solid var(--line);border-radius:8px;padding:48px 18px 16px;position:relative}
pre code{font:15px/1.85 "Microsoft YaHei",sans-serif;background:none;color:#284455;padding:0}
pre button{position:absolute;right:12px;top:10px;padding:3px 10px}
small{display:block;color:var(--mut);font-size:13px;margin-top:16px}
dialog{padding:8px;border:none;max-width:96vw;border-radius:9px}
dialog::backdrop{background:#0e2638af}dialog img{max-height:91vh;cursor:zoom-out}
@media(max-width:910px){.layout{display:block;padding:20px}aside{position:static;max-height:none}nav{margin:15px 0;display:flex;overflow:auto;padding:6px 0}nav a{flex:none}.logo{font-size:19px}h1{font-size:29px;margin-top:26px}h2{font-size:21px}body{font-size:15px}small{display:none}}
@media print{aside,button,dialog{display:none}.layout{display:block;padding:0}body{font-size:11pt}h2{break-after:avoid;margin-top:23px}img,pre,tr{break-inside:avoid}.table{overflow:visible}th,td{font-size:10pt;padding:6px}}
</style></head>
<body><main class="layout"><aside>
<div class="logo"><svg viewBox="0 0 32 32"><path fill="#1b5980" d="M2 19 16 12 30 19 30 23 16 30 2 23Z"/><path fill="#7bacc9" stroke="white" stroke-width="1.5" d="M2 14 16 7 30 14 30 18 16 25 2 18Z"/><path fill="#b3e3d4" stroke="#1b5980" stroke-width="1.4" d="M2 10 16 3 30 10 16 17Z"/></svg>图样 <b>Studio</b></div>
<nav>"""+''.join(nav)+"""</nav><a class="start" href="index.html" target="_blank" rel="noopener">打开工作台 ↗</a> <button id="print">打印指南</button><small>点图放大 · Esc 返回<br>示例和工作台请从同一目录打开</small></aside>
<section>"""+body+"""</section></main><dialog><img alt="放大查看"></dialog>
<script>
const modal=document.querySelector('dialog');
document.querySelector('#print').onclick=()=>window.print();
for(const pic of document.querySelectorAll('section img'))pic.onclick=()=>{modal.firstElementChild.src=pic.src;modal.showModal()};
modal.onclick=()=>modal.close();
for(const pre of document.querySelectorAll('pre')){
 const b=document.createElement('button');b.textContent='复制提示词';pre.appendChild(b);
 b.onclick=async()=>{const code=pre.querySelector('code');let ok=false;
 try{await navigator.clipboard.writeText(code.innerText.trim());ok=true}
 catch{let range=document.createRange();range.selectNodeContents(code);getSelection().removeAllRanges();getSelection().addRange(range);ok=document.execCommand('copy')}
 b.textContent=ok?'已复制':'请按 Ctrl+C';setTimeout(()=>b.textContent='复制提示词',2350)}
}
const links=[...document.querySelectorAll('nav a')];
function current(){let i=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<135).length-1;links.forEach((a,k)=>a.classList.toggle('active',k===Math.max(i,0)))}
addEventListener('scroll',current,{passive:true});current()
</script></body></html>"""
assert len(nav)==7
(base/'使用指南.html').write_bytes(html.encode('utf8'))
print('Guide ready with', len(nav),'chapters and',html.count('data:image/png;base64,'),'screenshots')
