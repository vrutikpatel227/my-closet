(()=>{
const okSrc=s=>typeof s==='string'&&/^(data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+\/=]+|i\d+\.webp)$/.test(s)
const clean=e=>e&&/^[\w-]+$/.test(e.id)&&styles[e.type]&&colours[e.colour]&&okSrc(picture(e))?{...e,name:String(e.name||'').slice(0,65),style:styles[e.type],src:picture(e),raw:picture(e),clean:'',use:false}:null
const open=()=>pop('<h2>Manage clothes</h2><p class="smallgap">To change an item, tap it in My wardrobe, then Edit or Remove.</p><div class="stack">'+button('m-copy','Copy sample clothes to my wardrobe','dark')+button('m-save','Download backup')+button('m-load','Restore backup')+button('m-clear','Empty my wardrobe')+'</div>')
const done=async msg=>{sample=false;reset();go(pages[0]);await save();toast(msg)}
window.restoreData=async t=>{const l=JSON.parse(t).items.map(clean).filter(Boolean),ids=new Set(l.map(e=>e.id));mine=[...mine.filter(e=>!ids.has(e.id)),...l];sample=false;reset();render();await save()}
const file=Object.assign(document.createElement('input'),{type:'file',accept:'.json',hidden:true});document.body.append(file)
file.onchange=async()=>{try{
 const data=JSON.parse(await file.files[0].text()),list=data.items.map(clean)
 if(!list.length||list.includes(null))throw 0
 const ids=new Set(list.map(e=>e.id));mine=[...mine.filter(e=>!ids.has(e.id)),...list];await done(list.length+' items restored')
}catch{toast('This is not a valid backup file.')}file.value=''}
const b=Object.assign(document.createElement('button'),{textContent:'Manage clothes',className:'manage'});b.onclick=open;$('footer').append(b)
const top=Object.assign(document.createElement('button'),{textContent:'⚙',id:'m-fab',title:'Manage clothes',ariaLabel:'Manage clothes'});top.onclick=open;document.body.append(top)
document.addEventListener('click',e=>{
 const act=e.target.closest('[data-act]')?.dataset.act
 if(act==='m-copy'){const have=new Set(mine.map(x=>x.id));mine.push(...examples.filter(x=>!have.has('c'+x.id)).map(x=>({...x,id:'c'+x.id,raw:x.src})));done('Copied. You can now edit or remove them.')}
 if(act==='m-save'){if(!mine.length)return toast('Your wardrobe is empty.')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({items:mine.map(x=>({id:x.id,name:x.name,type:x.type,colour:x.colour,season:x.season,notes:x.notes,wear:x.wear,cond:x.cond,wash:x.wash,fav:!!x.fav,src:picture(x)}))})],{type:'application/json'}));a.download='my-closet-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 if(act==='m-load')file.click()
 if(act==='m-clear')pop('<h2>Remove all clothes?</h2><p class="smallgap">Download a backup first. This cannot be undone.</p><div class="actions">'+button('close','Cancel')+button('m-yes','Yes, remove','dark')+'</div>')
 if(act==='m-yes'){mine=[];done('Wardrobe emptied')}
})
})()
