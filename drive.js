(()=>{
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const CID=window.MC_CLIENT_ID||''
let auth=get('mc-auth',null),meta=get('mc-meta',{sig:{},t:{},del:{},fid:{}}),busy=false,again=false,msg='Drive is not connected.',timer
const live=()=>auth&&auth.exp>Date.now()
const show=m=>{msg=m;const s=$('#dstat');if(s)s.textContent=m;pill.textContent=live()?'☁ '+m:'☁ Connect Drive';pill.hidden=!auth}
const pill=Object.assign(document.createElement('button'),{id:'pill',hidden:true});document.body.append(pill)
const api=async(u,o={})=>{const r=await fetch('https://www.googleapis.com/'+u,{...o,headers:{Authorization:'Bearer '+auth.token,...o.headers}});if(r.status===401){auth.exp=0;set('mc-auth',auth)}if(!r.ok)throw Error('Drive error '+r.status);return r}
const list=async q=>(await(await api('drive/v3/files?orderBy=createdTime&fields=files(id)&q='+encodeURIComponent(q+' and trashed=false'))).json()).files
const create=(info,blob)=>{const f=new FormData();f.append('m',new Blob([JSON.stringify(info)],{type:'application/json'}));f.append('f',blob);return api('upload/drive/v3/files?uploadType=multipart',{method:'POST',body:f}).then(r=>r.json())}
const sig=e=>JSON.stringify([e.name,e.type,e.colour,e.season,e.notes,!!e.fav,e.wear,e.cond,!!e.wash,picture(e).length,picture(e).slice(-40)])
const strip=({raw,clean,use,src,...e})=>e
const valid=e=>e&&/^[\w-]+$/.test(e.id)&&styles[e.type]&&colours[e.colour]
const toData=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)})
function track(){
 const now=Date.now(),ids=new Set(mine.map(e=>e.id))
 mine.forEach(e=>{if(meta.sig[e.id]!==sig(e)){meta.sig[e.id]=sig(e);meta.t[e.id]=now;delete meta.del[e.id]}})
 Object.keys(meta.sig).forEach(id=>{if(!ids.has(id)){delete meta.sig[id];meta.del[id]=now}})
 set('mc-meta',meta)
}
async function sync(){
 if(!live()||!db||!app.children.length)return show(msg)
 if(busy){again=true;return}
 if(modal.open&&modal.querySelector('#entries'))return
 busy=true
 try{
  let folder=(await list("name='My Closet' and mimeType='application/vnd.google-apps.folder'"))[0]?.id
  if(!folder)folder=(await(await api('drive/v3/files',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:'My Closet',mimeType:'application/vnd.google-apps.folder'})})).json()).id
  const file=(await list("name='wardrobe.json' and '"+folder+"' in parents"))[0]?.id
  const remote=file?await(await api('drive/v3/files/'+file+'?alt=media')).json():{items:[],del:{}}
  track()
  for(const [id,t] of Object.entries(remote.del))if(t>(meta.del[id]||0))meta.del[id]=t
  const R=new Map(remote.items.filter(valid).map(e=>[e.id,e])),L=new Map(mine.map(e=>[e.id,e])),out=[],items=[];let changed=false
  const cache={}
  const sub=async name=>cache[name]??=(await list("name='"+name+"' and '"+folder+"' in parents and mimeType='application/vnd.google-apps.folder'"))[0]?.id||(await(await api('drive/v3/files',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,mimeType:'application/vnd.google-apps.folder',parents:[folder]})})).json()).id
  const patch=(fid,q,body={})=>api('drive/v3/files/'+fid+q,{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
  const adm=await sub('Admin'),doc=(await list("name='Admin PIN' and '"+adm+"' in parents"))[0]?.id
  if(doc){const pin=(await(await api('drive/v3/files/'+doc+'/export?mimeType=text/plain')).text()).match(/PIN:\s*(\d{4,6})(?!\d)/)?.[1]
   if(pin){localStorage.setItem('mc-pin',await window.mcHash(pin));localStorage.removeItem('mc-pin-new')}}
  else{const pin=localStorage.getItem('mc-pin-new')
   if(pin){await create({name:'Admin PIN',parents:[adm],mimeType:'application/vnd.google-apps.document'},new Blob(['PIN: '+pin+'\n\nTo change the PIN, edit the number above (4 to 6 digits).'],{type:'text/plain'}));localStorage.removeItem('mc-pin-new')}}
  const log=get('mc-log',{})
  for(const [k,v] of Object.entries(remote.log||{}))if(v.t>(log[k]?.t||0))log[k]=v
  set('mc-log',log)
  let ui=get('mc-ui',{})
  if((remote.ui?.t||0)>(ui.t||0)){ui=remote.ui;set('mc-ui',ui);window.applyUI?.()}
  for(const id of new Set([...R.keys(),...L.keys()])){
   const r=R.get(id),l=L.get(id),rt=r?.t||0,lt=meta.t[id]||0
   if((meta.del[id]||0)>=Math.max(rt,lt)){if(l)changed=true;if(r?.fid)await patch(r.fid,'',{trashed:true}).catch(()=>{});delete meta.sig[id];continue}
   let e=l,fid=r?.fid
   if(r&&(!l||rt>lt)){
    const src=l&&meta.fid[id]===r.fid?picture(l):await toData(await(await api('drive/v3/files/'+r.fid+'?alt=media')).blob())
    const {t,fid:f,p,...d}=r;e={...d,style:styles[d.type],src,raw:src,clean:'',use:false};meta.t[id]=rt;meta.fid[id]=f;changed=true
   }else{
    const src=picture(l);const key=src.length+src.slice(-40)
    const home=await sub(group(l)||'Other');if(!fid||(r.key!==key)){const blob=await(await fetch(src)).blob();if(fid)await patch(fid,'',{trashed:true}).catch(()=>{});fid=(await create({name:nameOf(l).replace(/[\\/]/g,' ')+'-'+id.slice(0,4)+'.'+(blob.type.split('/')[1]||'webp'),parents:[home]},blob)).id}
    meta.fid[id]=fid
   }
   const home=await sub(group(e)||'Other'),was=r&&fid===r.fid?r.p||folder:home
   if(was!==home)await patch(fid,'?addParents='+home+'&removeParents='+was)
   const src=picture(e);meta.sig[id]=sig(e);out.push(e);items.push({...strip(e),t:meta.t[id],fid,p:home,key:src.length+src.slice(-40)})
  }
  if(changed){mine=out;if(out.length)sample=false;render()}
  set('mc-meta',meta)
  if(changed)await oldSave()
  const body=JSON.stringify({items,del:meta.del,ui,log})
  if(!file)await create({name:'wardrobe.json',parents:[folder]},new Blob([body],{type:'application/json'}))
  else if(body!==JSON.stringify({items:remote.items,del:remote.del,ui:remote.ui,log:remote.log}))await api('upload/drive/v3/files/'+file+'?uploadType=media',{method:'PATCH',body})
  show('Synced '+new Date().toLocaleTimeString())
 }catch(e){show('Sync stopped: '+e.message)}
 finally{busy=false;if(again){again=false;later()}}
}
const later=()=>{clearTimeout(timer);timer=setTimeout(sync,1000)}
const oldSave=window.save
window.save=async()=>{await oldSave();track();later()}
async function connect(){
 const cid=CID||($('#cid')?.value.trim())||get('mc-cid','')
 if(!/^https?:/.test(location.protocol))return show('Host the app on a website first (see the setup guide).')
 if(!cid){show('Enter your Client ID.');return}
 set('mc-cid',cid)
 google.accounts.oauth2.initTokenClient({client_id:cid,scope:'https://www.googleapis.com/auth/drive.file',callback:r=>{if(!r.access_token)return show('Permission was not granted.');auth={token:r.access_token,exp:Date.now()+(r.expires_in-60)*1000};set('mc-auth',auth);show('Syncing…');sync()}}).requestAccessToken({prompt:auth?'':'consent'})
}
if(/^https?:/.test(location.protocol)){const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';document.head.append(s)}
const tap=()=>window.google?.accounts?connect():show('Google is still loading. Check your internet and tap again.')
pill.onclick=()=>live()?sync():tap()
const steps=["Create a GitHub account and a new public repository named my-closet.", "Extract the ZIP and upload all files inside it (index.html must be at the top level), then commit.", "Repository Settings → Pages → Deploy from a branch → main, / (root) → Save. Your link is https://USERNAME.github.io/my-closet/", "At console.cloud.google.com create a project and enable the Google Drive API.", "Open Google Auth Platform (OAuth consent screen), choose External and add your email as a test user.", "Create an OAuth client ID of type Web application. Authorised JavaScript origin: https://USERNAME.github.io (nothing after it).", "Paste the Client ID into config.js on GitHub and commit. Never upload a client secret or API key.", "Open your link, unlock the Admin panel and tap Connect Google Drive. Use the same Google account on every device.", "Google sign-in lasts about an hour. Tap the cloud button to reconnect.", "Forgot the Admin PIN? Open Google Drive → My Closet → Admin → Admin PIN. Edit the number there to change it; open devices update in about 15 seconds."]
new MutationObserver(()=>{const d=$('#drive');if(!d||d.firstChild)return
 d.innerHTML='<details><summary><b>Read setup guide</b></summary><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol></details>'+(CID?'':'<input id="cid" placeholder="Google Client ID" aria-label="Google Client ID" value="'+esc(get('mc-cid',''))+'">')+'<button class="dark" id="gd">Connect Google Drive</button><p id="dstat" role="status">'+esc(msg)+'</p>'
 $('#gd').onclick=tap}).observe(modal,{childList:true,subtree:true})
const wake=()=>{if(!document.hidden)sync()}
setInterval(wake,15000);addEventListener('focus',wake);addEventListener('online',wake)
new MutationObserver((_,o)=>{o.disconnect();setTimeout(sync,800)}).observe(app,{childList:true});setTimeout(sync,1500)
show(msg)
})()
