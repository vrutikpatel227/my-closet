(()=>{
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return{}}}
const hex=v=>/^#[0-9a-f]{6}$/i.test(v)
const style=document.head.appendChild(document.createElement('style'))
const hi=Object.assign(document.createElement('h2'),{id:'hi'});$('#app').before(hi);hi.className='frame'
window.applyUI=()=>{const u=read('mc-ui'),name=u.name||'My Closet'
 $('#brand').lastChild.textContent=name;document.title=name;hi.textContent=u.hello||'';hi.hidden=!u.hello
 style.textContent=(hex(u.main)?'header,#dock,header nav{background:'+u.main+'!important}':'')+(hex(u.accent)?'header .dark,#dock #ai-fab{background:'+u.accent+'!important}':'')}
applyUI()
const box=(t,html)=>'<details><summary><b>'+t+'</b></summary><div class="stack">'+html+'</div></details>'
new MutationObserver(()=>{const d=$('#drive');if(!d||$('#adm'))return
 const u=read('mc-ui'),worn=read('mc-worn'),ai=$('#ai'),a=document.createElement('div');a.id='adm'
 modal.querySelector('h2').textContent='Admin panel'
 a.innerHTML=box('Customise main page',field('App name',input('u-name',u.name||'My Closet','maxlength="30"'))+field('Welcome message',input('u-hello',u.hello||'','maxlength="60"'))+field('Header colour','<input type="color" id="u-main" value="'+(hex(u.main)?u.main:'#0f3b2e')+'">')+field('Button colour','<input type="color" id="u-accent" value="'+(hex(u.accent)?u.accent:'#d9ee8a')+'">')+'<button class="dark" id="u-save">Save</button>')
 +box('My clothes ('+mine.length+')',mine.map(e=>'<div class="row">'+image(e)+'<span>'+esc(nameOf(e))+'<small>'+esc(group(e))+' · '+(worn[e.id]?'Last worn '+new Date(worn[e.id]).toLocaleDateString():'Not worn yet')+'</small></span>'+button('edit','Edit','light','data-id="'+e.id+'"')+button('remove','Delete','light','data-id="'+e.id+'"')+'</div>').join('')||'<p>Add clothes with Upload photo.</p>')
 +box('AI API key (optional)','<p>Anthropic key. Kept in this tab only, never sent to Drive or GitHub.</p><input type="password" id="u-key" aria-label="API key" placeholder="API key" value="'+esc(ai.querySelector('#ai-key').value)+'"><button class="light" id="u-ks">Save key</button>')
 modal.querySelector('h2').after(a)
 a.addEventListener('click',e=>{if(e.target.closest('[data-act=edit],[data-act=remove]'))sample=false},true)
 $('#u-save').onclick=()=>{try{localStorage.setItem('mc-ui',JSON.stringify({name:$('#u-name').value.trim(),hello:$('#u-hello').value.trim(),main:$('#u-main').value,accent:$('#u-accent').value,t:Date.now()}))}catch{}applyUI();save();toast('Saved')}
 $('#u-ks').onclick=()=>{ai.querySelector('#ai-key').value=$('#u-key').value;ai.querySelector('[data-x=key]').click();toast('Key saved')}
}).observe(modal,{childList:true,subtree:true})
style.insertAdjacentHTML('afterend','<style>#hi{margin-top:16px}#adm summary{padding:10px 0;cursor:pointer}#adm .row{display:flex;gap:8px;align-items:center}#adm .row img{width:48px;height:48px;object-fit:contain;background:#fff}#adm .row span{flex:1;min-width:0}#adm small{display:block}</style>')
})()

;(()=>{
let open=false
const hash=async p=>crypto.subtle?[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('mc:'+p)))].map(b=>b.toString(16)).join('-'):btoa('mc:'+p)
window.mcHash=hash
const get=()=>{try{return localStorage.getItem('mc-pin')}catch{return null}}
const box=document.createElement('dialog');box.id='pin'
box.innerHTML='<h2></h2><p></p><input id="pin-in" type="password" inputmode="numeric" maxlength="6" aria-label="PIN"><div class="actions"><button class="light" id="pin-no">Cancel</button><button class="dark" id="pin-ok">Continue</button></div>'
document.body.append(box)
const $p=s=>box.querySelector(s)
document.addEventListener('click',e=>{const b=e.target.closest('[data-d=bk]');if(!b||open)return
 e.stopPropagation();$p('h2').textContent=get()?'Enter admin PIN':'Create admin PIN';$p('p').textContent=get()?'':'Choose 4 to 6 digits. It locks the Admin panel on this device.';$p('input').value='';box.showModal()},true)
const ok=async()=>{const v=$p('input').value
 if(!/^\d{4,6}$/.test(v))return $p('p').textContent='Use 4 to 6 digits.'
 const h=await hash(v)
 if(get()&&get()!==h)return $p('p').textContent='Wrong PIN. Try again.'
 try{localStorage.setItem('mc-pin',h);localStorage.setItem('mc-pin-new',v);window.save()}catch{}
 box.close();open=true;document.querySelector('[data-d=bk]').click();open=false}
$p('#pin-ok').onclick=ok;$p('#pin-no').onclick=()=>box.close();$p('input').onkeydown=e=>{if(e.key==='Enter')ok()}
})()
