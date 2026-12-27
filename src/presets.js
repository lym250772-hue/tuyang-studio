// These are optional building blocks, never automatic semantic assignments.
const recipes=[
 ['蓝灰轻描','conv_linear','#E5F1FA','#83A7C1','round','flat',{radius:6}],
 ['杏色低浮','pool','#FCEBD0','#C69967','pill','down',{sw:1.05}],
 ['紫藤门控','attention_gate','#EAE2F7','#A593BE','double','flat',{depth:5,radius:12}],
 ['薄荷切片','feature_tensor','#C7E9DA','#619788','sheet','flat',{depth:12}],
 ['冰蓝柱体','encoder_stage','#C3DFF2','#7F9EB4','prism','flat',{depth:11,side:'#90B8D4',top:'#E1F0FA'}],
 ['暖杏柱体','decoder_stage','#FADDC1','#BC9575','prism','flat',{depth:11,side:'#DFB78F',top:'#FFF1E3'}],
 ['浅海内嵌','conv_linear','#E5F3F1','#82ABA8','round','inset',{radius:10,sw:.85}],
 ['莓红叠片','matrix','#F5D4D8','#BD8397','matrix','flat',{depth:10}],
 ['靛蓝指示','key_fusion','#395F86','#264864','bevel','flat',{text:'#FFFFFF',sw:1.1}],
 ['靛金双层','attention_gate','#FFEDB8','#BC9149','hex','flat',{back:true,backFill:'#E3E8FA',backStroke:'#9AA7C3',backShape:'bevel',pad:6}],
 ['灰阶线稿','fixed_op','#FFFFFF','#455766','rect','flat',{sw:1.2,font:'Times New Roman'}],
 ['序列编号','feature_tensor','#E4F0FA','#799EBA','rect','flat',{pattern:'number',tint:'#244968',showLabel:false,gap:13}],
 ['雾蓝底板','group_zone','#EEF5FC','#94B3C9','round','flat',{line:'solid',radius:14}],
 ['细虚线分组','group_zone','#FFFFFF','#77988B','round','flat',{line:'dashed',sw:1.45}],
 ['薄荷页签','group_zone','#EFF8F4','#8AB19F','tab','flat',{line:'solid',side:'#CDE8DF'}],
 ['淡杏无框','group_zone','#FEF1DF','#C58F63','round','flat',{line:'none',radius:20}],
 ['双层卡片','group_zone','#F6F3FB','#A396BB','double','flat',{line:'solid',depth:7}],
 ['技术网格','group_zone','#F7FAFC','#8EA9C2','bevel','flat',{pattern:'grid',tint:'#BCCDDD',gap:17,line:'solid'}],
 ['主干实线','main_flow','#384F61','solid','arrow',1.8],
 ['细虚线回路','residual','#657991','dashed','open',1.5],
 ['青绿引导','semantic_guide','#258472','solid','arrow',1.7],
 ['并联端点','shared_weight','#81739E','dotted','dot',1.6]
]
function readyLook(i){
 const [key,role,f,b,shape,effect,extras]=recipes[i]
 const edge=edgeRoles.includes(role)
 const style={...base(role),...(edge?{stroke:f,line:b,arrow:shape,sw:effect}:{fill:f,stroke:b,shape,effect,...extras})}
 return {key,role,kind:edge?'edge':role==='group_zone'?'zone':'node',style}
}
function recipeRow(n){
 return recipes.map((_,i)=>{
 const item=readyLook(i)
 if(item.kind!==n.kind)return ''
 let s=item.style,a=sample(n,s,true)
 if(!s.showLabel)a=sample({...n,label:''},s,true)
 return button('recipe:'+i,a+'<b>'+item.key+'</b>','opt')
 }).join('')
}
