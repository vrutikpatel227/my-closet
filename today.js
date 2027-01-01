(()=>{
const slots=[['Top',['Shirts','T-shirts']],['Bottom',['Bottoms']],['Shoes',['Shoes']],['Jacket',['Outerwear']],['Accessory',['Accessories']]]
const all=()=>mine.length?mine:examples
const ymd=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')}
const log=d=>{try{return JSON.parse(localStorage.getItem('mc-log'))[d].ids}catch{return[]}}
window.usable=e=>!e.wash&&e.wear!=='Home'
let sel={},wear='All',cond='All',slot=null,q=''
window.extraFilter=e=>(wear==='All'||(e.wear||'Outside')===wear)&&(cond==='All'||(e.cond||'Old')===cond)
const card=document.createElement('section');card.id='today';card.className='frame';$('#app').before(card)
const dlg=document.createElement('dialog');dlg.id='pk';document.body.append(dlg)
const chips=(key,val,opts)=>'<div class="chips">'+opts.map(o=>'<button data-'+key+'="'+o+'" aria-pressed="'+(o===val)+'">'+o+'</button>').join('')+'</div>'
function draw(){
 card.hidden=page!==pages[0];if(card.hidden)return
 const names=ids=>ids.map(i=>all().find(e=>e.id===i)).filter(Boolean).map(nameOf).join(', ')
 const t=names(log(ymd(0))),y=names(log(ymd(-1)))
 const html='<h2>Today’s outfit</h2>'+(t?'<p><b>Wearing today:</b> '+esc(t)+'</p>':'')+(y?'<p>Yesterday: '+esc(y)+'</p>':'')
 +'<div class="slots">'+slots.map(([n])=>{const e=all().find(x=>x.id===sel[n]);return'<button data-slot="'+n+'">'+(e?image(e)+'<small>'+esc(nameOf(e))+'</small>':'<span>＋</span><small>'+n+'</small>')+'</button>'}).join('')+'</div>'
 +(Object.values(sel).some(Boolean)?'<button class="dark" data-wear="1">Wear this today</button> <button class="light" data-clear="1">Clear</button>':'<p>Tap a box to choose.</p>')
 +'<p><b>Sections</b></p>'+chips('w',wear,['All','Outside','Home'])+chips('c',cond,['All','New','Old'])
 +(mine.some(e=>e.wash)?'<p>🧺 '+mine.filter(e=>e.wash).length+' in laundry</p>':'')
 if(card.dataset.h!==html){card.dataset.h=html;card.innerHTML=html}
}
function list(){
 const groups=slots.find(s=>s[0]===slot)[1],y=log(ymd(-1))
 const found=all().filter(e=>groups.includes(group(e))&&window.extraFilter(e)&&(nameOf(e)+' '+e.type+' '+e.colour).toLowerCase().includes(q))
 dlg.querySelector('.grid2').innerHTML=found.map(e=>'<div><button data-id="'+esc(e.id)+'"'+(e.wash?' disabled':'')+'>'+image(e)+'<small>'+esc(nameOf(e))+(e.wash?' · In laundry':y.includes(e.id)?' · Worn yesterday':'')+'</small></button>'+(mine.includes(e)?'<button data-wash="'+esc(e.id)+'">'+(e.wash?'Washed ✓':'🧺 To laundry')+'</button>':'')+'</div>').join('')||'<p>No matching clothes.</p>'
}
card.onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return
 if(d.slot){slot=d.slot;q='';dlg.innerHTML='<div class="ai-head"><h2>Choose '+slot.toLowerCase()+'</h2><button data-x="1" aria-label="Close">✕</button></div><input type="search" placeholder="Search by name, type or colour" aria-label="Search"><div class="grid2"></div>';dlg.querySelector('input').oninput=ev=>{q=ev.target.value.toLowerCase();list()};list();dlg.showModal();return}
 if(d.wear){logWear(Object.values(sel).filter(Boolean));sel={};toast('Saved as today’s outfit')}
 if(d.clear)sel={}
 if(d.w||d.c){wear=d.w||wear;cond=d.c||cond;draw();render();return}
 draw()}
dlg.onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return
 if(d.x)return dlg.close()
 if(d.id){sel[slot]=d.id;dlg.close();draw()}
 if(d.wash){const it=mine.find(x=>x.id===d.wash);it.wash=!it.wash;if(it.wash&&sel[slot]===it.id)delete sel[slot];save();list();draw()}}
new MutationObserver(draw).observe($('#app'),{childList:true});draw()
})()
