import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,fresh,safe,seed,valid} from './web/model.mjs'
import {generate,server} from './server.mjs'
test('demo and persisted data validation',()=>{
 assert.ok(safe(fresh()))
 assert.ok(!safe({week:1,items:[null,null,null]}))
 assert.ok(!valid({...seed[0],steps:[null,null,null]}))
})
test('missed step shrinks and starter never completes the milestone',()=>{
 let b=advance(fresh())
 assert.ok(b.items[0].small)
 b.items[0].done=true
 b=advance(b)
 assert.equal(b.items[0].index,0)
 assert.ok(b.items[0].prepared)
 assert.equal(advance(b).items[0].small,false)
 b.items[0].done=true
 assert.equal(advance(b).items[0].index,1)
})
test('completed goals stay complete',()=>{
 let b=fresh()
 for(let k=0;k<3;k++){b.items[0].done=true;b=advance(b)}
 assert.equal(advance(b).items[0].index,3)
 assert.ok(safe(b))
})
const response=g=>Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(g)}]}]})
test('strict request and structured reply',async()=>{
 const result=await generate({},'mock',async(url,opt)=>{
 assert.equal(url,'https://api.openai.com/v1/responses')
 const body=JSON.parse(opt.body)
 assert.ok(body.text.format.strict)
 assert.equal(body.store,false)
 return response(seed[0])
 })
 assert.deepEqual(result,seed[0])
})
for(const [name,fn] of Object.entries({
 refusal:()=>Response.json({status:'completed',output:[{content:[{type:'refusal'}]}]}),
 incomplete:()=>Response.json({status:'incomplete'}),
 malformed:()=>response({steps:[]}),
 limited:()=>new Response('',{status:429}),
 timeout:()=>{throw Error('timeout')}
}))test('reject '+name,()=>assert.rejects(generate({},'mock',fn)))
test('local-only API rejects cross-origin and invalid requests',async t=>{
 const app=server('dummy',()=>response(seed[0]))
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve))
 t.after(()=>app.close())
 const base='http://127.0.0.1:'+app.address().port
 const post=(origin,request)=>fetch(base+'/goal',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({request,theme:'AI engineering',scene:'ridge'})})
 assert.equal((await post('https://example.org','hike')).status,403)
 assert.equal((await post(base,'')).status,400)
 assert.equal((await post(base,'hike')).status,200)
 assert.equal((await fetch(base+'/server.mjs')).status,404)
})
