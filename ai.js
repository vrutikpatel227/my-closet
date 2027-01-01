(()=>{
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}}
let worn={};try{worn=JSON.parse(LS('mc-worn'))||{}}catch{}
let key='';try{key=sessionStorage.getItem('mc-key')||''}catch{}
const model=()=>LS('mc-model')||'claude-haiku-5-5'
async function claude(content,system){
 const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:model(),max_tokens:1200,system,messages:[{role:'user',content}]})})
 if(!r.ok)throw Error('API error '+r.status)
 const t=(await r.json()).content.map(c=>c.text||'').join('')
 return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1))
}
const occasions=[[/college|class|campus|clg|कॉलेज/i,'College casual day'],[/office|interview|meeting|ऑफिस/i,'Office meeting'],[/shaadi|wedding|शादी/i,'Wedding reception'],[/date/i,'Dinner date'],[/friend|dost|yaar|party|फ्रेंड|दोस्त/i,'Dinner with friends'],[/gym|workout/i,'Gym workout'],[/goa|beach/i,'Goa beach day']]
function localPlans(text){
 return text.split(/[,.;।]|\b(?:phir|fir|then|and then|aur)\b|फिर/i).map(s=>s.trim()).filter(Boolean).flatMap(part=>{
  const hit=occasions.find(o=>o[0].test(part));if(!hit)return[]
  const when=/parso/i.test(part)?'Day after tomorrow':/\bkal\b|tomorrow|कल/i.test(part)?'Tomorrow':/aaj|today|आज/i.test(part)?'Today':''
  return[{title:(when+' '+hit[1]).trim(),query:hit[1]}]
 })
}
function offline(text){
 const used={}
 return localPlans(text).map(p=>{
  const score=l=>l.fit.reduce((n,e)=>n+(used[e.id]||0)*3+(window.recent?.(e.id)?2:0),0)
  const best=rank(p.query).filter(l=>!window.usable||l.fit.every(window.usable)).sort((a,b)=>score(a)-score(b))[0]
  if(!best)return{...p,fit:[],why:'Not enough clothes for this plan. Add more pieces.'}
  best.fit.forEach(e=>used[e.id]=1)
  return{...p,fit:best.fit,why:'Matched by colour and occasion, with fewer repeats.'}
 })
}
async function smart(text){
 const list=items().map(e=>({id:e.id,name:nameOf(e),type:e.type,colour:e.colour,style:e.style,lastWorn:worn[e.id]?new Date(worn[e.id]).toDateString():null}))
 const out=await claude('Today: '+new Date().toDateString()+'\nWardrobe: '+JSON.stringify(list)+'\nRequest: '+text,'You are a personal stylist. Use only wardrobe ids. One plan per occasion mentioned, avoid repeats. Reply in the user\'s language as JSON only: {"plans":[{"title":"","ids":[],"why":""}]}')
 return out.plans.map(p=>({title:p.title,why:p.why,fit:p.ids.map(find).filter(Boolean)}))
}
const box=document.createElement('dialog');box.id='ai'
box.innerHTML='<div class="ai-head"><h2>Where are you going?</h2><button data-x="close" aria-label="Close">✕</button></div><p>Example: “College today, dinner with friends tomorrow”</p><div class="ai-row"><input id="ai-q" aria-label="Your plan" placeholder="Type or say your plan"><button data-x="mic" class="light">🎤 Speak</button><button data-x="go" class="dark">Get outfit</button></div><div id="ai-out" aria-live="polite"></div><details><summary>AI mode (optional)</summary><p>Works without a key. The key stays in this tab only. In AI mode your clothing list and new photos are sent to Anthropic.</p><input id="ai-key" type="password" placeholder="Anthropic API key" aria-label="API key"><input id="ai-model" aria-label="Model"><button data-x="key" class="light">Save</button></details>'
const fab=document.createElement('button');fab.id='ai-fab';fab.textContent='✦ Ask stylist'
document.body.append(box,fab)
const q=box.querySelector('#ai-q'),out=box.querySelector('#ai-out')
box.querySelector('#ai-model').value=model();box.querySelector('#ai-key').value=key
let plans=[],busy=false
async function run(){
 const text=q.value.trim();if(!text||busy)return
 busy=true;out.textContent='Thinking…';let note=''
 try{if(key){try{plans=await smart(text)}catch(e){note=e.message+'. Showing an offline suggestion.';plans=offline(text)}}else plans=offline(text)}finally{busy=false}
 out.innerHTML=(note?'<p>'+esc(note)+'</p>':'')+(plans.length?plans.map((p,i)=>'<section><h3>'+esc(p.title)+'</h3><div class="ai-fit">'+p.fit.map(e=>'<figure>'+image(e)+'<figcaption>'+esc(nameOf(e))+'</figcaption></figure>').join('')+'</div><p>'+esc(p.why)+'</p>'+(p.fit.length?'<button class="light" data-x="wear" data-i="'+i+'">I’ll wear this</button>':'')+'</section>').join(''):'<p>I did not recognise the occasion. Try college, office, friends, date, wedding, gym or Goa.</p>')
}
fab.onclick=()=>{box.showModal();q.focus()}
q.onkeydown=e=>{if(e.key==='Enter')run()}
box.onclick=e=>{
 const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x
 if(x==='close')box.close()
 if(x==='go')run()
 if(x==='wear'){plans[b.dataset.i].fit.forEach(i=>worn[i.id]=Date.now());window.logWear?.(plans[b.dataset.i].fit.map(i=>i.id),new Date(Date.now()+(plans[b.dataset.i].title.startsWith('Tomorrow')?864e5:0)).toLocaleDateString('en-CA'));b.textContent='Saved ✓'}
 if(x==='key'){key=box.querySelector('#ai-key').value.trim();try{sessionStorage.setItem('mc-key',key)}catch{}LS('mc-model',box.querySelector('#ai-model').value.trim());b.textContent='Saved ✓'}
 if(x==='mic'){const R=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!R){out.textContent='Voice is not supported here. Try Chrome or type instead.';return}
  const r=new R();r.lang='en-IN';b.textContent='Listening…'
  r.onresult=ev=>{q.value=ev.results[0][0].transcript;run()}
  r.onerror=()=>{out.textContent='Nothing heard. Check microphone permission.'}
  r.onend=()=>{b.textContent='🎤 Speak'};r.start()}
}
const local=window.classify
window.classify=async(file,mine)=>{
 const item=await local(file,mine);if(!key)return item
 try{const [head,data]=item.raw.split(',')
  const a=await claude([{type:'image',source:{type:'base64',media_type:head.slice(5,head.indexOf(';')),data}},{type:'text',text:'Identify the clothing item. JSON only: {"type":"","colour":"","name":""}. type from: '+Object.values(types).flat().join(', ')+'. colour from: '+Object.keys(colours).join(', ')}])
  if(styles[a.type]&&colours[a.colour])Object.assign(item,{type:a.type,colour:a.colour,name:a.name,style:styles[a.type]})
 }catch{toast('AI tagging failed. Check tags yourself.')}
 return item
}
})()
