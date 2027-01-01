(()=>{
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return{}}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')}
const all=()=>mine.length?mine:examples
const look=id=>mine.find(e=>e.id===id)||examples.find(e=>e.id===id)
const worn=date=>(read('mc-log')[date]?.ids||[]).map(look).filter(Boolean)
window.recent=id=>[0,-1,-2].some(n=>read('mc-log')[day(n)]?.ids.includes(id))
window.logWear=(ids,date=day())=>{const log=read('mc-log');log[date]={ids,t:Date.now()};put('mc-log',log)
 if(date<=day()){const w=read('mc-worn');ids.forEach(i=>w[i]=Math.max(w[i]||0,+new Date(date+'T12:00')));put('mc-worn',w)}
 save()}
const box=document.createElement('dialog');box.id='wk';document.body.append(box)
const figs=l=>l.length?'<div class="ai-fit">'+l.map(e=>'<figure>'+image(e)+'<figcaption>'+esc(nameOf(e))+'</figcaption></figure>').join('')+'</div>':'<p>Nothing logged.</p>'
let idea=0,date=day()
function suggest(){const keep=sample;sample=!mine.length
 const main=l=>l.fit.filter(e=>!['Shoes','Accessories'].includes(group(e)))
 const list=rank('casual').filter(l=>l.fit.every(e=>!window.usable||window.usable(e))&&!main(l).some(e=>window.recent(e.id)));sample=keep
 return list.length?list[idea%list.length].fit:[]}
function draw(){
 const s=suggest(),done=worn(day()),y=worn(day(-1))
 const week=[...Array(7)].map((_,i)=>day(-i)),used=new Set(week.flatMap(d=>worn(d).map(e=>e.id))),rest=all().filter(e=>!used.has(e.id))
 box.innerHTML='<div class="ai-head"><h2>My week</h2><button data-w="x" aria-label="Close">✕</button></div>'
 +'<h3>Today</h3>'+figs(done)
 +(y.length?'<p>Yesterday you wore '+esc(y.map(nameOf).join(', '))+'.</p>':'')
 +(done.length?'':'<h3>You could wear this today</h3>'+(s.length?figs(s)+'<button class="dark" data-w="use">Wear this today</button> <button class="light" data-w="next">Another idea</button>':'<p>No fresh combination left. Add more clothes.</p>'))
 +'<details><summary><b>Log or change an outfit</b></summary><input type="date" id="wd" aria-label="Date" max="'+day()+'" value="'+date+'"><div class="pick">'+all().map(e=>'<label><input type="checkbox" value="'+esc(e.id)+'"'+(worn(date).some(x=>x.id===e.id)?' checked':'')+'>'+image(e)+'<small>'+esc(nameOf(e))+'</small></label>').join('')+'</div><button class="dark" data-w="save">Save outfit</button></details>'
 +'<h3>Last 7 days</h3><p>'+week.filter(d=>worn(d).length).length+' days logged, '+used.size+' different pieces worn.</p>'
 +week.map((d,i)=>'<section><b>'+(i===0?'Today':i===1?'Yesterday':new Date(d+'T12:00').toLocaleDateString('en',{weekday:'long',day:'numeric',month:'short'}))+'</b>'+figs(worn(d))+'</section>').join('')
 +(rest.length?'<h3>Not worn this week</h3>'+figs(rest.slice(0,6)):'')
 box.onchange=e=>{if(e.target.id==='wd'&&e.target.value){date=e.target.value;draw();box.querySelector('details').open=true}}
}
box.onclick=e=>{const a=e.target.closest('[data-w]')?.dataset.w;if(!a)return
 if(a==='x')return box.close()
 if(a==='next')idea++
 if(a==='use'){logWear(suggest().map(x=>x.id));toast('Added to today')}
 if(a==='save'){logWear([...box.querySelectorAll('.pick :checked')].map(x=>x.value),date);toast('Outfit saved')}
 draw()}
const b=Object.assign(document.createElement('button'),{textContent:'📅 My week'});b.onclick=()=>{date=day();draw();box.showModal()};$('#dock').prepend(b)
})()
