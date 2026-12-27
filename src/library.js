function library(){
 const n=primary(),items=S.swatches,look=style(n,scope==='role')
 let entries=items.map((v,i)=>v.kind!==n.kind?'':`<div class="opt">${sample(n,v.style,true)}<b>${esc(v.key)}</b><small>${esc(roles[v.role][0])}</small><div class="row">${button('use:'+i,'应用','inline')+button('piece:'+i,'SVG')+button('forget:'+i,'删除')}</div></div>`).join('')
 pop('我的样式',`<p>给当前外观起个名字，换模型后可以手动套用，也可以让绘图 Skill 在结构清单中写入相同的 <code>style_key</code>。收藏不包含原始图片。</p>
 <div class="row"> <div class="libpic">${sample(n,look)}</div><input id="libkey" style="flex:1" maxlength="48" placeholder="例如　薄荷色特征图" aria-label="样式名称">${button('collect','收藏当前样式','primary')}</div>
 <div class="rightnote" id="libinfo"></div><h3>${{zone:'分组样式',node:'小模块样式',edge:'连线样式'}[n.kind]}</h3>
 <div class="grid">${entries||'<small>此类还没有收藏。</small>'}</div><h3>推荐组合</h3><p class="muted">点选后应用到当前选择，颜色、材质和外形仍可分别调整。</p><div class="grid">${recipeRow(n)}</div>`,button('piece:current','导出当前外形 SVG','inline')+button('style','下载通用配置','inline')+button('close','完成','primary'))
}
function cleanSwatches(v){
 if(!Array.isArray(v))return []
 let a=[]
 for(let x of v){
 if(!safeId(x.key)||a.some(t=>t.key===x.key)||!['node','zone','edge'].includes(x.kind)||!Object.hasOwn(roles,x.role))continue
 if((edgeRoles.includes(x.role)?'edge':x.role==='group_zone'?'zone':'node')!==x.kind)continue
 a.push({key:x.key,role:x.role,kind:x.kind,style:scrub(x.style)})
 }
 return a
}
function componentFile(entry){
 let n=primary(),s=entry?{...base(entry.role),...entry.style}:style(n,scope==='role')
 let w=entry?204:Math.max(48,n.w||180),h=entry?82:Math.max(44,n.h||70)
 if(entry&&n.kind==='edge')h=68
 let a={...n,x:18,y:18,w,h,caption:null,label:entry?'':n.label,inline:false,pts:[[18,18+h/2],[18+w,18+h/2]]}
 const content=n.kind==='edge'?edge(a,s):body(a,s)
 download('component.svg',begin(w+36,h+36,`<g id="component" data-style-key="${esc(entry?.key||n.id)}">${content}</g>`,`width="${w+36}" height="${h+36}"`),'image/svg+xml')
}
function styleCard(){
 let list=[...Object.keys(roles).map(r=>({role:r,kind:edgeRoles.includes(r)?'edge':r==='group_zone'?'zone':'node',key:roles[r][0],style:style({role:r},true)})),...S.swatches]
 let out='',h=Math.ceil(list.length/4)*150+40
 list.forEach((a,i)=>{
 let x=i%4*256,y=Math.floor(i/4)*150+22
 const w=a.kind==='edge'?178:a.kind==='zone'?204:['matrix','grid','oval','sheet'].includes(a.style.shape)?75:a.style.shape==='beads'?39:138
 const o={id:'item'+i,role:a.role,kind:a.kind,x:x+128-w/2,y:y+8,w,h:67,label:a.kind==='zone'?'Group':a.role==='math_op'?'+':a.role==='vector'?'':a.role==='matrix'?'K':a.role.includes('feature')?'X':a.role==='conv_linear'?'Conv':a.role==='pool'?'Max/Avg':a.kind==='edge'?'':a.kind==='node'?'Block':'',pts:[[x+40,y+59],[x+128,y+59],[x+128,y+27],[x+216,y+27]]}
 let s={...base(a.role),...a.style}
 out+=`<g id="sample-${i}" data-role="${a.role}" data-style-key="${esc(i<Object.keys(roles).length?'':a.key)}">${a.kind==='edge'?edge(o,s):body(o,s)}${txt(a.key,x+128,y+102,{size:18,font:'Microsoft YaHei',text:S.global.ink},232)}${txt(a.role,x+128,y+123,{size:16,font:'Consolas',text:S.global.ink},226)}</g>`
 })
 return begin(1024,h,`<rect width="1024" height="${h}" fill="${S.global.canvas}"/>`+out,`width="1024" height="${h}"`)
}
