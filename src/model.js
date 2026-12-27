const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), copy=o=>JSON.parse(JSON.stringify(o))
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const mix=(s,t,a)=>'#'+[1,3,5].map(i=>Math.round(parseInt(s.slice(i,i+2),16)*(1-a)+parseInt(t.slice(i,i+2),16)*a).toString(16).padStart(2,'0')).join('').toUpperCase()
const clamp=(x,l,h)=>Math.min(h,Math.max(l,Number.isFinite(+x)? +x:l))
const color=c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)
const roles={
 input_output:['输入与输出',2,'stack'],encoder_stage:['编码阶段',0,'prism'],decoder_stage:['解码阶段',1,'prism'],bottleneck:['瓶颈',3,'prism'],
 conv_linear:['卷积与线性层',0,'round'],fixed_op:['固定运算',1,'round'],attention_gate:['注意力门控',3,'pill'],key_fusion:['融合层',1,'double'],
 feature_tensor:['特征张量',2,'prism'],high_freq_feature:['高频特征',2,'grid'],low_freq_feature:['低频特征',0,'stack'],math_op:['数学运算',5,'oval'],group_zone:['模块分组',4,'round'],
 pool:['池化',1,'round','fixed_op'],act:['激活',3,'pill','fixed_op'],norm:['归一化',2,'round','fixed_op'],vector:['通道向量',2,'beads','feature_tensor'],plane:['特征平面',2,'grid','feature_tensor'],matrix:['注意力矩阵',3,'matrix','feature_tensor'],
 main_flow:['主干连线',0],skip_connection:['跨层连接',2],semantic_guide:['引导线',1],residual:['残差路径',3],aux_loss:['辅助损失',1],shared_weight:['共享权重',0]
}
const baseRole=r=>roles[r]?.[3]||r
const edgeRoles=['main_flow','skip_connection','semantic_guide','residual','aux_loss','shared_weight']
const fontList=['Cambria','Times New Roman','Georgia','Arial','Calibri','Segoe UI','Consolas','SimSun','Microsoft YaHei']
const shapes={round:'圆角框',prism:'立体块',stack:'张量叠片',double:'错位双层',pill:'胶囊',bevel:'切角',hex:'六边形',grid:'网格片',matrix:'矩阵叠片',beads:'通道向量',oval:'椭圆',slant:'斜切片',rect:'直角框',ring:'双轮廓',sheet:'斜叠片',flag:'箭头块',bare:'仅文字',tube:'圆柱'}
const zones={round:'圆角分组',rect:'直角分组',bevel:'切角分组',double:'错位双层',ring:'双轮廓',tab:'页签分组'}
const effects={flat:'平面',rise:'悬浮',inset:'内嵌',up:'上投影',down:'下投影',relief:'浮雕',glass:'磨砂渐变',soft:'柔影',fade:'横向渐变',edge:'底边高光',halo:'柔光',fold:'折角'}
const patterns={none:'纯色',grid:'方格',checker:'棋盘',number:'编号格',dots:'点阵',hatch:'斜线',hori:'横纹',vert:'竖纹',cross:'交叉线',stripe:'分带',plus:'十字',diag:'反斜线'}
const lines={solid:'实线',dashed:'虚线',dotted:'点线',dashdot:'点划线',none:'无框'}
const arrowTypes={arrow:'实心箭头',open:'开放箭头',dot:'端点',none:'无箭头'}
const defaults=()=>({v:'tu.yang/3',theme:0,active:'sc',global:{canvas:'#FFFFFF',font:'Cambria',size:19,ink:'#20384A',width:160,formula:true,dimensions:false,print:true},roles:{},swatches:[],edits:{},custom:null})
let S=defaults(),G,chosen=[],scope='one',compare=false,zoom=1,tab='shape',offset=0,clip=null,folded=new Set(),treeInit=true
const primary=()=>G.items.find(n=>n.id===chosen.at(-1)),doc=()=>S.edits[S.active]||{},over=(id)=>doc().over?.[id]||{}
function base(r){
 const [name,idx,shape]=roles[r],p=palettes[S.theme].slice(2),f=p[idx]||'#FFFFFF'
 if(edgeRoles.includes(r))return {stroke:r==='main_flow'?'#415667':mix(f,'#1d3346',.62),sw:1.65,line:r==='residual'?'dashed':r==='shared_weight'?'dotted':'solid',arrow:'arrow',text:S.global.ink,font:S.global.font,size:16}
 let z=r==='group_zone'
 return {fill:f,stroke:mix(f,'#1E3D52',z?.32:.41),text:S.global.ink,shape,effect:'flat',pattern:'none',sw:z?1.25:1.45,radius:z?18:8,depth:8,opacity:100,line:z?'dashed':'solid',font:S.global.font,size:S.global.size+(z?2:r==='math_op'?5:0),bold:z,italic:false,back:false,backShape:'round',backOpacity:100,backPattern:'none',backFill:'#F4F7FB',backStroke:'#BACAD9',pad:5,backRadius:7,backWidth:1,top:'auto',side:'auto',tint:'auto',accent:'auto',gap:12,formula:true,dims:true,align:'start',showLabel:true}
}
function style(n,no=false){
 let p=palettes[S.theme].slice(2),v={}
 if(n.tone!=null){v.fill=mix(p[n.tone],'#FFFFFF',n.wash??.58);v.stroke=mix(p[n.tone],'#233F52',.24)}
 return {...base(n.role),...v,...n.default,...S.roles[n.role],...S.swatches.find(v=>v.kind===n.kind&&v.key===n.style_key)?.style,...((compare||no)?{}:over(n.id))}
}
function graph(id,name,sub,w,h){
 let items=[],m=new Map()
 function add(n){if(m.has(n.id))throw Error('重复 ID '+n.id);items.push(n);m.set(n.id,n);return n}
 function zone(id,label,x,y,w,h,tone,parent='',more={}){return add({id,label,role:'group_zone',kind:'zone',x,y,w,h,tone,parent,...more})}
 function node(id,label,role,cx,cy,w,h,parent='',more={}){return add({id,label,role,kind:'node',x:cx-w/2,y:cy-h/2,w,h,parent,...more})}
 function link(src,dst,pts,role='main_flow',more={}){
 let a=m.get(src),b=m.get(dst),end=(n,k)=>[n.x+k*n.w,n.y+n.h/2]
 if(!pts){let [u,v]=end(a,1),[x,y]=end(b,0);pts=v===y?[[u,v],[x,y]]:[[u,v],[(u+x)/2,v],[(u+x)/2,y],[x,y]]}
 return add({id:'edge.'+src+'.'+dst,role,kind:'edge',label:a.label+' → '+b.label,src,dst,pts,...more})
 }
 function chain(ids){ids.split(' ').forEach((id,i,ar)=>{if(i)link(ar[i-1],id)})}
 return {id,name,sub,w,h,items,m,zone,node,link,chain,dots:[],notes:[],macro:'module_dual_branch',sample:true}
}
function sc(){
 let g=graph('sc','SC-Gate','三视图空间与通道注意力',1190,686),{zone:z,node:n,link:e,chain:c}=g
 g.formula='Y = X + DropPath(γ · (X ⊙ σ(C(X) + S(X))))'
 g.info='SCGate3D 常规三维输入的结构示例。三路 Max 与 Avg 沿对应轴归约，C 为通道拼接。1×1、7×7 是二维卷积，A 表示补回该轴。IN 为 InstanceNorm3d(1)。全 1 空间尺寸时，代码令空间项为零。'
 g.first='fc1'
 z('channel','Channel attention',116,53,751,147,0,'',{default:{line:'solid'},wash:.49})
 z('spatial','Tri-view spatial attention',116,219,751,409,2,'',{default:{line:'solid'},wash:.74})
 n('X','X','input_output',52,423,60,89,'',{dims:'C × D × H × W',default:{size:25,italic:true}})
 n('gap','GAP 3D','pool',205,139,102,52,'channel')
 n('v0','z','vector',315,139,30,78,'channel',{caption:'z'})
 n('fc1','FC₁','conv_linear',414,139,89,52,'channel',{dims:'C → r',formula:'W₁ z'})
 n('relu','ReLU','act',548,139,101,48,'channel')
 n('fc2','FC₂','conv_linear',679,139,88,52,'channel',{dims:'r → C',formula:'W₂ · ReLU(W₁ z)'})
 n('c','C(X)','vector',798,139,35,78,'channel',{caption:'C(X)'})
 c('gap v0 fc1 relu fc2 c')
 e('X','gap',[[82,423],[97,423],[97,139],[154,139]])
 const axes=['D','H','W'],ys=[316,436,556]
 g.dots.push([97,423],[97,316],[97,436],[97,139],[97,556])
 axes.forEach((a,i)=>{
 let y=ys[i],p='view'+a,k=s=>s+a
 z(p,['Axial','Coronal','Sagittal'][i],137,y-50,568,102,2,'spatial',{wash:.94,default:{size:16,radius:10,line:'none',showLabel:false}})
 n(k('max'),'Max','pool',196,y-22,77,33,p,{default:{size:17},dims:a})
 n(k('avg'),'Avg','pool',196,y+22,77,33,p,{default:{size:17},dims:a})
 n(k('cat'),'C','math_op',269,y,32,32,p,{default:{size:18}})
 n(k('project'),'1×1','conv_linear',344,y,78,49,p,{dims:'2C → C'})
 n(k('leaky'),'LReLU','act',453,y,98,44,p)
 n(k('filter'),'7×7','conv_linear',559,y,72,49,p,{dims:'C → 1',code:['conv_h','conv_w','conv_d'][i]})
 n(k('map'),'A'+['ᴅ','ʜ','ᴡ'][i],'plane',652,y,55,58,p,{default:{size:18,shape:['grid','matrix','sheet'][i]},dims:['1×H×W','D×1×W','D×H×1'][i]})
 for(let [op,dy] of [['max',-22],['avg',22]]){
 e('X',k(op),[[82,423],[97,423],[97,y],[145,y],[145,y+dy],[157.5,y+dy]])
 e(k(op),k('cat'),[[234.5,y+dy],[269,y+dy],[269,y+Math.sign(dy)*16]])}
 g.dots.push([145,y]);c(['cat','project','leaky','filter','map'].map(k).join(' '))
 })
 n('sum3','+','math_op',740,436,38,38,'spatial')
 n('in3','IN 3D','norm',813,436,72,54,'spatial',{formula:'S(X)'})
 for(let i=0;i<3;i++){let y=ys[i];e('map'+axes[i],'sum3',i===1?null:[[679.5,y],[740,y],[740,436+Math.sign(i-1)*19]])}
 e('sum3','in3')
 n('cs','+','math_op',917,350,42,42)
 n('sigmoid','σ','attention_gate',995,350,59,47,'',{default:{size:26,italic:true}})
 n('prod','⊙','math_op',1081,350,44,44)
 n('gamma','× γ','fixed_op',1081,434,81,48)
 n('dp','DropPath','fixed_op',1081,518,126,50,'',{train:true})
 n('add','+','math_op',1081,598,42,42)
 n('out','Y','input_output',1153,598,46,64,'',{default:{size:23,italic:true}})
 e('c','cs',[[815.5,139],[917,139],[917,329]])
 e('in3','cs',[[849,436],[917,436],[917,371]])
 c('cs sigmoid prod')
 e('X','prod',[[82,423],[97,423],[97,24],[1081,24],[1081,328]])
 e('prod','gamma',[[1081,372],[1081,410]])
 e('gamma','dp',[[1081,458],[1081,493]])
 e('dp','add',[[1081,543],[1081,577]])
 e('X','add',[[82,423],[97,423],[97,658],[973,658],[973,598],[1060,598]],'residual')
 e('add','out')
 g.notes.push([885,420,'S(X)'],[1061,67,'X'],[640,82,'r = max(⌊C / 16⌋, 4)'],[127,298,'D'],[127,419,'H'],[127,540,'W'])
 return g
}
function residual(){
 let g=graph('res','Residual block','残差块与恒等连接',1010,377),{node:n,zone:z,link:e,chain:c}=g
 g.first='conv1';g.formula='Y = ReLU(F(X) + X)';g.macro='module_cascade_residual'
 n('X','X','input_output',54,235,54,86)
 z('residual_unit','Residual mapping   F(X)',120,101,579,219,0)
 for(let i=0;i<2;i++){
 let box='unit'+i,x=144+i*296
 z(box,i?'Convolution':'Feature extraction',x,161,i?230:277,124,i?1:2,'residual_unit',{default:{line:'solid',size:17}})
 n('conv'+(i+1),'3×3','conv_linear',x+54,235,78,54,box)
 n('bn'+i,'BN','norm',x+151+(i?20:0),235,68,50,box)}
 n('act','ReLU','act',373,235,73,46,'unit0',{default:{size:17}})
 n('sum','+','math_op',757,235,46,46);n('outrelu','ReLU','act',843,235,83,46)
 n('Y','Y','input_output',949,235,62,90)
 c('X conv1 bn0 act conv2 bn1 sum outrelu Y')
 e('X','sum',[[81,235],[101,235],[101,49],[757,49],[757,212]],'residual')
 g.dots.push([101,235]);return g
}
function qkv(){
 let g=graph('qkv','Self-attention','缩放点积注意力',1040,514),{node:n,zone:z,link:e,chain:c}=g
 g.first='K';g.macro='matrix_attention_flow';g.formula='Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V'
 z('project','Linear projections',128,36,305,442,0)
 n('X','X','input_output',58,273,58,98)
 ;['Q','K','V'].forEach((k,i)=>{
 let y=127+i*146
 n('proj'+k,'W'+['Q','K','V'][i],'conv_linear',212,y,92,58,'project',{default:{italic:true}})
 n(k,k,'matrix',355,y,82,83,'project',{tone:[0,3,2][i],wash:0,default:{size:24,italic:true}})
 e('X','proj'+k,[[87,273],[107,273],[107,y],[166,y]]);e('proj'+k,k)
 })
 g.dots.push([107,273])
 z('score','Scaled dot product',463,35,419,288,3)
 n('dot','QKᵀ','key_fusion',541,127,93,56,'score');n('scale','÷√dₖ','fixed_op',671,127,92,59,'score')
 n('sm','Softmax','act',793,127,114,53,'score')
 n('A','A','matrix',793,244,79,81,'score')
 n('prod','×','math_op',793,419,46,46);n('Y','Y','input_output',961,419,75,90)
 c('Q dot scale sm');e('K','dot',[[396,273],[541,273],[541,155]])
 e('sm','A',[[793,153.5],[793,203.5]]);e('A','prod',[[793,284.5],[793,396]])
 c('V prod Y');return g
}
function unet(){
 let g=graph('u','U-Net','编码器与解码器示意',1112,596),{zone:z,node:n,link:e}=g
 g.first='enc0';g.macro='unet_classic_u'
 z('encoder','Encoder',116,30,308,414,0)
 z('decoder','Decoder',688,30,308,414,1)
 n('X','X','input_output',53,123,64,87);n('Y','Y','input_output',1059,123,64,87)
 for(let i=0;i<3;i++){
 let x=209+i*58,y=123+i*125,w=118+i*14
 n('enc'+i,'Enc '+(i+1),'encoder_stage',x,y,w,79-i*7,'encoder')
 n('dec'+i,'Dec '+(i+1),'decoder_stage',1112-x,y,w,79-i*7,'decoder')
 n('cat'+i,'C','math_op',1112-x-w/2-61,y,40,40)
 e('enc'+i,'cat'+i,null,'skip_connection');e('cat'+i,'dec'+i)
 if(i){
 e('enc'+(i-1),'enc'+i,[[x-58,y-125+(86-i*7)/2],[x-58,y-63],[x,y-63],[x,y-(79-i*7)/2]])
 let a=g.m.get('cat'+(i-1))
 e('dec'+i,'cat'+(i-1),[[1112-x,y-(79-i*7)/2],[1112-x,y-63],[a.x+20,y-63],[a.x+20,y-105]])
 }}
 e('X','enc0');e('dec0','Y')
 n('bridge','Bottleneck','bottleneck',550,517,168,85)
 e('enc2','bridge',[[325,405.5],[325,517],[466,517]])
 e('bridge','cat2',[[634,517],[653,517],[653,393]])
 g.info='U 形结构的折叠示意。C 表示通道拼接。跨层间的上下采样折叠进阶段连接，不代表具体层数、通道或算子。';return g
}
function sheet(){
 let g=graph('sheet','组件样式库','通用角色样张',1040,730)
 g.first='conv_linear'
 let parts=[['stages','Network stages',['input_output','encoder_stage','bottleneck','decoder_stage']],['operators','Operators',['conv_linear','fixed_op','act','norm','pool','attention_gate','key_fusion','math_op']],['tensors','Feature representations',['feature_tensor','low_freq_feature','high_freq_feature','matrix','plane','vector']]]
 let y=20
 parts.forEach(([id,label,rs],i)=>{
 let h=i?247:151
 g.zone(id,label,24,y,992,h,i)
 rs.forEach((r,k)=>{
 let lb=['X','Encoder','Bridge','Decoder','Conv 3×3','Resize','SiLU','GN','Max/Avg','Gate','Fusion','+','Tensor','L','H','QKᵀ','Map','z'][[0,4,12][i]+k]
 g.node(r,lb,r,152+k%4*244,y+91+Math.floor(k/4)*101,r==='math_op'?50:r==='vector'?153:141,59,id)
 })
 y+=h+22
 })
 return g
}
const builtins=[sc(),residual(),qkv(),unet(),sheet()]
