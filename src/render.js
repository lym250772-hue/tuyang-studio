// Unitless geometry. All views and downloads call the same renderer.
const measure=document.createElement('canvas').getContext('2d')
let uid=0
function txt(label,x,y,s,w=1e4,h=1000,anchor='middle'){
 if(!label)return ''
 const l=String(label).split('\n'),font=fontList.includes(s.font)?s.font:'Cambria'
 let size=Math.min(s.size,h/l.length*.90)
 measure.font=(s.italic?'italic ':'')+(s.bold?'bold ':'')+size+'px "'+font+'", "Microsoft YaHei", serif'
 size=Math.max(.1,Math.min(size,size*w/Math.max(1,...l.map(t=>measure.measureText(t).width))))
 return l.map((t,i)=>`<text x="${x}" y="${(y+(i-(l.length-1)/2)*size*1.08+.32*size).toFixed(2)}" text-anchor="${anchor}" font-family="${font}, SimSun, serif" font-size="${size.toFixed(2)}" font-weight="${s.bold?'bold':'normal'}" font-style="${s.italic?'italic':'normal'}" fill="${s.text}">${esc(t)}</text>`).join('')
}
function path(x,y,w,h,shape,rad=8){
 const r=Math.min(rad,h/2,w/2),t=x+w,b=y+h,u=Math.min(w*.18,h*.28,18),h2=y+h/2
 switch(shape){
 case 'pill':return path(x,y,w,h,'round',Math.min(w,h)/2)
 case 'rect':case 'prism':case 'grid':case 'matrix':return `M${x} ${y}H${t}V${b}H${x}Z`
 case 'oval':return `M${x} ${h2}a${w/2} ${h/2} 0 1 0 ${w} 0a${w/2} ${h/2} 0 1 0 ${-w} 0Z`
 case 'bevel':return `M${x+u} ${y}H${t-u}l${u} ${u}V${b-u}l${-u} ${u}H${x+u}l${-u} ${-u}V${y+u}Z`
 case 'hex':return `M${x} ${h2}L${x+u} ${y}H${t-u}L${t} ${h2}L${t-u} ${b}H${x+u}Z`
 case 'slant':case 'sheet':return `M${x} ${y+u}L${t} ${y}V${b-u}L${x} ${b}Z`
 case 'flag':return `M${x} ${y}H${t-u}L${t} ${h2}L${t-u} ${b}H${x}Z`
 case 'tube':return `M${x} ${y+u*.6}Q${x+w/2} ${y-u*.6} ${t} ${y+u*.6}V${b-u*.6}Q${x+w/2} ${b+u*.6} ${x} ${b-u*.6}Z`
 default:return `M${x+r} ${y}H${t-r}q${r} 0 ${r} ${r}V${b-r}q0 ${r} ${-r} ${r}H${x+r}q${-r} 0 ${-r} ${-r}V${y+r}q0 ${-r} ${r} ${-r}Z`
 }}
const dash=(l)=>({dashed:'8 6',dotted:'1 5',dashdot:'9 4 2 4'}[l]||'none')
function tilePattern(mode,x,y,w,h,g,c){
 if(mode==='none')return ''
 const id='pat'+(++uid)
 let size=Math.max(4,g),d=size*2
 const unit={grid:`<path d="M0 ${size}V0H${size}" stroke="${c}" stroke-width="1.5" fill="none"/>`,
 dots:`<circle cx="${size/2}" cy="${size/2}" r="1.45" fill="${c}"/>`,
 hatch:`<path d="M0 ${size}L${size} 0" stroke="${c}" stroke-width="1.2"/>`,
 diag:`<path d="M0 0L${size} ${size}" stroke="${c}" stroke-width="1.2"/>`,
 cross:`<path d="M0 ${size}L${size} 0M0 0L${size} ${size}" stroke="${c}" stroke-width="1.2"/>`,
 hori:`<path d="M0 1H${size}" stroke="${c}"/>`,
 vert:`<path d="M1 0V${size}" stroke="${c}"/>`,
 plus:`<path d="M${size/2-2.5} ${size/2}h5M${size/2} ${size/2-2.5}v5" stroke="${c}"/>`,
 stripe:`<path d="M0 0h${size/2}v${size}H0Z" fill="${c}"/>`,
 checker:`<path d="M0 0h${size}v${size}H0ZM${size} ${size}h${size}v${size}H${size}Z" fill="${c}"/>`}
 if(mode==='number'){
 let a='',nx=Math.max(1,Math.min(16,Math.round(w/Math.max(16,g*1.5)))),ny=Math.max(1,Math.min(10,Math.round(h/Math.max(14,g*1.3))))
 for(let i=0;i<ny;i++)for(let j=0;j<nx;j++){
 a+=`<rect x="${x+j*w/nx}" y="${y+i*h/ny}" width="${w/nx}" height="${h/ny}" stroke="${c}" stroke-width=".8" fill="${c}" fill-opacity="${(i+j)%2*.28}"/>`
 a+=txt(i*nx+j+1,x+(j+.5)*w/nx,y+(i+.5)*h/ny,{text:c,font:'Cambria',size:Math.min(14,g)},w/nx*.82,h/ny)}
 return `<g opacity=".52">${a}</g>`
 }
 if(mode==='checker')size=d
 return `<defs><pattern id="${id}" width="${size}" height="${size}" x="${x}" y="${y}" patternUnits="userSpaceOnUse">${unit[mode]||''}</pattern></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})" opacity=".33"/>`
}
function mat(n,s){
 if(!s.back||n.kind!=='node')return ''
 let p=s.pad,x=n.x-p,y=n.y-p,w=n.w+2*p,h=n.h+2*p,id='mat'+(++uid)
 let d=path(x,y,w,h,s.backShape,s.backRadius)
 return `<g opacity="${s.backOpacity/100}"><path d="${d}" fill="${s.backFill}" stroke="${s.backStroke}" stroke-width="${s.backWidth}"/><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">${tilePattern(s.backPattern,x,y,w,h,s.gap,s.backStroke)}</g></g>`
}
function body(n,s,pic,behind=true){
 let {x,y,w,h}=n,shape=s.shape,fx=s.effect,zone=n.kind==='zone',draw='',f=s.fill,b=s.stroke,l=s.line==='none'?0:s.sw,rx=s.radius
 if(zone&&!Object.hasOwn(zones,shape))shape='round'
 let top=s.top==='auto'?mix(f,'#FFFFFF',.53):s.top,side=s.side==='auto'?mix(f,b,.49):s.side
 let tint=s.tint==='auto'?mix(b,'#34495B',.28):s.tint,accent=s.accent==='auto'?mix(b,'#122E44',.45):s.accent
 let depth=Math.min(s.depth,w*.27,h*.30),a=depth*.72
 const line=`stroke="${b}" stroke-width="${l}" stroke-linejoin="round" stroke-dasharray="${dash(s.line)}"`
 const shapePath=(d,c,attr='')=>`<path d="${d}" fill="${c}" ${attr}/>`
 if(behind)draw+=mat(n,s)
 let outline=path(x,y,w,h,shape,rx),prefix='',post=''
 let v=++uid,clip='cut'+v,grad='grad'+v
 if(['down','rise','up','soft','halo'].includes(fx)){
 let dy=fx==='up'?-3:fx==='halo'?0:fx==='rise'?6:3,dx=fx==='rise'||fx==='halo'?0:2
 if(['soft','halo'].includes(fx)&&!S.global.print){
 prefix+=`<defs><filter id="blur${v}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.8"/></filter></defs>`+shapePath(outline,accent,`opacity=".38" transform="translate(${dx} ${dy})" filter="url(#blur${v})"`)
 }else{
 let count=['rise','soft','halo'].includes(fx)?5:2
 for(let i=count;i>0;i--)prefix+=shapePath(outline,accent,`stroke="${accent}" stroke-width="${i*(fx==='halo'?2.5:1.25)}" opacity="${.23/count}" transform="translate(${dx} ${dy})"`)
 }}
 if(['prism','stack','sheet','matrix','double'].includes(shape)){
 let steps={stack:3,sheet:3,matrix:2,double:1}[shape]
 if(steps)for(let i=steps;i>0;i--)prefix+=shapePath(path(x+depth*i/steps,y+a*(1-i/steps),w-depth,h-a,shape,rx),i===steps?side:top,line)
 if(shape==='prism'){
 prefix+=shapePath(`M${x} ${y+a}l${depth} ${-a}h${w-depth}l${-depth} ${a}Z`,top,line)
 prefix+=shapePath(`M${x+w-depth} ${y+a}l${depth} ${-a}v${h-a}l${-depth} ${a}Z`,side,line)
 }
 w-=depth;h-=a;y+=a
 }
 if(shape==='tube')post+=shapePath(path(x,y,w,Math.min(w*.18,h*.28,18)*1.2,'oval'),top,line)
 let d=path(x,y,w,h,shape,rx)
 let fill=f
 if(fx==='glass'||fx==='fade'){
 prefix+=`<defs><linearGradient id="${grad}" x2="${fx==='fade'?1:0}" y2="${fx==='fade'?0:1}"><stop stop-color="${top}"/><stop offset=".52" stop-color="${f}"/><stop offset="1" stop-color="${side}"/></linearGradient></defs>`
 fill=`url(#${grad})`
 }
 if(fx==='inset'||fx==='relief'||fx==='edge'){
 let col=fx==='relief'?'#FFFFFF':accent
 post+=shapePath(d,'none',`stroke="${col}" stroke-width="7" opacity=".36" transform="translate(1 1)"`)
 post+=shapePath(d,'none',`stroke="${fx==='relief'?accent:'#FFFFFF'}" stroke-width="5" opacity=".48" transform="translate(-2 -2)"`)
 if(fx==='edge')post+=`<path d="M${x} ${y+h-2}h${w}" stroke="${accent}" stroke-width="5"/>`
 }
 if(fx==='fold')post+=shapePath(`M${x+w-13} ${y}l13 13h-13Z`,accent,'opacity=".63"')
 if(shape==='ring')post+=shapePath(path(x+4,y+4,w-8,h-8,'round',Math.max(0,rx-3)),'none',line)
 if(['grid','matrix','sheet'].includes(shape)&&!pic){
 let m=shape==='matrix'?4:5
 for(let i=0;i<m;i++)for(let j=0;j<m;j++){
 let shade=(i*3+j+j*i*2)%7
 post+=`<rect x="${x+j*w/m}" y="${y+i*h/m}" width="${w/m}" height="${h/m}" fill="${shade<2?top:side}" fill-opacity="${.18+.095*shade}" stroke="${b}" stroke-width=".64"/>`}
 }
 if(shape==='beads'&&!pic){
 let vertical=h>w,m=vertical?7:10
 for(let i=0;i<m;i++)post+=`<rect x="${x+(vertical?0:w*i/m)}" y="${y+(vertical?h*i/m:0)}" width="${vertical?w:w/m}" height="${vertical?h/m:h}" fill="${[side,f,top,b,side,top,f][i%7]}" stroke="#FFFFFF" stroke-width="1.5"/>`
 }
 if(shape!=='bare'||pic){
 draw+=`<g opacity="${s.opacity/100}">${prefix}<defs><clipPath id="${clip}"><path d="${d}"/></clipPath></defs>${shapePath(d,fill)}<g clip-path="url(#${clip})">${post}${tilePattern(s.pattern,x,y,w,h,s.gap,tint)}${pic?`<image x="${x}" y="${y}" width="${w}" height="${h}" href="${pic.data}" preserveAspectRatio="xMidYMid meet"/>`:''}</g>${shapePath(d,'none',line)}</g>`
 }
 if(zone){
 if(!s.showLabel)return draw
 let cx={start:x+19,middle:x+w/2,end:x+w-19}[s.align]
 if(shape==='tab')draw+=shapePath(path(x+10,y+6,w-20,Math.min(35,h/3),'round',6),side,'opacity=".52"')
 return draw+txt(n.label,cx,y+Math.min(25,h*.21),s,w-40,h*.35,s.align)
 }
 let caption=(n.caption&&shape==='beads')||pic, display=s.showLabel&&!caption
 let more=[s.formula&&S.global.formula&&n.inline&&n.formula,s.dims&&S.global.dimensions&&n.dims].filter(Boolean)
 if(display){
 let r=shape==='oval'?.70:['hex','bevel','flag','pill','tube'].includes(shape)?.76:.89
 let titleY=y+h/2-(more.length*5)+(shape==='tube'?3:0)
 draw+=txt(n.label,x+w/2,titleY,s,w*r,h*.76-more.length*4)
 more.forEach((q,i)=>draw+=txt(q,x+w/2,titleY+15+i*12,{...s,size:15,bold:false},w*.92,16))
 }else if(s.showLabel&&caption)draw+=txt(n.label,x+w/2,y+h+13,{...s,size:16,italic:true},Math.max(52,w),18)
 return draw
}
function edge(n,s){
 let d=n.pts.map(t=>t.join(',')).join(' '),id='arr'+(++uid),c=s.stroke
 const end={open:`<path d="M1 1L9 5L1 9" fill="none" stroke="${c}" stroke-width="1.4"/>`,arrow:`<path d="M0 0L10 5L0 10Z" fill="${c}"/>`,dot:`<circle cx="5" cy="5" r="4" fill="${c}"/>`}
 let marker=`<defs><marker id="${id}" markerWidth="9" markerHeight="9" viewBox="0 0 10 10" refX="9.6" refY="5" orient="auto" markerUnits="userSpaceOnUse">${end[s.arrow]||''}</marker></defs>`
 return marker+`<polyline points="${d}" stroke="${c}" stroke-width="${s.sw}" stroke-dasharray="${dash(s.line)}" fill="none" marker-end="url(#${id})" stroke-linejoin="round" stroke-linecap="round"/>`+(n.note?txt(n.note,n.pts[0][0]+42,n.pts[0][1]-11,s,90,20):'')
}
function begin(w,h,content,extra=''){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${extra}>${content}</svg>`
}
function attr(n){return `data-role="${esc(n.role)}" id="${{node:'n',zone:'c',edge:'e'}[n.kind]}:${esc(n.id)}" `+(n.kind==='edge'?`data-kind="${n.role}" data-pts="${n.pts.map(t=>t.join(',')).join(';')}"`:`data-bbox="${[n.x,n.y,n.w,n.h].join(',')}"`)}
function wrapper(n,draw,live){
 let tag=attr(n),sel='',hit=''
 if(live){
 tag+=` data-hit="${esc(n.id)}"`
 let line=n.kind==='edge',d=line?('M'+n.pts.map(t=>t.join(' ')).join('L')):path(n.x-5,n.y-5,n.w+10,n.h+10,'round',8)
 hit=`<title>${esc(n.label)} · ${esc(n.id)}</title><path d="${d}" fill="${line?'none':'transparent'}" stroke="transparent" stroke-width="${line?12:1}"/>`
 sel=`<path pointer-events="none" d="${d}" fill="none" stroke="#167CCD" vector-effect="non-scaling-stroke" class="hoverline" stroke-width="${line?5:1.35}" opacity="${chosen.includes(n.id)&&!compare?(line?.32:1):0}" ${line?'':'stroke-dasharray="4 2"'}/>`
 }
 return `<g ${tag}>${hit}${draw}${sel}</g>`
}
function draw(g=G,live=false,thumb=false){
 let prevUid=uid;if(!live&&!thumb)uid=1000000000
 let fr=!!(g.formula&&S.global.formula),h=g.h+(fr?44:0),p=S.global
 let content=`<rect width="${g.w}" height="${h}" fill="${p.canvas}"/>`
 for(let k of ['zone','edge','node']){
 for(let n of g.items.filter(n=>n.kind===k)){
 let s=style(n,thumb||g!==G),pic=thumb||g!==G?null:doc().assets?.[n.id]
 let a=k==='edge'?edge(n,s):body(n,s,pic,false)
 content+=thumb?a:wrapper(n,a,live)
 }
 if(k==='zone')for(let n of g.items.filter(q=>q.kind==='node'))content+=mat(n,style(n,thumb||g!==G))
 if(k==='edge')for(let [x,y] of g.dots)content+=`<circle cx="${x}" cy="${y}" r="3.3" fill="${style({role:'main_flow'}).stroke}"/>`
 }
 let note={text:p.ink,font:p.font,italic:true,size:18}
 for(let [x,y,t] of g.notes)if(p.formula||!t.includes('='))content+=`<g id="t:${x}-${y}" pointer-events="none">${txt(t,x,y,note)}</g>`
 if(fr)content+='<g id="t:formula">'+txt(g.formula,g.w/2,g.h+13,{...note,size:p.size+3},g.w-65,34)+'</g>'
 let opts=thumb||live?'':`width="${p.width}mm" height="${(p.width*h/g.w).toFixed(3)}mm"`
 if(!live&&!thumb)uid=prevUid;return begin(g.w,h,content,opts)
}
function sample(n,s,big=false,mini=false,exact=false){
 let w=big?254:132,h=big?96:64,k=n.kind
 if(k==='edge')return begin(w,h,edge({pts:[[12,h*.74],[w*.47,h*.74],[w*.47,h*.3],[w-12,h*.3]]},s))
 let q=big?75:46,r=big?213:101
 if(exact){
 let scale=Math.min((w-30)/n.w,(h-24)/n.h,1.5)
 q=n.h*scale;r=n.w*scale
 }
 if(!exact&&k==='node'&&['oval','matrix','grid','tube','sheet'].includes(s.shape))r=q*1.22
 let label=mini?'':(s.shape==='beads'&&!exact?'':n.label)
 let m={...n,label,x:(w-r)/2,y:(h-q)/2,w:r,h:q,caption:null,inline:false}
 let a=body(m,{...s,size:big?s.size:Math.min(17,s.size),showLabel:!mini&&(exact?s.showLabel:true)},exact?doc().assets?.[n.id]:null)
 if(k==='zone'&&(!exact||!s.showLabel))for(let i=0;i<2;i++)a+=shapePathSmall(m.x+r*(.12+i*.44),m.y+q*.55,r*.32,q*.28,s.stroke)
 return begin(w,h,a)
}
function shapePathSmall(x,y,w,h,c){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="white" stroke="${c}"/>`}
