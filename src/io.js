const safeId=id=>typeof id==='string'&&id.trim().length>0&&id.length<=240&&!/[\u0000-\u001f]/.test(id)&&!['__proto__','constructor','prototype','$links'].includes(id)
const hash=s=>{let x=2166136261;for(let i=0;i<s.length;i++)x=Math.imul(x^s.charCodeAt(i),16777619);return (x>>>0).toString(16)}
function adapt(input){
 if(!input||!Array.isArray(input.nodes)||!input.nodes.length)throw Error('请导入带 nodes 数组的 model_graph.json。')
 let nodes=copy(input.nodes),edges=copy(input.edges||[]),groups=copy(input.groups||[])
 if(nodes.length+edges.length+groups.length>1500)throw Error('图层超过 1500 个，建议按模块拆分。')
 let ids=new Set(),parent=new Map(),isBox=x=>Array.isArray(x)&&x.length===4&&x.every(Number.isFinite)&&Math.min(...x)>=0&&x[2]>=22&&x[3]>=20&&Math.max(...x)<1e5
 const ordered=a=>a.sort((a,b)=>a[0]<b[0]?-1:a[0]===b[0]?0:1)
 let identity=JSON.stringify([input.model_name||input.name,ordered(nodes.map(n=>[n.id,n.label,n.semantic_role,n.parent,n.stage,n.group])),ordered(groups.map(n=>[n.id,n.parent])),ordered(edges.map(n=>[n.id,n.src,n.dst,n.kind]))])
 let g=graph('import-'+hash(identity),String(input.model_name||input.name||'自定义结构').slice(0,120),'我的模型',1060,340)
 g.sample=false;g.formula=String(input.formula||'').slice(0,240)
 if(input.macro_archetype)g.macro=validMacro.includes(input.macro_archetype)?input.macro_archetype:'serial_stages_lr'
 else g.macro='serial_stages_lr'
 let stages=new Map()
 nodes=nodes.filter(n=>{if(n.semantic_role==='group_zone'){groups.push(n);return false}return true})
 if(!nodes.length)throw Error('清单中没有可绘制的小模块。')
 for(let n of nodes){
 if(!n.parent&&(n.group||n.stage)){
 let k=String(n.group||n.stage)
 if(!groups.some(a=>a.id===k)){if(!stages.has(k))stages.set(k,{id:'group.'+k,label:k});n.parent=stages.get(k).id}else n.parent=k
 }}
 groups.push(...stages.values())
 for(let n of [...nodes,...groups,...edges]){
 if(!safeId(n.id)||ids.has(n.id))throw Error('每个分组、节点和连线需要独立的字符串 ID。异常项 '+String(n.id))
 ids.add(n.id);if(n.parent)parent.set(n.id,n.parent)
 }
 let grp=new Set(groups.map(a=>a.id)),nm=new Set(nodes.map(n=>n.id))
 for(let [id,p] of parent){let d=0;while(p){if(!grp.has(p)||p===id||++d>25)throw Error('请检查分组引用或层级循环 '+id);p=parent.get(p)}}
 for(let n of nodes)if(!Object.hasOwn(roles,n.semantic_role)||edgeRoles.includes(n.semantic_role))throw Error('请设置正确的 semantic_role。未知角色 '+String(n.semantic_role))
 for(let e of edges)if(!nm.has(e.src)||!nm.has(e.dst)||!edgeRoles.includes(e.kind))throw Error('连线端点或类型无效 '+e.id)
 const layout=[...nodes,...groups].every(n=>isBox(n.bbox))&&edges.every(e=>Array.isArray(e.pts)&&e.pts.length>=2&&e.pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<1e5)))
 const label=n=>String(n.label||n.id).slice(0,150),pa=a=>a.parent||''
 function put(n,x,y,w,h){
 g.node(n.id,label(n),n.semantic_role,x+w/2,y+h/2,w,h,pa(n),{dims:String(n.out_shape||'').slice(0,80),formula:String(n.formula||'').slice(0,100),inline:true,uncertain:n.status==='NEEDS_CONFIRM'})
 }
 if(layout){
 let byparent=p=>groups.filter(a=>pa(a)===p).forEach(n=>{g.zone(n.id,label(n),...n.bbox,null,p);byparent(n.id)})
 byparent('')
 for(let n of nodes)put(n,...n.bbox)
 }else{
 g.card=true;g.sub='按分组排列 · 样式清单'
 function lay(p='',x=16,y=16,w=1028){
 let ns=nodes.filter(n=>pa(n)===p),cols=Math.max(1,Math.floor(w/191))
 ns.forEach((n,i)=>put(n,x+i%cols*w/cols+18,y+Math.floor(i/cols)*115+12,w/cols-36,78))
 y+=Math.ceil(ns.length/cols)*115
 for(let n of groups.filter(n=>pa(n)===p)){
 let z=g.zone(n.id,label(n),x,y,w,0,null,p)
 z.h=Math.max(64,lay(n.id,x+12,y+55,w-24)-y+8);y+=z.h+15
 }return y
 }
 let y=lay()
 if(edges.length)g.notes.push([530,y+20,'Edge styles']);y+=40
 edges.forEach((e,i)=>{let x=38+i%3*344,a=y+Math.floor(i/3)*64;e.pts=[[x,a+37],[x+286,a+37]];g.notes.push([x+143,a+14,short(e.src,13)+' → '+short(e.dst,13)])})
 g.h=y+Math.ceil(edges.length/3)*64+10
 }
 for(let e of edges)g.link(e.src,e.dst,e.pts,e.kind,{id:e.id,note:layout&&e.label?String(e.label):''})
 if(layout){g.w=0;g.h=0;for(let n of g.items)for(let [x,y] of n.pts||[[n.x+n.w,n.y+n.h]]){g.w=Math.max(g.w,x+22);g.h=Math.max(g.h,y+25)}}
 for(let t of [...groups,...nodes,...edges])if(safeId(t.style_key))g.m.get(t.id).style_key=t.style_key
 g.first=nodes[0].id
 g.info=(layout?'按提供的坐标显示图形。':'未提供完整坐标，显示分组样式清单，连线在下方单独列出。')+'本工具不执行模型，请根据 forward 核实拓扑。'
 return g
}
const short=(s,k)=>s.length<=k?s:s.slice(0,k-1)+'…'
const validMacro=['unet_dual_column_callout','unet_classic_u','unet_horizontal_two_row','pyramid_multiscale','serial_stages_lr','dual_stream_parallel','module_dual_branch','module_cascade_residual','matrix_attention_flow','unrolled_temporal_ssm','diffusion_dual_trajectory','ablation_side_by_side']
const proto={round:'op_box',prism:'tensor_prism',stack:'tensor_stack',sheet:'tensor_sheet',grid:'tensor_grid',matrix:'tensor_grid',beads:'channel_beads',oval:'math_circle',pill:'op_pill'}
function v1(s,r){
 if(edgeRoles.includes(r))return {color:s.stroke,dash:s.line==='solid'?null:dash(s.line),width_role:r==='main_flow'?'main':'aux',routing:'orthogonal'}
 let sh={rect:'sharp_rect',bevel:'chamfer',double:'double_offset',hex:'hexagon',pill:'pill',prism:'sharp_rect'}
 return {fill:s.fill,stroke:s.stroke,text_color:s.text,prototype:r==='group_zone'?'zone_panel':proto[s.shape]||'op_box',shape:sh[s.shape]||'rounded_rect',material:({inset:'inset',rise:'elevated',glass:'frosted',soft:'float',down:'float'})[s.effect]||'flat',pattern:['dots','grid','checker','hatch'].includes(s.pattern)?s.pattern:'none'}
}
function spec(globalOnly=false){
 let p=S.global,r={},e={},d={},scale=p.width/(globalOnly?1190:G.w)*72/25.4
 for(let role of Object.keys(roles)){
 let s=style({role},true);d[role]=s
 if(baseRole(role)===role)(edgeRoles.includes(role)?e:r)[role]=v1(s,role)
 }
 let labels={},resolved={},overrides={}
 if(!globalOnly)for(let n of G.items){
 labels[n.id]={kind:n.kind,role:n.role,parent:n.parent||null,label:n.label,style_key:n.style_key||null,...(n.src?{src:n.src,dst:n.dst}:{})}
 resolved[n.id]=style(n)
 if(Object.keys(over(n.id)).length)overrides[n.id]=over(n.id)
 }
 return {
 schema_version:'diagram_spec.v1',
 meta:{name:globalOnly?'Reusable style':G.name,venue_preset:'custom',target_print_width_mm:p.width,source_width_mm:p.width,vector_safe:p.print},
 purpose:{kind:!globalOnly&&G.id==='u'?'overall_architecture':'module_detail'},
 layout:{macro_archetype:globalOnly?'serial_stages_lr':G.macro},
 style:{palette_name:palettes[S.theme][0],canvas_bg:p.canvas,ink_primary:p.ink,roles:r,edges:e,
 typography:{latin_font:p.font,cjk_font:'SimSun',title_pt_145mm:+((p.size+2)*scale).toFixed(2),operator_pt_145mm:+(p.size*scale).toFixed(2)},
 strokes_145mm:{node_outline_pt:+(1.45*scale).toFixed(3),main_arrow_pt:+(1.65*scale).toFixed(3)}},
 content:{formulas_overall:p.formula?'bottom_only':'off',formulas_detail:p.formula?'both':'off',tensor_dims:p.dimensions?'all_paths':'none'},
 module_style:{version:3,scope:globalOnly?'roles':'figure',graph_key:globalOnly?null:G.id,model:globalOnly?null:G.name,sample:globalOnly?null:G.sample,layout_hint_only:true,unit:'viewBox',reference_width:globalOnly?1190:G.w,
 global:p,swatches:S.swatches,palette:S.theme,role_overrides:S.roles,defaults:d,objects:labels,overrides,resolved,asset_slots:globalOnly?{}:Object.fromEntries(Object.entries(doc().assets||{}).map(([k,v])=>[k,v.name]))}
 }
}
const keymap={backShape:zones,backPattern:patterns,shape:{...shapes,...zones},effect:effects,pattern:patterns,line:lines,font:Object.fromEntries(fontList.map(f=>[f,1])),align:{start:1,middle:1,end:1},arrow:arrowTypes}
function scrub(o,role=false){
 let out={},b=base('conv_linear')
 for(let [k,v] of Object.entries(o||{})){
 if(!Object.hasOwn(b,k)&&k!=='arrow')continue
 if(Object.hasOwn(keymap,k)){if(typeof v==='string'&&Object.hasOwn(keymap[k],v))out[k]=v}
 else if(typeof b[k]==='number'&&Number.isFinite(v))out[k]=clamp(v,['size','gap'].includes(k)?5:0,(k==='opacity'||k==='backOpacity')?100:k==='sw'?5:36)
 else if(typeof b[k]==='boolean'&&typeof v==='boolean')out[k]=v
 else if(typeof b[k]==='string'&&(color(v)||(v==='auto'&&b[k]==='auto')))out[k]=v
 }
 return out
}
function cleanRoles(rs){return Object.fromEntries(Object.entries(rs||{}).filter(([k])=>Object.hasOwn(roles,k)).map(([k,v])=>[k,scrub(v)]))}
function cleanGlobal(p={}){
 let d=defaults().global
 for(let k of ['canvas','ink'])if(color(p[k]))d[k]=p[k]
 if(fontList.includes(p.font))d.font=p.font
 if(p.width)d.width=clamp(p.width,60,420)
 if(p.size)d.size=clamp(p.size,12,32)
 for(let k of ['formula','dimensions','print'])if(typeof p[k]==='boolean')d[k]=p[k]
 return d
}
function cleanOver(obj,index){return Object.fromEntries(Object.entries(obj||{}).filter(([k])=>index.has(k)).map(([k,v])=>[k,scrub(v)]))}
function restore(o){
 let r=defaults()
 r.global=cleanGlobal(o.global);r.roles=cleanRoles(o.roles);r.swatches=cleanSwatches(o.swatches)
 if(Number.isInteger(o.theme)&&palettes[o.theme])r.theme=o.theme
 let gs=[...builtins]
 if(o.custom){gs.push(adapt(o.custom));r.custom=o.custom}
 if(gs.some(g=>g.id===o.active))r.active=o.active
 for(let g of gs){
 let d=o.edits?.[g.id];if(!d)continue
 let assets={}
 for(let [k,v] of Object.entries(d.assets||{}))if(g.m.get(k)?.kind==='node'&&typeof v.data==='string'&&/^data:image\/(png|webp|jpeg);base64,[\w+/=]+$/.test(v.data))assets[k]={name:String(v.name),data:v.data}
 r.edits[g.id]={over:cleanOver(d.over,g.m),assets}
 }
 return r
}
function importData(o){
 let msg='已载入工程'
 if(o.v==='tu.yang/3'){
 let fresh=restore(o);remember();S=fresh
 }else if(o.nodes){
 let g=adapt(o);remember();S.custom=o;S.active=g.id;msg=g.card?'已加载样式清单。未补画缺失的连线。':'已按提供的坐标加载模块'
 }else if(o.schema_version==='diagram_spec.v1'&&o.style){
 let a=o.module_style;remember()
 if(a?.version===3){
 S.global=cleanGlobal(a.global);S.roles=cleanRoles(a.role_overrides);S.swatches=cleanSwatches(a.swatches)
 if(Number.isInteger(a.palette)&&palettes[a.palette])S.theme=a.palette
 let target=a.graph_key===G.id&&a.model===G.name
 if(target)ownDoc().over=cleanOver(a.overrides,G.m)
 msg=target?'已恢复通用规则与逐项覆盖':'已应用通用规则。当前图保留单独设置。'
 if(target&&Object.keys(a.asset_slots||{}).length){ownDoc().assets={};msg='样式不含原始素材，请重新关联或导入完整工程。'}
 }else{
 let rs={}
 for(let [k,v] of Object.entries(o.style.roles||{})){
 if(!Object.hasOwn(roles,k))continue
 let a=({op_box:'round',tensor_prism:'prism',tensor_stack:'stack',tensor_grid:'grid',channel_beads:'beads',tensor_sheet:'sheet',math_circle:'oval',op_pill:'pill'})[v.prototype]
 rs[k]=scrub({...v,text:v.text_color,shape:a==='round'||!a?({chamfer:'bevel',hexagon:'hex',pill:'pill',double_offset:'double',sharp_rect:'rect'})[v.shape]||'round':a,effect:({elevated:'rise',float:'soft',frosted:'glass',inset:'inset'})[v.material]||'flat'})
 }
 for(let [k,v] of Object.entries(o.style.edges||{}))if(edgeRoles.includes(k))rs[k]=scrub({stroke:v.color,line:v.dash?'dashed':'solid'})
 S.roles=rs
 for(let [k,v] of Object.entries({ink:o.style.ink_primary,canvas:o.style.canvas_bg}))if(color(v))S.global[k]=v
 let f=fontList.find(f=>(o.style.typography?.latin_font||'').includes(f));if(f)S.global.font=f
 msg='已映射 V2 基础角色样式。布局及外部素材不导入。'
 }
 }else throw Error('请使用 model_graph、diagram_spec 或本工作台保存的工程 JSON。')
 loadG();refresh(true);toast(msg)
}
function promptText(globalOnly=false){
 let p=S.global,o=spec(globalOnly).module_style
 let fmt=s=>s.arrow?[s.stroke,s.line,s.arrow,s.sw].join(' / '):[s.fill,'描边 '+s.stroke,'字色 '+s.text,(shapes[s.shape]||zones[s.shape]),effects[s.effect],patterns[s.pattern],s.back?'底衬 '+s.backFill:'',s.font].filter(Boolean).join(' · ')
 return [
 '请用我一并提供的模型代码和结构清单生成可编辑科研结构图。先核实 forward 中的实际连接、条件分支、操作次序和张量维度。未确认处须标明，不把模块注册顺序当作连线。',
 '配套文件为 '+(globalOnly?'style_spec.json':'diagram_spec.json')+'。请读取 module_style 的完整样式。结构来自模型代码，参考图只决定视觉表达。按可用空间排版，保持同类模块对齐，线不穿字，标注不得裁切。',
 globalOnly||G.sample?'本文件用作通用外观规范。样图中的层名、公式、尺寸、颜色对应的模型含义都不能迁入新网络。仅在明确指向当前样图时应用该图的逐项设置。':'目标模型 '+G.name+'。请按 objects 的稳定 ID 和角色匹配；按 resolved[id] 逐项绘制。未匹配 ID 只采用角色默认值，并列出未匹配项。',
 '优先级为单项覆盖 > 命名样式 > 精确角色 > 主题。组的背景、节点底衬、实体表面与文字互相独立。顶面或侧面为 auto 时分别以正面向白色混合 53% 或向描边混合 49%。',
 '版面宽 '+p.width+' mm，画布 '+p.canvas+'，字体 '+p.font+'，图内基准字号 '+p.size+' / '+o.reference_width+' 图宽单位。'+(p.print?'特效用矢量叠层，不使用 SVG 滤镜。':'允许柔影滤镜。')+(p.formula?'只标代码可证实的简式。':'不显示公式。')+(p.dimensions?'标注已核实的张量尺寸。':'省略尺寸。'),
 '输入与输出使用提供的对应原件。中间特征使用指定层真实导出数据，标明来源与变换。缺失时用抽象张量示意，并在图注说明。不得将示意伪装为测量结果。',
 ...o.swatches.map(v=>'命名样式 '+v.key+' ｜ '+v.kind+' ｜ '+fmt(v.style)+'。只用于指定了同名 style_key 的对象。'),
 '角色默认样式',...Object.entries(o.defaults).map(([k,v])=>k+' ｜ '+roles[k][0]+' ｜ '+fmt(v)),
 ...Object.keys(o.overrides).map(id=>'单项 '+id+' '+o.objects[id].label+' '+JSON.stringify(o.overrides[id])),
 ...Object.entries(o.asset_slots).map(([id,name])=>'素材 '+id+' ← '+name),
 '保留可编辑文字与分组，给分组、节点、连线写入稳定 ID。导出 SVG 后逐项比对颜色、形状、尺寸和连线，再做成稿宽度预览。'
 ].join('\n')
}
const graphPrompt='请阅读我提供的模型代码，输出一个 UTF-8 的 model_graph.json，供图样工作台指定每个模块的外观。不要生成配色。输入输出、池化、卷积、激活、特征图、拼接、乘加等各自使用独立稳定的字符串 id。顶层须有 model_name、groups、nodes、edges。groups 每项有 id、label、可选 parent（所属大组 ID）。nodes 每项有 id、label、parent、semantic_role，可选 out_shape、formula。semantic_role 取 '+Object.keys(roles).filter(k=>!edgeRoles.includes(k)&&k!=='group_zone').join(' / ')+'。edges 每项有独立 id、src、dst、kind，kind 取 '+edgeRoles.join(' / ')+'。所有 ID 全图唯一。按 forward 确认数据流，不得按注册顺序臆测连线。缺信息标记 status=NEEDS_CONFIRM。可省略坐标以展示分组清单。若需要原布局预览，已收藏的视觉样式可通过 style_key 指定。每个组和节点均给 bbox=[左,上,宽,高]，每条边均给 pts=[[x,y],…]，使用同一个绝对坐标系，建议总宽约 1100、节点高约 50、字体约 19。'
function download(name,data,type='application/json'){
 const url=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type})),a=document.createElement('a')
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function jsonOut(name,v){download(name+'.json',JSON.stringify(v,null,2))}
async function output(fmt){
 if(compare){compare=false;refresh()}
 let svg=draw(),xml=new DOMParser().parseFromString(svg,'image/svg+xml')
 if(xml.querySelector('parsererror')||[...xml.querySelectorAll('*')].some(n=>['d','points','x','y','width','height','transform','data-bbox','data-pts','font-size'].some(k=>/NaN|Infinity|undefined/.test(n.getAttribute(k)||''))))throw Error('导出检查发现 SVG 异常，请检查输入和尺寸。')
 if(fmt==='svg')return download(G.card?'style_sheet.svg':'diagram.svg',svg,'image/svg+xml')
 let root=xml.documentElement,w=2400,h=Math.round(root.viewBox.baseVal.height*w/root.viewBox.baseVal.width)
 if(h>16000||h*w>44000000)throw Error('图片过长，请使用 SVG 或分组导出。')
 root.setAttribute('width',w);root.setAttribute('height',h)
 const img=new Image(),url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(xml)],{type:'image/svg+xml'}))
 try{img.src=url;await img.decode();let a=document.createElement('canvas');a.width=w;a.height=h;a.getContext('2d').drawImage(img,0,0)
 let blob=await new Promise(r=>a.toBlob(r,'image/png'))
 if(!blob)throw Error('PNG 格式转换失败。')
 download('preview_2400.png',blob)
 }finally{URL.revokeObjectURL(url)}
}
