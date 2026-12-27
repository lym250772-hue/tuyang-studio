const modal=$('#modal'),close=()=>{if(modal.open)modal.close()}
function pop(name,content,foot='',width=740){
 modal.style.width='min('+width+'px,94vw)'
 modal.innerHTML=`<div class="dhead"><b>${name}</b><span class="space"></span>${button('close',ico('close'),'','关闭')}</div><div class="dbody">${content}</div>${foot?'<div class="dfoot">'+foot+'</div>':''}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function gallery(){
 let a=[...builtins];if(S.custom)a.unshift(adapt(S.custom))
 pop('切换样图',`<p>通用样式在样图间共用。单独调整和导入的图片只跟随各自的图层。</p><div class="grid two">${a.map(g=>button('to:'+g.id,(g.sample?draw(g,false,true):ico('network'))+'<b>'+esc(g.name)+'</b><small>'+esc(g.sub)+'</small>','opt '+(g.id===G.id?'on':''))).join('')}${button('graph',ico('network')+'<b>用自己的模型</b><small>让绘图 Skill 给出模块清单，导入后逐项修改。</small>','opt')}</div>`)
}
function palette(f=-1){
 let list=['全部','柔雾','明彩','深海','自然','暖色','印刷','高对比']
 pop('配色方案',`<p>换色系保留你单独指定的颜色。想让一个部件重新跟随主题，选中后点右上角的重置。</p><div class="flex">${list.map((l,i)=>button('family:'+(i-1),l,f===i-1?'active':'')).join('')}</div><br><div class="grid">${palettes.map((p,i)=>f<0||p[1]===f?button('theme:'+i,strip(p)+'<span>'+p[0]+'</span>','opt '+(S.theme===i?'on':'')):'').join('')}</div>`,button('clearColors','仅清除同类默认配色','inline')+button('close','完成','primary'))
}
function promptDialog(globalOnly=false){
 pop('交给绘图模型',`<div class="seg">${button('prompt','这张图 · 逐项指定',!globalOnly?'active':'')}${button('universal','通用 · 只带角色样式',globalOnly?'active':'')}</div><p class="rightnote">提示词用于说明画法，精确属性在 JSON 中。请一起交给模型。其他网络建议选择通用版。</p><textarea id="prom" rows="14" readonly>${esc(promptText(globalOnly))}</textarea>`,button(globalOnly?'style':'spec','下载配套 JSON','inline')+button('copy','复制提示词','primary'))
}
function graphDialog(){
 pop('接入自己的模型',`<p>① 将下面的话和源码交给负责结构的 Skill 或模型。</p><textarea id="prom" rows="6" readonly>${esc(graphPrompt+(S.swatches.length?' 当前可用 style_key 为 '+S.swatches.map(x=>x.key+'（'+x.kind+'）').join('、'):''))}</textarea><div class="row">${button('copy','复制要求','inline')}${button('demo','下载示例 JSON','inline')}</div><h3>② 导入模型的结构 JSON</h3><p>提供完整坐标时按原位置预览。没有坐标时按组排成样式清单，连线单列，仍可逐项调色。请核实所有分支和连接。</p><p>③ 选中图层改外观，再用「导出 → 单图配置」把结果交回绘图模型。每个工程保留一份自定义模型，换模型前可先保存工程。</p>`,button('save','保存当前工程')+button('import','选择 JSON','primary'))
}
function whole(){
 let p=S.global
 pop('全图设置',`<div id="whole">${swatch('纸张底色','canvas',p.canvas)}${swatch('默认文字','ink',p.ink)}${select('默认字体','font',p.font,Object.fromEntries(fontList.map(f=>[f,f])))}${range('基准字号','size',p.size,12,30)}${range('成稿宽度 (mm)','width',p.width,65,280)}<br>${check('显示现有公式','formula',p.formula)}<br>${check('显示已知尺寸与轴标注','dimensions',p.dimensions)}<br>${check('以矢量叠层模拟柔影，避免使用滤镜','print',p.print)}<p class="rightnote">成稿宽度调整实际印刷大小，保持图形比例。单独指定的文字设置优先。</p></div>`,button('globalReset','恢复全图默认')+button('close','完成','primary'),480)
}
function allOptions(){
 let a=shelf()
 pop('为 '+esc(primary().label)+' 选择'+tabs()[tab],'<div class="grid">'+a.map(([k,l])=>button('opt:'+k,sample(primary(),{...style(primary()),[tab]:k})+l,'tile '+(k===style(primary())[tab]?'active':''))).join('')+'</div>')
}
function exportDialog(){
 let opt=(id,l,c)=>button(id,'<b>'+l+'</b><small>'+c+'</small>','opt')
 pop('导出',`<h3>交给绘图 Skill</h3><div class="grid two">${opt('style','通用样式 · JSON','按角色复用，不含图层名、单项覆盖与素材。')}${opt('spec','单图配置 · JSON','保留分组、ID、单项设置与最终样式。图片只存名称。')}${opt('prompt','绘图提示词','复制给 Gemini 或其他模型。')}${opt('card','通用样张 · SVG','按角色展示已设定的外观。')}</div><h3>当前画面</h3><div class="grid two">${opt('svg','可编辑 SVG',G.card?'分组样式清单，非推断拓扑。':'不含选中框，嵌入已关联的图片。')}${opt('png','预览 PNG','宽 2400 px，按画布比例导出。')}</div><p class="rightnote">${esc(G.info||'内置示意仅用于比较样式。正式绘图请以实际代码核实结构。')}</p>`,button('save','保存完整工程','inline')+button('close','完成','primary'))
}
function help(){
 pop('图样 · 模块样式工作台',`<h3>按图层控制外观</h3><p>左侧或画面中点选模块，按 Shift 多选同种图层。选分组空白处调整大框。点「显示底衬」给小模块增加独立背景。下方切换外形、材质和底纹，「全部」可看完整候选。</p><h3>换模型也能用</h3><p>「仅此处」按 ID 保存。选「同类默认」可改所有样图中这种角色的共用规则。单独设置优先，蓝点标出例外。用「对照」可暂时隐藏单独样式。</p><h3>保留修改</h3><p>Ctrl+Z 撤销，Ctrl+Y 重做。浏览器在本机暂存，切换设备前请先保存工程。支持导入工程、V2 基础样式、通用或单图样式、模型结构 JSON。离线运行，不上传图片。</p><h3>当前样图</h3><p>${esc(G.info||G.sub)} 编号格、网格与向量仅示意结构和外观，不能用作实测特征。</p>`,button('graph','接入自己的模型','inline')+button('close','知道了','primary'))
}
function setValue(k,v,live=false){
 if($('#whole')&&modal.open){remember('global:'+k);S.global[k]=v}
 else edit({[k]:v},k+scope+chosen.join('|'))
 if(live){sampleNow();renderPaper();shelf();renderTree();$('[data-do=undo]').disabled=false}
 else refresh()
}
const demoGraph={model_name:'Image block',groups:[{id:'unit',label:'Feature extraction',bbox:[160,28,566,182]}],nodes:[
 {id:'x',label:'X',bbox:[36,89,68,98],semantic_role:'input_output'},
 {id:'conv',label:'Conv 3×3',bbox:[203,105,145,66],parent:'unit',semantic_role:'conv_linear'},
 {id:'norm',label:'Norm',bbox:[406,105,106,66],parent:'unit',semantic_role:'norm'},
 {id:'act',label:'ReLU',bbox:[570,105,110,66],parent:'unit',semantic_role:'act'},
 {id:'y',label:'Y',bbox:[788,89,68,98],semantic_role:'input_output'}],
 edges:['x','conv','norm','act'].map((id,i)=>({id:'e'+i,src:id,dst:['conv','norm','act','y'][i],kind:'main_flow',pts:[[[104,138],[203,138]],[[348,138],[406,138]],[[512,138],[570,138]],[[680,138],[788,138]]][i]}))}
async function action(raw){
 let [a,...arg]=raw.split(':'),b=arg.join(':'),n=primary(),kind=n.kind,all=G.items.filter(x=>x.role===n.role)
 if(compare&&['save','prompt','export','universal','spec','style','card'].includes(a)){compare=false;refresh()}
 switch(a){
 case 'sidebar':case 'inspector':document.body.classList.toggle(a);break
 case 'save':jsonOut('studio_project',S);break
 case 'spec':jsonOut('diagram_spec',spec());break
 case 'style':jsonOut('style_spec',spec(true));break
 case 'card':download('style_card.svg',styleCard(),'image/svg+xml');break
 case 'demo':jsonOut('model_graph',demoGraph);break
 case 'import':close();$('#load').click();break
 case 'asset':$('#pic').click();break
 case 'remove':remember();delete ownDoc().assets[n.id];refresh();break
 case 'svg':case 'png':await output(a);break
 case 'export':exportDialog();break
 case 'undo':case 'redo':goUndo(a==='undo');break
 case 'help':help();break
 case 'gallery':gallery();break
 case 'library':library();break
 case 'recipe':{const preset=readyLook(+b);scope='one';edit(preset.style);close();refresh();break}
 case 'collect':{
 let k=$('#libkey').value.trim()
 if(!safeId(k)||S.swatches.some(x=>x.key===k)){$('#libinfo').textContent='请填写未重复的样式名称。';break}
 let s=style(n,scope==='role')
 remember();S.swatches.push({key:k,role:n.role,kind,style:s});refresh();library();break}
 case 'use':scope='one';edit(S.swatches[+b].style);close();refresh();break
 case 'forget':remember();S.swatches.splice(+b,1);refresh();library();break
 case 'piece':componentFile(b==='current'?null:S.swatches[+b]);break
 case 'graph':graphDialog();break
 case 'universal':case 'prompt':promptDialog(a==='universal');break
 case 'copy':{
 let t=$('#prom');t.focus();t.select()
 try{await navigator.clipboard.writeText(t.value)}catch{if(!document.execCommand('copy')){modal.querySelector('[data-do=copy]').textContent='请按 Ctrl+C';break}}
 let el=modal.querySelector('[data-do=copy]');if(el)el.textContent='已复制';break}
 case 'palette':palette();break
 case 'family':palette(+b);break
 case 'close':close();break
 case 'theme':remember();S.theme=+b;close();refresh();break
 case 'global':whole();break
 case 'globalReset':remember();S.global=defaults().global;refresh();whole();break
 case 'clearColors':remember();for(let v of Object.values(S.roles))for(let k of ['fill','text','stroke','top','side','accent','tint','backFill','backStroke'])delete v[k]
 close();refresh();break
 case 'to':remember();S.active=b;close();loadG();refresh(true);break
 case 'one':case 'role':scope=a;if(a==='role')chosen=[n.id];refresh();break
 case 'merge':remember();for(let m of all)delete ownDoc().over[m.id];refresh();toast('已清除本图该类的单独设置，可撤销');break
 case 'reset':remember();if(scope==='role')delete S.roles[n.role];else for(let id of chosen)delete ownDoc().over[id];refresh();break
 case 'children':{
 let kids=G.items.filter(m=>{if(m.kind!=='node')return false;while(m.parent){if(m.parent===n.id)return true;m=G.m.get(m.parent)}return false})
 if(!kids.length)return toast('没有可选子项')
 chosen=kids.map(k=>k.id);scope='one';refresh(true);break}
 case 'clone':clip={kind,s:copy(style(n,scope==='role'))};toast('样式已复制，选中其他图层后点粘贴');break
 case 'paste':if(!clip||clip.kind!==kind)return toast('请先复制同种图层的样式')
 edit(clip.s);refresh();break
 case 'color':setValue(arg[0],arg[1]);if(modal.open&&$('#whole'))whole();break
 case 'auto':setValue(b,'auto');break
 case 'toggle':folded.has(b)?folded.delete(b):folded.add(b);renderTree();break
 case 'fold':folded=folded.size?new Set():new Set([...G.items.filter(n=>n.kind==='zone').map(n=>n.id),'$links']);renderTree();break
 case 'tab':tab=b;offset=0;shelf();break
 case 'all':allOptions();break
 case 'opt':{let list=shelf();offset=Math.max(0,Math.floor(list.findIndex(o=>o[0]===b)/vsize))*vsize;close();setValue(tab,b);break}
 case 'next':case 'prev':{let count=Math.ceil(shelf().length/vsize);offset=((offset/vsize+count+(a==='next'?1:-1))%count)*vsize;shelf();break}
 case 'focus':document.body.classList.toggle('focus');sizePaper();break
 case 'compare':compare=!compare;refresh();break
 case 'plus':case 'minus':case 'fit':zoom=a==='fit'?1:clamp(zoom*(a==='plus'?1.25:.8),.5,12);sizePaper();break
 }
}
function inputChange(t,live){
 let k=t.dataset.key
 if(!k||!t.matches('input,select'))return
 if(live&&!['range','color'].includes(t.type))return
 let val=t.type==='checkbox'?t.checked:t.type==='range'?+t.value:t.value
 if(t.type==='text'||t.type==='color'){
 if(!val.startsWith('#'))val='#'+val
 if(/^#[A-Fa-f\d]{3}$/.test(val))val='#'+val.slice(1).split('').map(c=>c+c).join('')
 if(!color(val)){toast('请填入合法的 HEX 色值');refresh();return}
 val=val.toUpperCase();t.parentElement.querySelectorAll('input').forEach(i=>i.value=val)
 }
 if(t.type==='range')t.nextElementSibling.textContent=val
 setValue(k,val,live)
}
function bad(e){if(modal.open)alert(e.message||String(e));else toast(e.message||String(e))}
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-do],[data-hit],[data-pick]')
 if(el?.dataset.do)action(el.dataset.do).catch(bad)
 else if(el){pick(el.dataset.hit||el.dataset.pick,e.shiftKey||e.ctrlKey);if(innerWidth<811&&el.dataset.pick)document.body.classList.remove('sidebar')}
 else if(e.target===modal){let b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)close()}
})
document.addEventListener('input',e=>inputChange(e.target,true))
document.addEventListener('change',e=>inputChange(e.target,false))
$('#search').oninput=renderTree
$('#load').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;if(f.size>70e6)throw Error('文件过大，请压缩工程素材。')
 importData(JSON.parse((await f.text()).replace(/^\uFEFF/,'')))}catch(err){bad(err)}finally{e.target.value=''}}
$('#pic').onchange=async e=>{
 let f=e.target.files[0];if(!f)return
 try{
 if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>8e6)throw Error('请使用 8 MB 以内的 PNG、JPG 或 WebP 文件。')
 let id=primary().id
 let data=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f)})
 let img=new Image();img.src=data;await img.decode()
 remember();ownDoc().assets[id]={name:f.name,data};refresh()
 }catch(err){bad(err)}finally{e.target.value=''}
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')document.body.classList.remove('focus','sidebar','inspector')
 if(modal.open||e.target.matches('input,textarea,select'))return
 if(e.ctrlKey||e.metaKey){let op={z:e.shiftKey?'redo':'undo',y:'redo',s:'save'}[e.key.toLowerCase()];if(op){e.preventDefault();action(op)}}
})
$$('[data-ico]').forEach(t=>t.insertAdjacentHTML('afterbegin',ico(t.dataset.ico)))
try{let prev=JSON.parse(localStorage.getItem('tuyang.style.v3'));if(prev?.v===S.v)S=restore(prev)}catch{}
loadG();refresh()
new ResizeObserver(sizePaper).observe($('#pad'))
