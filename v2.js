(()=>{
const S=['All season','Winter','Summer','Monsoon']
const seasonOf=e=>e.season||(['Sweater','Hoodie','Jacket','Blazer','Boots'].includes(e.type)?'Winter':['Shorts','Linen shirt','Tank top','Sandals'].includes(e.type)?'Summer':'All season')
const now=()=>{const m=new Date().getMonth();return m>=10||m<2?'Winter':m<6?'Summer':m<9?'Monsoon':'All season'}
let pick=now()
function home(){
 if(page!==pages[0]||!app.querySelector('.piece'))return
 let bar=$('#season')
 if(!bar){bar=document.createElement('div');bar.id='season';app.prepend(bar)
  bar.onclick=e=>{if(e.target.dataset.s){pick=e.target.dataset.s;bar.remove();home()}}}
 let n=0
 app.querySelectorAll('.piece').forEach(p=>{const e=find(p.querySelector('[data-id]').dataset.id),s=e&&seasonOf(e),show=(pick==='All season'||s===pick||s==='All season')&&(!e||!window.extraFilter||window.extraFilter(e));p.hidden=!show;n+=show})
 app.querySelectorAll('section').forEach(x=>x.hidden=!x.querySelector('.piece:not([hidden])'))
 const h='<b>'+(pick==='All season'?'All clothes':pick+' clothes')+': '+n+'</b><div>'+S.map(s=>'<button data-s="'+s+'" aria-pressed="'+(s===pick)+'">'+s+'</button>').join('')+'</div>'
 if(bar.dataset.h!==h){bar.innerHTML=h;bar.dataset.h=h}
}
new MutationObserver(home).observe(app,{childList:true,subtree:true});home()
new MutationObserver(()=>modal.querySelectorAll('.entry:not([data-x])').forEach(row=>{
 row.dataset.x=1;const e=draft[row.dataset.i];e.season=seasonOf(e)
 const d=document.createElement('div');d.innerHTML=field('Season',select('se'+row.dataset.i,S,e.season))+field('Notes (brand, size, when to wear)',input('no'+row.dataset.i,e.notes||'','maxlength="160"'))
 const [se,no]=d.querySelectorAll('select,input')
 d.insertAdjacentHTML('beforeend',field('Section',select('wr'+row.dataset.i,['Outside','Home'],e.wear||'Outside'))+field('New or old',select('cn'+row.dataset.i,['New','Old'],e.cond||'New')));e.wear||='Outside';e.cond||='New'
 d.querySelector('#wr'+row.dataset.i).onchange=v=>e.wear=v.target.value;d.querySelector('#cn'+row.dataset.i).onchange=v=>e.cond=v.target.value;se.onchange=()=>e.season=se.value;no.oninput=()=>e.notes=no.value;row.append(d)
})).observe(modal,{childList:true,subtree:true})
const oldDetail=window.detail
window.detail=e=>{oldDetail(e);const a=modal.querySelector('.actions');a?.insertAdjacentHTML('beforebegin','<div class="meta"><span>Season</span>'+seasonOf(e)+'</div>'+(e.notes?'<div class="meta"><span>Notes</span>'+esc(e.notes)+'</div>':''))}
const nav=document.createElement('div');nav.id='dock';nav.innerHTML='<button data-d="up">＋ Upload photo</button><button data-d="bk">⚙ Admin panel</button>'
document.body.append(nav);nav.append($('#ai-fab'));$('#m-fab').remove()

const snap=()=>JSON.stringify({items:mine.map(x=>({id:x.id,name:x.name,type:x.type,colour:x.colour,season:x.season,notes:x.notes,fav:!!x.fav,src:picture(x)}))})
let dir=null,token='',folder='',timer
const status=m=>{const el=$('#sync');if(el)el.textContent=m;else toast(m)}
async function toDir(){
 const root=await dir.getDirectoryHandle('My Closet',{create:true}),ph=await root.getDirectoryHandle('photos',{create:true})
 const put=async(d,n,data)=>{const w=await(await d.getFileHandle(n,{create:true})).createWritable();await w.write(data);await w.close()}
 for(const x of mine)await put(ph,x.id+'.webp',await(await fetch(picture(x))).blob())
 await put(root,'closet.json',snap())
}
const sync=async()=>{if(!mine.length)return
 try{if(dir)await toDir();if(dir)status('Backup complete ✓')}catch(e){status('Backup failed: '+e.message+'. Please reconnect.')}}
const oldSave=window.save
window.save=async()=>{await oldSave();clearTimeout(timer);timer=setTimeout(sync,1500)}
nav.addEventListener('click',e=>{
 const d=e.target.dataset.d
 if(d==='up')choose()
 if(d==='bk'){
  pop('<h2>Backup & Drive</h2><p class="smallgap">Data is saved in this browser ('+mine.length+' items).</p><div class="stack"><button class="dark" id="dirb">Choose device folder</button><div id="drive"></div><p id="sync" role="status"></p>'+button('m-save','Download backup file')+button('m-load','Restore backup')+button('m-copy','Copy sample clothes')+button('m-clear','Empty wardrobe')+'</div>')
  $('#dirb').onclick=async()=>{if(!window.showDirectoryPicker)return status('Works only in desktop Chrome or Edge. Download a backup file instead.')
   try{dir=await showDirectoryPicker({mode:'readwrite'});await sync()}catch{status('No folder selected.')}}
 }
})
$('footer .manage')?.remove()
})()
