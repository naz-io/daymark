import {themes,seed,valid,advance,safe,fresh} from './model.mjs'
const $=s=>document.querySelector(s), dialog=$('dialog'),area=$('article')
const key='daymark-journal-2027'
let b=fresh(),current=-1,live=false
try{const saved=JSON.parse(localStorage.getItem(key));if(safe(saved))b=saved}catch{}
const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const alt=['A laptop and phone linked by a constellation','Three tea glasses and warm bread','Brass key in front of a new home','Runner on a lakeside trail','A setar, headphones and a notebook','A garden supper under strings of lights']
const art=i=>`<span class="art p${i}" role="img" aria-label="${alt[i]}"></span>`
function render(){
 $('#photos').innerHTML=seed.map((g,i)=>`<button class="print">${art(i)}<span class="caption">${g.title}</span></button>`).join('')
 document.querySelectorAll('.print').forEach((el,i)=>el.onclick=()=>note(i))
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(b))}catch{$('#status').textContent='Changes last until reload. Browser storage is unavailable.'}
}
function show(html,i=-1){
 current=i;area.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#close').onclick=()=>dialog.close()
dialog.onkeydown=e=>{
 if(current<0)return
 if(e.key==='ArrowRight')note((current+1)%6)
 if(e.key==='ArrowLeft')note((current+5)%6)
}
function note(i){
 const g=seed[i]
 show(`<div class="detail">${art(i)}<div><small>0${i+1} / 06 &nbsp; · &nbsp; ${themes[i]}</small><h2 id="heading">${g.title}</h2><p class="note">${g.scene}</p><button class="pill" id="plan">See my first steps</button></div></div><div class="row"><button id="prev">← Previous</button><button id="next">Next note →</button></div>`,i)
 $('#prev').onclick=()=>note((i+5)%6);$('#next').onclick=()=>note((i+1)%6)
 $('#plan').onclick=()=>plan(i)
}
function plan(i,draft){
 const item=b.items[i],g=draft||item.g
 show(`<small>${draft?'Preview':themes[i]} · First steps</small><h2 id="heading">${esc(g.title)}</h2>
 ${g.scene!==seed[i].scene?'<p>'+esc(g.scene)+'</p>':''}
 <ol>${g.steps.map((s,k)=>`<li>${!draft&&item.index>k?'✓ ':''}${esc(s.action)} · ${s.minutes} min<br><i>5 min · ${esc(s.starter)}</i></li>`).join('')}</ol>
 ${draft?'<p>Using this plan resets progress for this scene. The original painting and journal note stay unchanged.</p><div class="row"><button id="back">Discard</button><button class="primary" id="apply">Use this plan</button></div>':
 '<div class="row"><button id="back">← Journal note</button><button class="primary" id="week">Weekly check-in</button></div>'}`)
 $('#back').onclick=()=>draft?plan(i):note(i)
 if(draft){
 $('#apply').onclick=()=>{b.items[i]={...fresh().items[i],g};save();plan(i)}
 }else{
 $('#week').onclick=()=>weekly(i)
 if(live)refine(i)
 }
}
function task(item){
 const s=item.g.steps[item.index]
 if(!s)return 'First three steps complete'
 return esc(item.small?s.starter:s.action)+' · '+(item.small?5:s.minutes)+' min'
}
function totals(){
 const active=b.items.filter(i=>i.index<3)
 const n=active.filter(i=>i.done).length
 const steps=b.items.reduce((sum,i)=>sum+i.index+Number(i.done&&!i.small),0)
 $('#summary').textContent=active.length? n+' of '+active.length+' this week · '+steps+' of 18 steps taken':'All 18 first steps taken'
 $('#meter').value=steps
}
function weekly(start=0){
 const order=b.items.map((_,i)=>(i+start)%6)
 show(`<small>Week ${b.week} · 2027</small><h2 id="heading">Weekly check-in</h2>
 <div id="summary" role="status"></div><progress max="18" id="meter" aria-label="Steps taken"></progress>
 ${order.map(i=>{const item=b.items[i];return `<label>${item.index<3?`<input type="checkbox" data-id="${i}" ${item.done?'checked':''}>`:'✓'}<div><small>${themes[i]} · ${Math.min(3,item.index+1)}/3 ${item.small?'· Starter':item.prepared?'· Prepared':''}</small>${task(item)}</div></label>`}).join('')}
 <div class="row"><button id="reset">Reset progress</button>${b.items.some(item=>item.index<3)?'<button class="primary" id="review">Review next week →</button>':''}</div>`)
 totals()
 area.querySelectorAll('input').forEach(c=>c.onchange=()=>{b.items[c.dataset.id].done=c.checked;totals();save()})
 if($('#review'))$('#review').onclick=review
 $('#reset').onclick=()=>{
 show('<h2 id="heading">Clear this journal’s progress?</h2><p>This restores the original plans and clears all weekly checkmarks on this device.</p><div class="row"><button id="cancel">Cancel</button><button id="confirm">Reset all six plans</button></div>')
 $('#cancel').onclick=()=>weekly();$('#confirm').onclick=()=>{b=fresh();save();weekly()}
 }
}
function review(){
 const next=advance(b)
 show(`<small>Week ${next.week} · Preview</small><h2 id="heading">Where to pick up</h2>
 <p>Missed steps get a five-minute start. A finished starter brings back the full action.</p>
 ${next.items.map((item,i)=>`<div class="step"><div><small>${themes[i]} · ${item.index===3?'Complete':item.small?'Start small':item.prepared?'Ready to finish':'Move forward'}</small>${task(item)}</div></div>`).join('')}
 <div class="row"><button id="back">← Edit check-in</button><button id="commit" class="primary">Start week ${next.week}</button></div>`)
 $('#back').onclick=()=>weekly()
 $('#commit').onclick=()=>{b=next;save();weekly()}
}
$('#progress').onclick=()=>weekly()
render()
// Local server features below
function refine(i){
 area.insertAdjacentHTML('beforeend','<p>Refine these steps with OpenAI. Only the theme, scene and feedback are sent. Keep feedback fictional.</p><textarea aria-label="Plan feedback" maxlength="300"></textarea><button id="draft" class="pill">Generate preview</button><p role="alert"></p>')
 $('#draft').onclick=async e=>{
 const btn=e.currentTarget,request=$('textarea').value.trim()
 if(request.length<3){$('article [role=alert]').textContent='Add feedback first.';return}
 btn.disabled=true;btn.textContent='Drafting…'
 try{
 const res=await fetch('/goal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({theme:themes[i],scene:seed[i].scene,request})})
 const g=await res.json()
 if(!res.ok||!valid(g))throw Error()
 if(dialog.open&&btn.isConnected)plan(i,g)
 }catch{if(btn.isConnected){btn.disabled=false;btn.textContent='Retry';$('article [role=alert]').textContent='Unable to generate a plan. Your steps are unchanged.'}}
 }
}
fetch('/status').then(r=>r.json()).then(x=>{live=x.live}).catch(()=>{})
