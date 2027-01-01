(()=>{
const square=async src=>{if(!src)return src;const im=new Image();im.src=src;await im.decode()
 const c=document.createElement('canvas'),S=800,k=Math.min(720/im.width,720/im.height);c.width=c.height=S
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,S,S);x.drawImage(im,(S-im.width*k)/2,(S-im.height*k)/2,im.width*k,im.height*k)
 return c.toDataURL('image/webp',.86)}
const prev=window.classify
window.classify=async(file,mine)=>{const e=await prev(file,mine);try{e.raw=await square(e.raw);if(e.clean)e.clean=await square(e.clean)}catch{}return e}
})()
