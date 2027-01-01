// Local, example-based image classifier. The descriptor captures the silhouette
// and luminance edges without sending clothing photos to a service.
const colours={White:'#f5f5f5',Cream:'#ede2c9',Beige:'#c6af8e',Brown:'#755039',Black:'#252428',Grey:'#969594',Navy:'#1b293e',Blue:'#33639c','Light blue':'#93b5d7',Green:'#28603d',Olive:'#686942',Sage:'#a0ad8b',Yellow:'#f0d070',Orange:'#d27136',Red:'#bd3935',Maroon:'#772232',Pink:'#e2a2b4',Purple:'#744996',Teal:'#26797a',Lavender:'#e2d5e9',Mint:'#afcfc4',Gold:'#d6ad4b',Silver:'#bbbfc4',Turquoise:'#00abd5',Terracotta:'#ad6651'}
function rgb(name){return colours[name].slice(1).match(/../g).map(n=>parseInt(n,16))}
const dist=(a,b)=>a.reduce((s,x,i)=>s+(x-b[i])**2,0)
const bestColor=a=>Object.keys(colours).sort((b,c)=>dist(a,rgb(b))-dist(a,rgb(c)))[0]
async function canvasOf(src,max=920){
 const img=new Image();img.src=src;await img.decode()
 const r=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas')
 c.width=Math.max(1,Math.round(img.width*r));c.height=Math.max(1,Math.round(img.height*r))
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);return c
}
function analyse(c,save=false){
 const w=c.width,h=c.height,n=w*h,x=c.getContext('2d'),im=x.getImageData(0,0,w,h),d=im.data
 const refs=[]
 for(let i=0;i<16;i++){const b=Math.floor(w*i/16),p=w*Math.floor(h*i/16);for(let j of [b,n-w+b,p,p+w-1]) refs.push([...d.slice(j*4,j*4+3)])}
 const bg=[0,1,2].map(k=>refs.map(a=>a[k]).sort((a,b)=>a-b)[32])
 const threshold=Math.min(65,Math.max(25,Math.sqrt(refs.map(a=>dist(a,bg)).sort((a,b)=>a-b)[45])*1.65+19))**2
 const mask=new Uint8Array(n),q=new Int32Array(n);let end=0
 function push(p){if(p<0||p>=n||mask[p])return
 const j=p*4
 if((d[j]-bg[0])**2+(d[j+1]-bg[1])**2+(d[j+2]-bg[2])**2<=threshold){mask[p]=1;q[end++]=p}}
 for(let i=0;i<w;i++){push(i);push(n-w+i)}
 for(let i=0;i<n;i+=w){push(i);push(i+w-1)}
 for(let i=0;i<end;i++){let p=q[i];if(p%w)push(p-1);if(p%w<w-1)push(p+1);push(p-w);push(p+w)}
 const valid=end/n>.085&&end/n<.955
 let l=w,t=h,r=0,b=0,sum=[0,0,0],m=0
 for(let i=0;i<n;i++){
  let X=i%w,Y=Math.floor(i/w),j=i*4
  if(valid&&mask[i]){d[j]=d[j+1]=d[j+2]=255;continue}
  if(!valid&&(X<w*.2||X>w*.8||Y<h*.18||Y>h*.82))continue
  l=Math.min(l,X);t=Math.min(t,Y);r=Math.max(r,X);b=Math.max(b,Y)
  for(let k=0;k<3;k++)sum[k]+=d[j+k];m++
 }
 const W=r-l+1,H=b-t+1,size=Math.max(W,H,1),feat=Array(12*12).fill(0)
 for(let y=t;y<=b;y++)for(let z=l;z<=r;z++){
  if(valid&&mask[y*w+z])continue
  let pos=Math.floor(12*(y-t+(size-H)/2)/size)*12+Math.floor(12*(z-l+(size-W)/2)/size)
  feat[pos]+=144/(size**2)
 }
 feat.push(W/size*3,H/size*3)
 let clean=''
 if(valid&&save){
  x.putImageData(im,0,0)
  let out=document.createElement('canvas');out.width=W;out.height=H;out.getContext('2d').drawImage(c,l,t,W,H,0,0,W,H)
  clean=out.toDataURL('image/jpeg',.93)
 }
 return {feat,colour:bestColor(sum.map(k=>k/Math.max(1,m))),clean}
}
let training
async function classify(file,items){
 if(!training)training=Promise.all(examples.map(async e=>({...e,feat:analyse(await canvasOf(e.src,160)).feat}))).catch(()=>{training=null;return []})
 const url=URL.createObjectURL(file)
 try{
 const c=await canvasOf(url),raw=c.toDataURL('image/jpeg',.92),{feat,colour,clean}=analyse(c,true)
 const train=[...await training,...items.filter(e=>e.feat)]
 const close=train.map(e=>({e,d:dist(feat,e.feat)})).sort((a,b)=>a.d-b.d).slice(0,3)
 const votes={};for(const {e,d} of close)votes[e.type]=(votes[e.type]||0)+1/(d+.1)
 const type=Object.keys(votes).sort((a,b)=>votes[b]-votes[a])[0]||'Shirt'
 return {id:crypto.randomUUID(),type,colour,raw,feat,clean,use:!!clean,name:'',style:styles[type],fav:false}
 }finally{URL.revokeObjectURL(url)}
}
