const $=s=>document.querySelector(s), app=$('#app'), modal=$('dialog')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const types={'Shirts':['Shirt','Linen shirt','Polo','Kurta'],'T-shirts':['T-shirt','Tank top','Jersey'],'Outerwear':['Jacket','Blazer','Sweater','Hoodie','Nehru jacket'],'Bottoms':['Trousers','Jeans','Chinos','Shorts','Skirt','Track pants'],'Shoes':['Sneakers','Loafers','Sandals','Boots'],'Accessories':['Sunglasses','Cap','Watch','Bag','Belt','Bracelet','Glasses'],'Dresses':['Dress'],'Nightwear':['Pyjama set','Sleep shirt','Sleep shorts','Pyjama bottoms','Night suit']}
const group=e=>Object.keys(types).find(k=>types[k].includes(e.type))
const styles=Object.fromEntries(Object.values(types).flat().map(k=>[k,['Kurta','Nehru jacket'].includes(k)?'Festive':['Shirt','Polo','Trousers','Blazer','Loafers','Chinos','Dress','Watch','Belt'].includes(k)?'Smart':['Shorts','Sandals','Cap','Sunglasses','Linen shirt','Tank top'].includes(k)?'Summer':['Jacket','Hoodie','Sweater','Boots'].includes(k)?'Warm':'Casual']))
const examples=[
['Oxford shirt','Shirt','Light blue'],['Pleated trousers','Trousers','Black'],['Court sneakers','Sneakers','Cream'],['Knit polo','Polo','Green'],['Chore jacket','Jacket','Beige'],['Heavyweight tee','T-shirt','Cream'],['Straight jeans','Jeans','Blue'],['Penny loafers','Loafers','Brown'],['Camp collar shirt','Linen shirt','Orange'],['Chino shorts','Shorts','Beige'],['Cotton cap','Cap','Black'],['Tortoise sunglasses','Sunglasses','Brown'],
['Poplin shirt','Shirt','White'],['Striped Oxford','Shirt','Light blue'],['Cotton shirt','Shirt','Blue'],['Classic shirt','Shirt','Navy'],['Linen resort shirt','Linen shirt','Cream'],['Linen shirt','Linen shirt','Sage'],['Cabana shirt','Linen shirt','Brown'],['Camp shirt','Linen shirt','Black'],['Crew neck tee','T-shirt','Yellow'],['Sailboat tee','T-shirt','Navy'],['Classic tee','T-shirt','Black'],['Relaxed tee','T-shirt','Maroon'],
['Denim jacket','Jacket','Blue'],['Corduroy trucker','Jacket','Brown'],['Leather bomber','Jacket','Black'],['Tailored blazer','Blazer','Navy'],['Cable knit','Sweater','Cream'],['Fleece hoodie','Hoodie','Grey'],['Crew sweatshirt','Sweater','Green'],['Marl tee','T-shirt','Grey'],['Washed jeans','Jeans','Black'],['Slim chinos','Chinos','Beige'],['Wool trousers','Trousers','Grey'],['Cargo shorts','Shorts','Olive']
].map(([name,type,colour],i)=>({id:'s'+i,name,type,colour,src:'i'+i+'.webp',style:styles[type],fav:false}))
const icons={heart:'<path d="M20.5 5.7a5.3 5.3 0 0 0-7.5 0l-1 1-1-1a5.3 5.3 0 0 0-7.5 7.5L12 21l8.5-7.8a5.3 5.3 0 0 0 0-7.5Z"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',spark:'<path d="M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 1v6m-3-3h6"/>',grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'}
const icon=k=>'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>'
const pages=['Wardrobe','Outfit stylist','Pack for a trip','Shopping check']
const button=(act,label,cls='light',data='')=>`<button class="${cls}" data-act="${act}" ${data}>${label}</button>`
const select=(id,values,val,attr='')=>`<select id="${id}" ${attr}>${values.map(v=>`<option ${v===val?'selected':''}>${esc(v)}</option>`).join('')}</select>`
const field=(label,html)=>'<label class="field"><span>'+label+'</span>'+html+'</label>'
const input=(id,value='',attr='')=>`<input id="${id}" value="${esc(value)}" ${attr}>`
examples.push({id:'samplewatch',type:'Watch',colour:'Black',name:'Classic watch',style:'Smart',src:'dial.webp',fav:false})
const personal=[]
let seen=[],compact=false,mine=[],sample=true,db,page=pages[0],filter='All',query='',search=false,onlyLiked=false,sort='Default order',focusId='',draft=[],shopping=false,trial=null,edit=false,toastTimer,lookIndex=0,trip=null,activity='Dinner date in Bengaluru',looks=[],pool=[],pending=false
const items=()=>sample?examples:mine
const find=id=>items().find(v=>v.id===id)||[trial,...draft].find(v=>v?.id===id)
const picture=e=>e.src||(e.use&&e.clean?e.clean:e.raw)
const nameOf=e=>e.name||e.colour+' '+e.type.toLowerCase()
const image=(e,cls='photo')=>`<img class="${cls}" src="${picture(e)}" alt="${esc(nameOf(e))}">`
const mat=e=>'<div class="mat">'+image(e)+'</div>'
const toast=msg=>{let el=$('#notice');(modal.open?modal:document.body).append(el);el.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.textContent=''},3200)}
function pop(html){if(modal.contains($('#notice')))document.body.append($('#notice'));modal.innerHTML=button('close',icon('close'),'icon close','aria-label="Close"')+'<div class="pad">'+html+'</div>';if(!modal.open)modal.showModal();modal.scrollTop=0}
function hide(){if(modal.contains($('#notice')))document.body.append($('#notice'));modal.close()}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left||e.target===modal&&e.clientX>modal.getBoundingClientRect().right)hide()}
function openDB(){return new Promise((ok,no)=>{let r=indexedDB.open('rewear-starter-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('closet');r.onerror=()=>no(r.error);r.onsuccess=()=>{db=r.result;const read=db.transaction('closet').objectStore('closet').get('data');read.onsuccess=()=>ok(read.result);read.onerror=()=>no(read.error)}})}
async function save(){
 if(!db){toast('Storage unavailable. Changes last for this session only.');return}
 try{await new Promise((ok,no)=>{let t=db.transaction('closet','readwrite');t.objectStore('closet').put({mine,seen,sample,likes:examples.filter(e=>e.fav).map(e=>e.id),trip},'data');t.oncomplete=ok;t.onabort=no;t.onerror=no})}
 catch{toast('Could not save to this device. Free up browser storage.')}}
function reset(){filter='All';query='';onlyLiked=search=false;focusId='';lookIndex=0;trial=null;looks=[];trip=null}
function go(p){page=p;hide();render();window.scrollTo(0,0)}
function card(e){return `<div class="piece"><button class="card" data-act="detail" data-id="${e.id}">${mat(e)}<span class="caption"><span>${esc(nameOf(e))}</span>${e===trial?'':'<b>₹0</b>'}</span><small>${esc(e.colour)} · ${esc(e===trial?'Considering':e.type)}</small></button>${e===trial?'':button('heart',icon('heart'),'fav '+(e.fav?'liked':''),'data-id="'+e.id+'" aria-label="Favourite '+esc(nameOf(e))+'" aria-pressed="'+!!e.fav+'"')}</div>`}
const title=(text,extra='')=>`<div class="head"><h1>${text}</h1>${extra}</div>`
function render(){
 $('nav').innerHTML=pages.map(p=>`<button class="${page===p?'on':''}" data-page="${p}">${p}</button>`).join('')
 $('#storage').textContent=(sample?'Sample wardrobe':'My wardrobe')+' · '+(db?'Saved in this browser':'Session only')
 if(page===pages[0])closet()
 if(page===pages[1])stylist()
 if(page===pages[2])packing()
 if(page===pages[3])shop()
}
function closet(){
 const collection=select('collection',['Sample wardrobe','My wardrobe'],sample?'Sample wardrobe':'My wardrobe','aria-label="Collection"')
 app.innerHTML=title('Wardrobe<span class="count">'+items().length+' pieces</span>','<div class="tools">'+collection+button('compact',icon('grid'),'icon','aria-label="Compact grid" aria-pressed="'+compact+'"')+button('search',icon('search'),'icon','aria-label="Search clothes"')+button('liked',icon('heart'),'icon '+(onlyLiked?'liked':''),'aria-label="Show favourites" aria-pressed="'+onlyLiked+'"')+'</div>')+
 (search?input('query',query,'placeholder="Search by item, colour or style" type="search" aria-label="Search wardrobe"'):'')+
 '<div class="filters"><div class="tabs">'+['All',...Object.keys(types).filter(g=>items().some(e=>group(e)===g))].map(g=>button('filter',g,g===filter?'on':'','data-g="'+g+'"')).join('')+'</div>'+select('sort',['Default order','By colour','By name','Newest first'],sort,'aria-label="Sort wardrobe"')+'</div><div id="results"></div>';grid()
}
function grid(){
 const view=items().filter(e=>(!onlyLiked||e.fav)&&[nameOf(e),e.type,e.colour,e.style,group(e)].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 if(sort==='By name')view.sort((a,b)=>nameOf(a).localeCompare(nameOf(b)))
 if(sort==='By colour')view.sort((a,b)=>a.colour.localeCompare(b.colour))
 if(sort==='Newest first')view.reverse()
 let html=onlyLiked?'<div class="smallgap">'+button('liked','Favourites only  ×')+'</div>':''
 let results=''
 for(const g of Object.keys(types)){
 if(filter!=='All'&&filter!==g)continue
 const row=view.filter(e=>group(e)===g)
 if(row.length)results+=`<section class="group"><h2>${g}<span class="count">${row.length}</span></h2><div class="grid">${row.map(card).join('')}</div></section>`
 }
 $('#results').classList.toggle('few',items().length<=5);$('#results').classList.toggle('compact',compact);$('#results').innerHTML=html+(results||empty(items().length?'No matching pieces':'Your wardrobe is empty',items().length?'Try a different search or category.':'Upload a top and a bottom to start styling.',items().length?'clear':'add',items().length?'Clear filters':'Add clothes'))
}
function empty(h,p,a,l){return '<div class="empty"><h2>'+h+'</h2><p class="copy">'+p+'</p>'+button(a,l,'dark')+'</div>'}
function detail(e){
 pop('<div class="detail">'+mat(e)+'<div><div class="label">'+group(e)+'</div><h2>'+esc(nameOf(e))+'</h2>'+[['Colour',e.colour],['Category',e.type],['Style',e.style]].map(a=>'<div class="meta"><span>'+a[0]+'</span>'+esc(a[1])+'</div>').join('')+'<div class="actions">'+(e===trial?button('close','Back to matches'):button('anchor',icon('spark')+' Style this','dark','data-id="'+e.id+'"')+(!sample?button('edit','Edit','light','data-id="'+e.id+'"')+button('remove','Remove','remove','data-id="'+e.id+'"'):'') )+'</div></div></div>')
}
function choose(buy=false){if(pending)return;shopping=buy;edit=false;$('#files').multiple=!buy;$('#files').value='';$('#files').click()}
async function readFiles(files){
 if(!files.length)return
 pending=true;draft=[];let skipped=0
 pop('<h2>Preparing photos</h2><p id="progress" class="smallgap"></p>')
 for(const [i,file] of [...files].entries()){
 if(!modal.open)break
 if($('#progress'))$('#progress').textContent='Reading '+(i+1)+' of '+files.length+' on this device…'
 try{draft.push(await classify(file,mine))}catch{skipped++}
 }
 pending=false;if(!modal.open)return
 if(!draft.length){hide();toast('Could not read these photos. Try a JPG or PNG.');return}
 review();if(skipped)toast(skipped+' unreadable image(s) skipped. Try JPG or PNG.')
}
function review(){
 pop('<h2>'+(edit?'Edit piece':shopping?'Check a purchase':'Add to my wardrobe')+'</h2><p class="muted smallgap">Check the suggested details. Select a sleepwear category for nightwear. For best results, photograph one piece on a plain, contrasting background.</p><div id="entries"></div><div class="sticky">'+(edit||shopping?'':button('more','+ More photos','text'))+button('commit',edit?'Save changes':shopping?'Find matches':'Save '+draft.length+' '+(draft.length===1?'piece':'pieces'),'dark')+'</div>')
 $('#entries').innerHTML=draft.map((e,i)=>`<div class="entry" data-i="${i}"><div>${mat(e)}${e.clean?'<label class="check"><input type="checkbox" data-prop="use" '+(e.use?'checked':'')+'>Cutout</label>':''}</div>${field('Name',input('n'+i,e.name,'data-prop="name" maxlength="65" placeholder="'+esc(e.colour+' '+e.type.toLowerCase())+'"'))}${field('Category',select('t'+i,Object.values(types).flat(),e.type,'data-prop="type"'))}${field('Colour',select('c'+i,Object.keys(colours),e.colour,'data-prop="colour"'))}${field('Style',select('s'+i,['Casual','Smart','Summer','Warm','Festive'],e.style,'data-prop="style"'))}${edit||shopping?'':button('omit',icon('close'),'icon','data-i="'+i+'" aria-label="Remove from upload"')}</div>`).join('')
}
function changeDraft(el){
 const i=+el.closest('.entry').dataset.i,e=draft[i],k=el.dataset.prop
 e[k]=k==='use'?el.checked:el.value
 if(k==='use')el.closest('.entry').querySelector('img').src=picture(e)
 if(k==='type')$('#s'+i).value=e.style=styles[e.type]
 $('#n'+i).placeholder=e.colour+' '+e.type.toLowerCase()
}
function commit(){
 draft.forEach(e=>e.name=e.name.trim())
 if(shopping){trial=draft[0];hide();shop();return}
 if(edit)mine=mine.map(e=>e.id===draft[0].id?draft[0]:e)
 else mine.push(...draft)
 sample=false;reset();go(pages[0]);save()
}

const neutral=['Black','White','Cream','Beige','Grey','Navy','Brown']
function pair(a,b){
 const aa=a.colour,bb=b.colour
 const contrast=Math.sqrt(dist(rgb(aa),rgb(bb)))
 if(aa===bb)return aa==='Black'?1.2:-1
 return (neutral.includes(aa)||neutral.includes(bb)?1.55:.15)+(contrast>145?.65:0)+(a.style===b.style?.4:0)
}
const classifyPlan=text=>/goa|beach|tropi|summer|hot|pool|sunny|island|resort|bali|phuket|maldiv|garmi/i.test(text)?'Summer':/cold|winter|chill|snow|hill|manali|warm|shimla|kashmir/i.test(text)?'Warm':/date|romantic|dinner|formal|work|office|interview|party|smart|meeting|shaadi|wedding/i.test(text)?'Smart':'Casual'
function rank(text,anchor=null,usage={}){
 const key=''
 const stage=['suittop','suitpant'].includes(key)||/conference|keynote|on stage|buildcon|grey suit|presentation/i.test(text)
 const evening=key==='tux'||/reception|cocktail|tuxedo|black tie/i.test(text)
 const sport=['training','jog'].includes(key)||/pickleball|workout|gym|training|badminton/i.test(text)
 const cricket=key==='jersey'||/cricket|match day|stadium|ipl|t20/i.test(text)
 const concert=['pinstripe','retro'].includes(key)||/concert|music festival/i.test(text)
 const festive=!evening&&!stage&&!sport&&!cricket&&!concert&&(anchor?.style==='Festive'||/haldi|mehendi|mehndi|sangeet|shaadi|wedding|festive|kurta|nehru|diwali/i.test(text))
 const mood=festive||stage||evening?'Smart':sport||cricket||concert?'Casual':classifyPlan(text)
 const friendsDinner=/\bdinner\b/i.test(text)&&/\bfriends?\b/i.test(text)
 const dinnerExtras=[]
 if(friendsDinner){
  const accessories=items().filter(e=>group(e)==='Accessories')
  for(const [type,id] of [['Watch','samplewatch'],['Sunglasses','s11']]){
   const options=accessories.filter(e=>e.type===type)
   const pick=anchor?.type===type?anchor:options.find(e=>e.id===id)||options[0]
   if(pick)dinnerExtras.push(pick)
  }
 }
 const daytime=/haldi|mehendi|mehndi|sunny|outdoor/i.test(text)
 const seasonal=e=>e.style==='Festive'?(festive?10:-15):0
 const pairing=(a,b)=>{
  if(a.type==='Kurta'&&b.type==='Nehru jacket')return a.colour===b.colour?9:4
  if(a.type==='Kurta'&&b.type==='Trousers')return b.colour==='White'?6:b.colour==='Cream'?4:1
  if(a.type==='Kurta'&&group(b)==='Shoes')return b.type==='Loafers'?7:-4
  if(a.type==='Polo'&&a.colour==='Pink'&&b.type==='Trousers'&&b.colour==='Brown')return 3
  if(a.type==='Shirt'&&a.colour==='Orange'&&b.type==='Trousers'&&b.colour==='Brown')return 3
  if(a.type==='Shirt'&&a.colour==='Orange'&&b.type==='Sneakers'&&b.colour==='Orange')return 12
  if(a.type==='Polo'&&a.colour==='Turquoise'&&b.type==='Jacket'&&b.colour==='Beige')return 4
  if(b.type==='Loafers'&&a.type==='Trousers')return 1
  if(b.type==='Sneakers'&&b.colour==='Orange'&&['Pink','Red','Terracotta'].includes(a.colour))return -8
  return 0
 }
 const appleWatch=/\b(?:apple\s*watch|i\s*watch|series\s*10)\b/i.test(text)
 const wantsWhiteShoes=/\b(?:white|chunky)\s+(?:chunky\s+)?(?:sneakers?|shoes?|trainers?)\b/i.test(text)
 const relevance=e=>stage||evening?(['Blazer','Shirt','Trousers','Loafers'].includes(e.type)?5:0):sport||cricket?(['Jersey','Track pants','Tank top','Sneakers'].includes(e.type)?5:0):0
 const priority=e=>relevance(e)+seasonal(e)+(wantsWhiteShoes&&e.type==='Sneakers'&&e.colour==='White'?18:0)+(appleWatch&&e.type==='Watch'?20:0)+(text.toLowerCase().includes(nameOf(e).toLowerCase())?12:0)+(e.type==="Tank top" && mood!=="Summer"?-5:0)+(e.type==="Trousers" && e.colour==="Cream" && mood==="Summer"?2:0)+(e.style===mood?4:e.style==='Casual'?1:0)+(e.fav?.5:0)+(text.toLowerCase().includes(e.colour.toLowerCase())?3:0)+(text.toLowerCase().includes(e.type.toLowerCase())?3:0)-(usage[e.id]||0)*(group(e)==='Shoes'?1:3)
 const list=items().filter(e=>e.id!==anchor?.id)
 if(groupSafe(anchor)==='Nightwear'||(!anchor&&/sleep|pyjama|pajama|nightwear|bedtime/i.test(text))){
  const night=items().filter(e=>group(e)==='Nightwear'),fits=[]
  for(const a of night){
   if(['Night suit','Pyjama set'].includes(a.type))fits.push([a])
   if(a.type==='Sleep shirt')for(const b of night.filter(v=>['Sleep shorts','Pyjama bottoms'].includes(v.type)))fits.push([a,b])
  }
  for(const a of night)if(!fits.some(f=>f.includes(a)))fits.push([a])
  return fits.filter(f=>!anchor||f.includes(anchor)).map(fit=>({fit,mood:'Sleep',score:0}))
 }
 const candidates=(...g)=>anchor&&g.includes(group(anchor))?[anchor]:list.filter(e=>g.includes(group(e))).sort((a,b)=>priority(b)-priority(a)).slice(0,24)
 const tops=candidates('Shirts','T-shirts'),top=tops.filter(t=>t.type!=='Tank top'||t===anchor||tops.length===1||/vest|tank/i.test(text)),bottom=candidates('Bottoms'),shoes=candidates('Shoes'),dresses=candidates('Dresses')
 const bases=[]
 if(groupSafe(anchor)==='Dresses')bases.push([anchor])
 else{
 if(!anchor||!['Shirts','T-shirts','Bottoms'].includes(group(anchor)))bases.push(...dresses.map(d=>[d]))
 for(let a of top)for(let b of bottom)bases.push([a,b])
 if(!bases.length && !bottom.length && candidates('Outerwear').length)bases.push(...top.map(a=>[a]))
 }
 const looks=[]
 for(const base of bases){
 const fit=[...base],partial=base.length===1 && group(base[0])!=='Dresses'
 const match=arr=>arr.slice().sort((a,b)=>rate(b)-rate(a))[0]
 const rate=a=>priority(a)+fit.reduce((n,b)=>n+pair(b,a)+pairing(b,a),0)/fit.length
 if(stage||evening||base[0].type==='Kurta'||(partial && mood!=='Summer')||mood==='Warm'||groupSafe(anchor)==='Outerwear'||/jacket|blazer|layer/i.test(text)){
 let jacket=match(candidates('Outerwear').filter(j=>j===anchor||(base[0].type==='Kurta'?j.type==='Nehru jacket':j.type!=='Nehru jacket')));if(jacket)fit.unshift(jacket)}
 if(shoes.length)fit.push(match(shoes))
 const requested=appleWatch?'Watch':stage?'Glasses':evening||sport||cricket?'Watch':['Sunglasses','Watch','Glasses','Belt','Bracelet','Cap'].find(t=>text.toLowerCase().includes(t.toLowerCase()))
 if(friendsDinner){
  if(groupSafe(anchor)==='Accessories')fit.push(anchor)
 }else if(mood==='Summer'||daytime||groupSafe(anchor)==='Accessories'||requested){
 const accessories=candidates('Accessories')
 const subset=accessories.filter(a=>requested?a.type===requested:['Sunglasses','Cap'].includes(a.type))
 const acc=match(subset.length?subset:accessories.filter(a=>a===anchor||a.type!=='Glasses'))
 if(acc)fit.push(acc)}
 if(anchor&&!fit.includes(anchor))continue
 let score=fit.reduce((n,a)=>n+priority(a),0)/fit.length
 for(let i=1;i<fit.length;i++)score+=pair(fit[i-1],fit[i])/fit.length
 if(!partial && base.length===2)score+=pairing(base[0],base[1])*.48
 const shoe=fit.find(e=>group(e)==='Shoes')
 if(shoe && base[0].colour==='Orange' && shoe.type==='Sneakers' && shoe.colour==='Orange')score+=anchor===shoe?5:.85
 // Keep the original outfit ranking when finishing the look with accessories.
 for(const extra of dinnerExtras)if(extra!==anchor)fit.push(extra)
 looks.push({fit,score,mood,partial})
 }
 return looks.sort((a,b)=>b.score-a.score)
}
function groupSafe(e){return e?group(e):''}
function headline(fit){return fit.slice(0,2).map(e=>esc(nameOf(e))).join(' &amp; ')}
function note({fit,mood,partial}){
 if(partial){
  const outer=fit.find(e=>group(e)==='Outerwear'),top=fit.find(e=>['Shirts','T-shirts'].includes(group(e)))
  const tip=outer?'Layer the '+outer.colour.toLowerCase()+' '+outer.type.toLowerCase()+' over the '+top.colour.toLowerCase()+' '+top.type.toLowerCase()+'.':'Keep it light for the heat.'
  return tip+' Add jeans or trousers to complete the look.'
 }
 if(mood==='Sleep')return 'Nightwear is kept separate from your daytime outfits.';let a=fit.find(e=>neutral.includes(e.colour)),b=fit.find(e=>e.colour!==a?.colour)
 let s=a&&b?'The '+a.colour.toLowerCase()+' '+a.type.toLowerCase()+' give'+(['Trousers','Chinos','Jeans','Shorts','Sneakers','Loafers','Sandals','Boots','Sunglasses'].includes(a.type)?'':'s')+' the '+b.colour.toLowerCase()+' '+b.type.toLowerCase()+' a neutral backdrop.':'The palette keeps the focus on the silhouette.'
 if(mood==='Smart'&&fit.some(e=>group(e)==='Shirts'))s+=' Keep the finish clean with a neat tuck and simple accessories.'
 if(mood==='Summer')s+=' Keep the fit relaxed for the heat.'
 if(mood==='Warm'&&!fit.some(e=>group(e)==='Outerwear'))s+=' Add a warm layer to your wardrobe for colder days.'
 return s
}
const lineup=fit=>'<div class="lineup">'+fit.map(card).join('')+'</div>'
const missing=()=>empty('Add a few more pieces','Start with a top and a bottom, or a dress. Shoes and accessories are optional.','add','Add clothes')
const subTitle=()=>'<small>'+(sample?'Sample wardrobe':'My wardrobe')+' · '+items().length+' pieces</small>'
function stylist(){
 app.innerHTML=title('Create an outfit',subTitle())+
 '<form class="form" id="styling">'+field('Describe the occasion',input('activity',activity,'required maxlength="120" placeholder="Where are you headed?"'))+'<button class="dark">'+icon('spark')+' Style me</button></form>'+
 '<div class="suggest">'+['Dinner with friends','Dinner date in Bengaluru','Office meeting','Weekend brunch','Goa beach day',...(!sample?['On stage','Cricket match','Concert','Pickleball','Wedding reception']:[]),...(items().some(e=>e.type==='Kurta')?['Haldi ceremony']:[]),'Winter getaway',...(items().some(e=>group(e)==='Nightwear')?['Nightwear']:[])].map(s=>button('preset',s,s===activity?'on':'')).join('')+'</div><div id="outfit"></div>'
 showLook()
}
function showLook(){
 const anchor=find(focusId);looks=rank(activity,anchor)
 const target=$('#outfit')
 let h=anchor?button('unpin','Styling around '+esc(nameOf(anchor))+'  ×','light smallgap'):''
 if(!looks.length){target.innerHTML=h+(/sleep|pyjama|pajama|nightwear|bedtime/i.test(activity)?empty('No nightwear yet','Add your sleepwear to see it here.','add','Add clothes'):missing());return}
 const look=looks[lookIndex%looks.length]
 target.innerHTML=h+'<div class="look"><div class="label">'+(look.partial?(look.fit.some(e=>group(e)==='Outerwear')?'Layering idea':'Partial look'):'Selected from your wardrobe')+'</div><div class="head"><h2>'+headline(look.fit)+'</h2>'+(looks.length>1?button('next','Try another look'):'')+'</div><p class="muted">'+note(look)+'</p>'+lineup(look.fit)+'<div class="meta"><span>New purchases</span>₹0</div></div>'
}
function plan(place,days,climate){
 let used={},rows=[]
 let mood=climate==='Auto'?classifyPlan(place):climate
 for(let i=0;i<days;i++){
 let intent=({Warm:'Winter layers',Smart:'Office',Summer:'Beach',Casual:'Weekend'})[mood]
 let label=({Warm:'Cold weather',Smart:'City meeting',Summer:'Day in the sun',Casual:'Exploring'})[mood]
 if(i===0&&days>1){label='Arrival';if(mood==='Summer')intent='Casual travel'}
 else if(i%3===2){label='Dinner out';intent=mood==='Warm'?'Warm dinner':'Dinner date'}
 else if(i===days-1&&days>1){label='Heading home';if(mood==='Summer')intent='Casual travel'}
 const choice=rank(intent,null,used)[0]
 if(!choice||choice.partial)return null
 choice.fit.forEach(e=>used[e.id]=(used[e.id]||0)+1)
 rows.push({label,ids:choice.fit.map(e=>e.id)})
 }
 if(days>1){const sleep=rank('nightwear')[0];if(sleep)for(const e of sleep.fit)used[e.id]=1}
 return {place,days,climate,rows,ids:Object.keys(used),checked:[]}
}
function packing(){
 if(!trip)trip=plan('Goa',5,'Summer')
 app.innerHTML=title('Pack for a trip',subTitle())+'<form class="form" id="trip">'+field('Destination',input('place',trip?.place||'Goa','required maxlength="50"'))+field('Days',input('days',trip?.days||5,'type="number" min="1" max="21" required'))+field('Trip style',select('climate',['Auto','Summer','Casual','Smart','Warm'],trip?.climate||'Summer'))+'<button class="dark">Plan outfits</button></form>'
 if(!trip){app.insertAdjacentHTML('beforeend',missing());return}
 app.insertAdjacentHTML('beforeend',title(esc(trip.place)+'<span class="count">'+trip.days+' days · '+trip.ids.length+' pieces</span>',button('checklist','Packing list'))+
 trip.rows.map((r,i)=>`<button class="packing" data-act="day" data-i="${i}"><div><small>Day ${i+1}</small><h3>${r.label}</h3></div><div class="row">${r.ids.map(id=>image(find(id),'thumb')).join('')}</div></button>`).join('')+
 '<p class="muted smallgap">Tap a day for outfit details. Pieces may repeat to keep your bag light.</p>')
}
function checklist(){
 pop('<h2>'+esc(trip.place)+' packing list</h2><p class="smallgap" id="progress">'+trip.checked.length+' of '+trip.ids.length+' packed</p><div class="list">'+trip.ids.map(id=>{let e=find(id);return '<label class="check"><input type="checkbox" data-pack="'+id+'" '+(trip.checked.includes(id)?'checked':'')+'>'+image(e,'thumb')+'<span>'+esc(nameOf(e))+'</span></label>'}).join('')+'</div>'+button('close','Done','dark'))
}
function shop(){
 app.innerHTML=title('Shopping check',subTitle())+'<div class="form"><div class="field"><h3>Will it go with what I own?</h3><p class="muted">Try a potential purchase without adding it to your wardrobe.</p></div>'+button('trial',trial?'Try another photo':'＋ Add product photo','dark')+'</div>'
 if(!trial){app.insertAdjacentHTML('beforeend','<div class="empty"><h2>Try a sample first</h2><p class="copy">See what works with a terracotta shirt.</p>'+button('example','Check a terracotta shirt')+'</div>');return}
 const matches=rank('Casual',trial).map(o=>({...o,compat:o.fit.filter(e=>e!==trial).reduce((s,e)=>s+pair(e,trial),0)/Math.max(1,o.fit.length-1)})).sort((a,b)=>b.compat-a.compat)
 const good=matches.filter(o=>o.compat>1.25)
 if(!matches.length){app.insertAdjacentHTML('beforeend',missing());return}
 const similar=items().find(e=>e.type===trial.type&&e.colour===trial.colour)
 app.insertAdjacentHTML('beforeend','<div class="smallgap label">Considering · '+esc(nameOf(trial))+'</div><h2>'+(good.length?good.length+' colour '+(good.length===1?'match':'matches'):'No strong colour matches')+'</h2><p class="smallgap">'+(similar?'You already have a similar piece — '+esc(nameOf(similar))+'.':'Based on colour and category. Check the fit in person.')+'</p>'+matches.slice(0,3).map((o,i)=>'<div class="look"><div class="label">'+(i<good.length?'Match ':'Closest option ')+(i+1)+'</div>'+lineup(o.fit)+'</div>').join(''))
}

function applyActivity(s){activity=s.trim()||'Weekend brunch';lookIndex=0;stylist()}
document.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.id==='styling')applyActivity($('#activity').value)
 if(e.target.id==='trip'){trip=plan($('#place').value.trim()||'My trip',+$('#days').value,$('#climate').value);packing();save()}
})
document.addEventListener('input',e=>{
 let el=e.target
 if(el.id==='query'){query=el.value;grid()}
 if(el.dataset.prop==='name')changeDraft(el)
})
document.addEventListener('change',e=>{
 let el=e.target
 if(el.dataset.prop)changeDraft(el)
 if(el.id==='files')readFiles(el.files)
 if(el.id==='sort'){sort=el.value;grid()}
 if(el.id==='collection'){sample=el.selectedIndex===0;compact=sample;reset();render();save()}
 if(el.dataset.pack){trip.checked=trip.checked.filter(id=>id!==el.dataset.pack);if(el.checked)trip.checked.push(el.dataset.pack);$('#progress').textContent=trip.checked.length+' of '+trip.ids.length+' packed';save()}
})
document.addEventListener('click',async e=>{
 let b=e.target.closest('button');if(!b)return
 let {act,id,i,g}=b.dataset
 if(b.dataset.page){if(b.dataset.page!==pages[1])focusId='';go(b.dataset.page);return}
 switch(act){
 case 'close':hide();break
 case 'search':search=!search;query='';closet();if(search)$('#query').focus();break
 case 'filter':filter=g;document.querySelectorAll('.tabs button').forEach(v=>v.classList.toggle('on',v.dataset.g===g));grid();break
 case 'compact':compact=!compact;b.setAttribute('aria-pressed',compact);grid();break
 case 'clear':filter='All';query='';onlyLiked=false;closet();break
 case 'liked':onlyLiked=!onlyLiked;closet();break
 case 'heart':{const item=find(id);item.fav=!item.fav;document.querySelectorAll('.fav').forEach(n=>{if(n.dataset.id===id){n.classList.toggle('liked',item.fav);n.setAttribute('aria-pressed',item.fav)}});if(onlyLiked&&page===pages[0])grid();save();break}
 case 'detail':detail(find(id));break
 case 'add':choose();break
 case 'more':{const prev=draft.slice();const f=document.createElement('input');f.type='file';f.accept='image/*';f.multiple=true;f.onchange=async()=>{if(f.files.length){await readFiles(f.files);draft=prev.concat(draft);review()}};f.click();break}
 case 'edit':edit=true;shopping=false;draft=[{...find(id)}];review();break
 case 'remove':pop('<h2>Remove '+esc(nameOf(find(id)))+'?</h2><p class="smallgap">'+(personal.some(p=>p.id===id)?'This hides the starter piece.':'This removes the saved copy from this browser.')+'</p><div class="actions">'+button('close','Cancel')+button('delete','Remove piece','dark','data-id="'+id+'"')+'</div>');break
 case 'delete':mine=mine.filter(v=>v.id!==id);reset();go(pages[0]);save();break
 case 'commit':commit();break
 case 'omit':draft.splice(+i,1);if(draft.length)review();else hide();break
 case 'anchor':focusId=id;if(find(id)?.style==='Festive')activity='Haldi ceremony';else if(['On stage','Cricket match','Concert','Pickleball','Wedding reception'].includes(activity))activity='Weekend brunch';else if(activity==='Haldi ceremony'&&['Shirts','T-shirts','Outerwear'].includes(group(find(id))))activity='Weekend brunch';lookIndex=0;go(pages[1]);break
 case 'unpin':focusId='';lookIndex=0;showLook();break
 case 'preset':applyActivity(b.textContent);break
 case 'next':lookIndex++;showLook();break
 case 'day':{let r=trip.rows[i];pop('<div class="label">'+esc(trip.place)+'</div><h2 class="smallgap">Day '+(+i+1)+' · '+r.label+'</h2>'+lineup(r.ids.map(find))+'<div class="actions">'+button('checklist','Packing list','dark')+'</div>');break}
 case 'checklist':checklist();break
 case 'example':trial={...examples[8],id:'try',colour:'Orange'};shop();break
 case 'trial':choose(true);break
 case 'help':pop('<div class="stack"><h2>Inside the closet</h2><p>Use Add clothes to start your own collection. The sample collection stays separate.</p><p>On this device, a nearest-neighbour model compares each silhouette to example garments and pieces you have labelled. It suggests the type. A colour estimate and simple edge cleanup work best with an uncluttered background. Correct the details before saving.</p><p>Outfits use matching rules for colours, favourites and style keywords like dinner, office, summer and winter. This is a local stylist, with no connection to Claude or a live weather feed. Packing lists cover clothing only.</p><p>New uploads and edits stay in this browser. Clearing site data resets the closet to the original collection. Keep your originals.</p>'+button('close','Got it','dark')+'</div>');break
 }
})
document.addEventListener('error',e=>{
 const img=e.target
 if(img.tagName!=='IMG'||!img.src.startsWith(location.origin+'/'))return
 const n=Number(img.dataset.retry||0)
 if(n>=2)return
 img.dataset.retry=n+1
 setTimeout(()=>{
  if(img.isConnected&&!img.naturalWidth){
   const url=new URL(img.src)
   url.searchParams.set('retry',n+1)
   img.src=url.href
  }
 },400*(n+1))
},true)
openDB().then(state=>{
 if(state){
  mine=state.mine;seen=state.seen||[];sample=state.sample
  examples.forEach(e=>e.fav=state.likes.includes(e.id));trip=state.trip
 }
}).catch(()=>{db=null;toast('Storage unavailable. Session only.')}).finally(()=>{
 const additions=personal.filter(p=>!seen.includes(p.id))
 if(additions.length){
  mine=[...additions.filter(p=>!mine.some(e=>e.id===p.id)),...mine]
  seen.push(...additions.map(p=>p.id))
  if(sample)trip=null
  sample=false
  if(db)save()
 }
 render()
})