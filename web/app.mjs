import {fresh,advance,safe,themes,valid} from './model.mjs'
const $=s=>document.querySelector(s), modal=$('dialog'), area=$('article'), key='daymark-v1'
let b=fresh(),live=false,version=0
try{const stored=JSON.parse(localStorage.getItem(key));if(safe(stored))b=stored}catch{}
const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function task(i){
 const s=i.g.steps[i.index]
 return !s?'All three milestones complete':esc(i.small?s.starter:s.action)
}
function render(){
 $('#cards').innerHTML=b.items.map((i,j)=>{
 const s=i.g.steps[i.index]
 return `<div class="card"><button class="open"><div class="art a${j}"><small>0${j+1} &nbsp; ${themes[j]}</small><b class="arrow">→</b></div><div class="copy"><h3>${esc(i.g.title)}</h3><p>${esc(i.g.scene)}</p></div></button>
 <label>${s?`<input type="checkbox" ${i.done?'checked':''}><div><span>${i.small?'Starter · 5':(i.prepared?'Starter done · ':'')+s.minutes} min &nbsp; / &nbsp; Step ${i.index+1} of 3</span>${task(i)}</div>`:'✓ '+task(i)}</label></div>`
 }).join('')
 document.querySelectorAll('.card').forEach((c,j)=>{
 c.querySelector('button').onclick=()=>detail(j)
 const check=c.querySelector('input')
 if(check)check.onchange=()=>{b.items[j].done=check.checked;save();$('.card:nth-child('+(j+1)+') input').focus({preventScroll:true})}
 })
 const active=b.items.filter(i=>i.index<3)
 $('#week').textContent='Week '+String(b.week).padStart(2,'0')+'   /   2027'
 $('#progress').textContent=active.length?active.filter(i=>i.done).length+' of '+active.length+' weekly actions done':'All three visions reached'
 $('#review').hidden=!active.length
}
function save(msg=''){
 $('#note').textContent=msg
 try{localStorage.setItem(key,JSON.stringify(b))}catch{$('#note').textContent='Storage unavailable. Changes last until reload.'}
 render()
}
function show(html){
 version++;area.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
$('#close').onclick=()=>modal.close()
function detail(j,g=null){
 const i=b.items[j],plan=g||i.g
 show(`<small>${themes[j]} / ${g?'Preview':'2027'}</small><h2>${esc(plan.title)}</h2><p>${esc(plan.scene)}</p>
 <ol>${plan.steps.map((s,k)=>`<li>${!g&&k<i.index?'✓ ':''}${esc(s.action)} · ${s.minutes} min<span>5 min starter · ${esc(s.starter)}</span></li>`).join('')}</ol>
 ${g?'<p>Applying replaces this scene’s plan and resets its progress. The illustration stays the same.</p><div class="row"><button class="primary" id="apply">Use this plan</button><button id="back">Discard</button></div>':
 `<b>Refine with OpenAI</b><p>${live?'Only this scene, its theme and your feedback go to OpenAI. Use fictional details.':'Offline sample · Start the server with an API key for custom feedback.'}</p>
 ${live?'<textarea aria-label="Feedback" maxlength="300" rows="3" placeholder="Keep the scene but make the first step free."></textarea>':''}
 <div class="row"><button class="primary" id="draft">${live?'Generate preview':'Preview a lighter plan'}</button></div><p id="error" role="alert"></p>`}`)
 if(g){
 $('#apply').onclick=()=>{b.items[j]={...fresh().items[j],g};modal.close();save('Plan updated.')}
 $('#back').onclick=()=>detail(j);return
 }
 $('#draft').onclick=async e=>{
 if(!live){
 const alt=structuredClone(fresh().items[j].g)
 alt.steps[0]=[
 {action:'Pick a nearby trail from a free park map',minutes:10,starter:'Open a local park map'},
 {action:'Ask a studio about a free open house',minutes:10,starter:'Find the studio contact page'},
 {action:'Send a date poll to six friends',minutes:10,starter:'Pick two possible dates'}][j]
 return detail(j,alt)
 }
 const request=$('textarea').value.trim(),button=e.currentTarget,v=version
 if(request.length<3){$('#error').textContent='Add a few words of feedback.';return}
 button.disabled=true;button.textContent='Drafting…';$('#error').textContent=''
 try{
 const r=await fetch('/goal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({request,theme:themes[j],scene:i.g.scene})})
 const draft=await r.json()
 if(!r.ok||!valid(draft))throw Error()
 if(v===version&&modal.open)detail(j,draft)
 }catch{if(v===version){$('#error').textContent='No usable plan returned. Your board is unchanged. Check API access or try again.';button.disabled=false;button.textContent='Retry'}}
 }
}
$('#review').onclick=()=>{
 const next=advance(b)
 show(`<small>Week ${b.week} review</small><h2>Next week’s plan</h2><p>Missed steps shrink to a five-minute start. Once prepared, the full step stays until you finish it.</p>
 <ol>${next.items.map((i,j)=>`<li><b>${themes[j]}</b> · ${i.index===3?'Reached':i.small?'Start small':i.prepared?'Finish the step':'Move forward'}<br>${task(i)}</li>`).join('')}</ol><button class="primary" id="next">Start week ${next.week} →</button>`)
 $('#next').onclick=()=>{b=next;modal.close();save('Review saved.')}
}
$('#reset').onclick=()=>{
 show('<h2>Reset all three scenes?</h2><p>This clears local progress and custom plans.</p><div class="row"><button id="yes">Restore week 1</button></div>')
 $('#yes').onclick=()=>{b=fresh();modal.close();save('Fictional sample restored.')}
}
render()
fetch('/status').then(r=>r.json()).then(x=>{live=x.live;$('#mode').textContent=live?'Fictional demo · OpenAI enabled':'Fictional demo · Offline'}).catch(()=>{})
