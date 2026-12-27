const icons={
 upload:'M4 14v5h16v-5 M12 15V3m-5 5 5-5 5 5',export:'M4 14v5h16v-5M12 3v12m-5-5 5 5 5-5',save:'M4 3h13l4 4v14H3V3ZM7 3v6h9V3M7 21v-8h10v8',
 undo:'M9 5 3 11l6 6M3 11h12q6 0 6 7',redo:'M15 5l6 6-6 6M21 11H9q-6 0-6 7',help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.01',
 copy:'M8 8h12v13H8zM4 16H3V3h12v1',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',
 fold:'M7 10l5-5 5 5M7 14l5 5 5-5',network:'M8 2h8v6H8ZM2 16h7v6H2ZM15 16h7v6h-7ZM12 8v4M5 16v-4h14v4',font:'M3 18 9 4l6 14M5 14h8M21 18V11a4 4 0 1 0 0 5',
 compare:'M10 4H3v16h7M14 4h7v16h-7M12 2v20',minus:'M5 12h14',plus:'M5 12h14M12 5v14',focus:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',close:'M5 5l14 14M19 5 5 19',
 layers:'M2 8 12 3l10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',down:'M6 9l6 6 6-6',next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',arrow:'M2 12h20m-7-7 7 7-7 7',reset:'M4 5v6h6M4 11a8 8 0 1 1 1 5',check:'m4 12 5 5 11-11'
}
const ico=k=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const button=(op,label='',cls='',title='')=>`<button class="${cls}" data-do="${esc(op)}" title="${esc(title)}">${label}</button>`
const range=(l,k,v,min,max,step=1)=>`<label class="line"><span>${l}</span><input data-key="${k}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"><output>${v}</output></label>`
const select=(l,k,v,ls)=>`<label class="line"><span>${l}</span><select data-key="${k}">${Object.entries(ls).map(([a,b])=>`<option value="${a}" ${a===v?'selected':''}>${b}</option>`).join('')}</select></label>`
const check=(l,k,v)=>`<label class="check"><input type="checkbox" data-key="${k}" ${v?'checked':''}>${l}</label>`
const strip=p=>`<span class="colors">${p.slice(2).map(c=>`<em style="background:${c}"></em>`).join('')}</span>`
const swatch=(l,k,v,reset=false)=>`<div class="line"><span>${l}</span><div class="quick">${palettes[S.theme].slice(2).map(c=>`<button data-do="color:${k}:${c}" style="background:${c}" title="${l} ${c}"></button>`).join('')}</div><div class="colorbox"><input aria-label="${l}" type="color" data-key="${k}" value="${v}"><input type="text" aria-label="${l} HEX" data-key="${k}" value="${v}" maxlength="7"></div>${reset?button('auto:'+k,ico('reset'),'','跟随实体色'):''}</div>`
let undo=[],redo=[],timer,msgTimer,saving=false,sequence='',last=0,selectedGraph='',viewId='',filter='',vsize=6
function toast(t){$('#toast').textContent=t;clearTimeout(msgTimer);msgTimer=setTimeout(()=>$('#toast').textContent='',3000)}
function saveLocal(){
 clearTimeout(timer);$('#saved').textContent='保存中…'
 timer=setTimeout(()=>{
 try{localStorage.setItem('tuyang.style.v3',JSON.stringify(S));$('#saved').textContent='已存到本机'}
 catch{$('#saved').textContent='请保存工程';toast('浏览器存储不足，请手动保存工程 JSON。')}
 },250)
}
function remember(key=''){
 if(!key||sequence!==key||Date.now()-last>650){
 undo.push(JSON.stringify(S))
 if(undo.length>45||undo.reduce((a,v)=>a+v.length,0)>25000000)undo.shift()
 }
 last=Date.now();sequence=key;redo=[];compare=false;saveLocal()
}
function goUndo(back){
 let src=back?undo:redo,dst=back?redo:undo;if(!src.length)return
 dst.push(JSON.stringify(S));S=JSON.parse(src.pop());sequence='';compare=false;loadG();refresh();saveLocal()
}
function loadG(){
 G=builtins.find(g=>g.id===S.active)||adapt(S.custom)
 if(G.id!==viewId||!primary()){viewId=G.id;chosen=[G.first];zoom=1;scope='one';tab='shape';offset=0;$('#search').value='';folded=new Set(G.items.filter(n=>n.kind==='zone'&&n.parent).map(n=>n.id));folded.add('$links')}
}
function ownDoc(){
 S.edits[S.active]??={over:{},assets:{}}
 return doc()
}
function edit(patch,key=''){
 remember(key)
 const n=primary()
 if(scope==='role'){
 S.roles[n.role]={...S.roles[n.role],...patch}
 // Explicit edits stay ahead of defaults for other instances.
 }
 else for(let id of chosen)ownDoc().over[id]={...over(id),...patch}
}
function pick(id,multi=false){
 let n=G.m.get(id);if(!n)return
 if(!multi||primary().kind!==n.kind)chosen=[id]
 else if(!chosen.includes(id))chosen.push(id)
 else if(chosen.length>1)chosen=chosen.filter(c=>c!==id)
 let p=n;while(p.parent){folded.delete(p.parent);p=G.m.get(p.parent)}
 if(n.kind==='edge')folded.delete('$links')
 scope='one';offset=0;compare=false;sequence=''
 if(n.kind==='edge')tab='line';else if(tab==='line')tab='shape'
 refresh(true);[...$$('#tree .on')].at(-1)?.scrollIntoView({block:'nearest'})
}
function renderTree(){
 let q=$('#search').value.toLowerCase().trim(),nodes=G.items.filter(n=>n.kind!=='edge'),edges=G.items.filter(n=>n.kind==='edge')
 const layer=(id,l,level,group,n)=>{
 let v=n?style(n):{},on=chosen.includes(id),isEdge=n?.kind==='edge'
 let ic=group?ico(id==='$links'?'arrow':'layers'):isEdge?ico('arrow'):`<span class="block" style="background:${v.fill};border-color:${v.stroke}"></span>`
 return `<div class="layer ${on?'on':''}" style="padding-left:${Math.min(level,5)*12}px" title="${esc(l+' · '+id)}">${group?button('toggle:'+id,ico(folded.has(id)?'next':'down'),'disclose','折叠或展开'):'<span class="disclose"></span>'}<button data-${id==='$links'?'do="toggle:$links"':'pick="'+esc(id)+'"'}>${ic}<span class="name">${group?'<strong>'+esc(l)+'</strong>':esc(l)}</span>${Object.keys(over(id)).length?'<span class="bullet"></span>':''}</button></div>`
 }
 function folder(p='',depth=0){return nodes.filter(n=>(n.parent||'')===p).map(n=>layer(n.id,n.label,depth,n.kind==='zone',n)+(n.kind==='zone'&&!folded.has(n.id)?folder(n.id,depth+1):'')).join('')}
 let html=q?G.items.filter(n=>[n.label,n.id,roles[n.role][0]].join(' ').toLowerCase().includes(q)).map(n=>layer(n.id,n.label,0,false,n)).join(''):folder()+(edges.length?layer('$links','连接线 · '+edges.length,0,true)+(folded.has('$links')?'':edges.map(n=>layer(n.id,n.label,1,false,n)).join('')):'')
 $('#tree').innerHTML=html||'<small>未找到匹配图层</small>'
 $('#cnt').textContent=nodes.length
}
function renderPaper(){
 let paper=$('#paper')
 paper.innerHTML=draw(G,true)
 sizePaper()
 const n=primary(),total=Object.keys(doc().over||{}).length
 const f=Math.min(...[...paper.querySelectorAll('text')].map(t=>+t.getAttribute('font-size')),99)*S.global.width*72/(25.4*G.w)
 $('#hints').innerHTML=`<span>${compare?'对照中 · 已隐藏本图单独样式':G.card?'组件清单 · 不推测连线':'单击选中 · Shift 多选'}　${total?'已单设 '+total+' 处':''}</span><span>${G.sample?'结构示例':G.card?'未提供坐标':'导入结构'}　${S.global.width} mm　最小字 ${f.toFixed(1)} pt${f<5?' · 偏小':''}</span>`
 $('[data-do=compare]').classList.toggle('active',compare)
}
function sizePaper(){
 let p=$('#pad'),paper=$('#paper'),svg=paper.firstElementChild
 if(!svg)return
 let ar=svg.viewBox.baseVal.width/svg.viewBox.baseVal.height
 paper.style.width=Math.round(Math.min(p.clientWidth-(innerWidth<=570?22:52),(p.clientHeight-38)*ar)*zoom)+'px'
 $('#zoom').textContent=Math.round(zoom*100)+'%'
}
function tabs(){
 let n=primary()
 return n.kind==='edge'?{line:'线型',arrow:'端点'}:{shape:'外形',effect:'材质',pattern:'底纹'}
}
function shelf(){
 let n=primary(),ts=tabs(),s=style(n,scope==='role')
 if(!(tab in ts)){tab=Object.keys(ts)[0];offset=0}
 let list=Object.entries(({shape:n.kind==='zone'?zones:shapes,effect:effects,pattern:patterns,line:{...lines,none:undefined},arrow:arrowTypes})[tab]).filter(([a,b])=>b)
 if(offset>=list.length)offset=0
 $('#tabs').innerHTML=`<b>样式试选</b>${Object.entries(ts).map(([k,l])=>button('tab:'+k,l,k===tab?'active':'')).join('')}<span class="space"></span>${list.length>vsize?button('prev',ico('prev'),'','上一组')+'<small>'+ (offset/vsize+1)+' / '+Math.ceil(list.length/vsize)+'</small>'+button('next',ico('next'),'','下一组'):''}${button('all','全部 '+list.length,'inline')}`
 $('#variations').innerHTML=list.slice(offset,offset+vsize).map(([k,l])=>button('opt:'+k,sample(n,{...s,[tab]:k})+'<span>'+l+'</span>','tile '+(k===s[tab]?'active':''))).join('')
 return list
}
function inspector(reset=false){
 let r=$('#right'),y=reset?0:r.scrollTop,n=primary(),s=style(n),z=n.kind==='zone',edge=n.kind==='edge',e=over(n.id)
 if(scope==='role')s=style(n,true)
 const same=G.items.filter(a=>a.role===n.role),count=same.length
 let title=chosen.length>1?'已选 '+chosen.length+' 项':n.label
 let html=`<section><div class="title"><b title="${esc(title)}">${esc(title)}</b><span class="space"></span>${button('clone',ico('copy'),'','复制当前样式')+button('paste','粘贴','','粘贴同种图层的样式')+button('reset',ico('reset'),'','恢复所选范围的默认样式')}</div>
 <div class="seg">${button('one',chosen.length>1?'所选图层':'仅此处',scope==='one'?'active':'')}${button('role','同类默认 · '+count,scope==='role'?'active':'')}</div>
 <div id="sample"></div><div id="source"></div><button class="inline full" data-do="library">${ico('layers')} 我的样式 · ${S.swatches.length}　推荐 / 收藏</button>
 ${scope==='role'?'<p class="rightnote">跨样图共用。已单独设置的属性优先，点「统一同类」可清除本图同类覆盖。</p>'+button('merge','统一本图同类','inline full'):''}
 ${z?button('children','选择组内全部小模块','inline full'):''}
 </section>`
 if(edge)html+=`<section><div class="title"><b>连线</b></div>${swatch('线条', 'stroke',s.stroke)}${range('线宽','sw',s.sw,.5,5,.1)}${select('线型','line',s.line,{solid:'实线',dashed:'虚线',dotted:'点线',dashdot:'点划线'})}${select('端点','arrow',s.arrow,arrowTypes)}</section>`
 else{
 let extra=['prism','matrix','grid','double','sheet','stack','tube','beads','tab'].includes(s.shape)||['glass','fade'].includes(s.effect)
 html+=`<section><div class="title"><b>${z?'分组背景':'实体配色'}</b><span class="space"></span>${button('palette','更换色系 ↗')}</div>
 ${swatch(z?'背景色':'实体色','fill',s.fill)}${swatch('边框色','stroke',s.stroke)}${swatch('文字色','text',s.text)}
 ${extra?swatch('亮面','top',s.top==='auto'?mix(s.fill,'#FFFFFF',.53):s.top,true)+swatch('暗面','side',s.side==='auto'?mix(s.fill,s.stroke,.49):s.side,true):''}
 ${s.effect!=='flat'?swatch('特效色','accent',s.accent==='auto'?mix(s.stroke,'#122E44',.45):s.accent,true):''}
 ${s.pattern!=='none'?swatch('纹理色','tint',s.tint==='auto'?mix(s.stroke,'#34495B',.28):s.tint,true):''}
 ${range('不透明度','opacity',s.opacity,0,100)}</section>`
 if(!z)html+=`<section><div class="title"><b>独立底衬</b><span class="space"></span>${check('显示底衬','back',s.back)}</div>${s.back?swatch('背景色','backFill',s.backFill)+swatch('轮廓色','backStroke',s.backStroke)+select('底衬形状','backShape',s.backShape,{round:'圆角',rect:'直角',bevel:'切角'})+select('底衬纹理','backPattern',s.backPattern,patterns)+range('不透明度','backOpacity',s.backOpacity,0,100)+range('外扩','pad',s.pad,0,12)+range('圆角','backRadius',s.backRadius,0,20)+range('线宽','backWidth',s.backWidth,0,4,.1):'<small>单独设定实体背后的底色与留白</small>'}</section>`
 html+=`<section><div class="title"><b>形状与材质</b><span class="space"></span>${button('all','看图选择 ↗')}</div>
 ${select('轮廓','shape',s.shape,z?zones:shapes)}${select('材质','effect',s.effect,effects)}${select('底纹','pattern',s.pattern,patterns)}
 ${s.pattern!=='none'?range('纹理间隔','gap',s.gap,5,32):''}
 ${select('描边','line',s.line,lines)}${range('线宽','sw',s.sw,0,4,.1)}
 ${['round','ring','stack','tab','double','beads'].includes(s.shape)?range('圆角','radius',s.radius,0,26):''}
 ${['stack','sheet','double','matrix','prism'].includes(s.shape)?range('厚度','depth',s.depth,2,20):''}</section>
 <section><div class="title"><b>标注</b><span class="space"></span>${check('显示名称','showLabel',s.showLabel)}</div>${select('字体','font',s.font,Object.fromEntries(fontList.map(f=>[f,f])))}${range('图内字号','size',s.size,12,32,1)}<div class="line">${check('粗体','bold',s.bold)}${check('斜体','italic',s.italic)}${n.dims?check('保留维度','dims',s.dims):''}${n.formula&&n.inline?check('保留公式','formula',s.formula):''}</div>
 ${z?select('标题位置','align',s.align,{start:'左',middle:'中',end:'右'}):''}
 ${(n.formula&&n.inline)||n.dims?'<p class="rightnote">需同时开启全图对应标注。'+esc([n.dims,n.inline&&n.formula].filter(Boolean).join(' · '))+'</p>':''}</section>`
 if(!z&&chosen.length===1&&scope==='one')html+=`<section><div class="title"><b>原始素材</b></div><small>${esc(doc().assets?.[n.id]?.name||'仅嵌入本节点 · PNG / JPG / WebP')}</small><div class="row">${button('asset','选择图片','inline')}${doc().assets?.[n.id]?button('remove','移除'):''}</div></section>`
 }
 r.innerHTML=html;sampleNow();r.scrollTop=y
}
function sampleNow(){
 let n=primary(),s=style(n,scope==='role')
 $('#sample').innerHTML=sample(n,s,true,false,true)
 let source=scope==='role'?'同类样式':Object.keys(over(n.id)).length?'单独设置':'跟随默认'
 $('#source').innerHTML=`<span title="${esc(n.id)}">${esc(roles[n.role][0]+' · '+n.id)}</span><span>${esc(n.style_key||source)}</span>`
}
function refresh(reset=false){
 let n=primary()
 $('#current').innerHTML=(G.sample?draw(G,false,true):ico('network'))+'<span><b>'+esc(G.name)+'</b><small>'+esc(G.sub)+'</small></span>'+ico('down')
 $('#palette').innerHTML=strip(palettes[S.theme])+esc(palettes[S.theme][0])+ico('down')
 $('[data-do="undo"]').disabled=!undo.length;$('[data-do="redo"]').disabled=!redo.length
 renderTree();renderPaper();inspector(reset);shelf()
}
