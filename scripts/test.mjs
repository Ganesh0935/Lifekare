import assert from 'node:assert/strict'
import {localDB} from './db.mjs'
import site from '../public/_worker.js'
const env={DB:localDB(':memory:'),ADMIN_PASSWORD:crypto.randomUUID()}
const origin='https://example.org'
let cookie=''
const api='/api/directory'
function send(path,body,from=origin){
 const form=body instanceof URLSearchParams
 const req=new Request(origin+path,{method:body?'POST':'GET',headers:{cookie,origin:from,...(form?{}:{'content-type':'application/json','X-Lab-Editor':'save'})},body:form?body:JSON.stringify(body)})
 return site.fetch(req,env)
}
assert.equal((await send(api)).status,401)
assert.equal((await send(api,{})).status,401)
assert.equal((await send('/login',new URLSearchParams({password:'bad'}))).status,401)
const login=await send('/login',new URLSearchParams({password:env.ADMIN_PASSWORD}))
assert.equal(login.status,303)
cookie=login.headers.get('set-cookie').split(';')[0]
assert(cookie.startsWith('__Host-lab='))
const settings=await (await send(api)).json()
assert.equal(settings.data.items.length,19)
for(const path of ['/admin','/','/index-export']){
 const html=await (await send(path)).text()
 assert(!html.includes('%%')&&!html.includes(env.ADMIN_PASSWORD))
 new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1])
}
const post=async item=>send(api,{version:(await(await send(api)).json()).version,item})
const item={...settings.data.items[0],id:'new',name:'Fictional test',price:222}
assert.equal((await send(api,{version:0,item},'https://other.example')).status,403)
assert.equal((await post(item)).status,200)
assert.equal((await send(api,{version:0,item})).status,409)
assert.equal((await post({...item,price:-5})).status,400)
assert.equal((await post({...item,price:250})).status,200)
assert((await (await send('/')).text()).includes('Fictional test'))
assert.equal((await post({...item,status:'hidden'})).status,200)
assert(!(await (await send('/')).text()).includes('Fictional test'))
assert.equal((await send(api,{version:3,details:{...settings.data,phone:'9000000000',address:'Example street'}})).status,200)
const page=await (await send('/')).text()
assert(page.includes('tel:+919000000000')&&page.includes('Example%20street'))
const slots='/api/slots',diary='/api/visits'
const start=Math.ceil(Date.now()/60000)*60000+86400000
const receipt=()=>crypto.randomUUID().replaceAll('-','').slice(0,24).toUpperCase()
const id=receipt()
const book={ids:['new'],amount:222,summary:item.name,consent:true,start,receipt:id}
assert.equal((await send(diary,{action:'open',start})).status,200)
assert.equal((await send(diary,{action:'open',start})).status,409)
assert.equal((await send(slots,book)).status,409)
await post({...item,status:'listed'})
assert.equal((await send(slots,{...book,amount:1})).status,409)
assert.equal((await send(slots,{...book,consent:false})).status,400)
assert.equal((await send(slots,book,'https://other.example')).status,403)
assert.equal((await send(slots,{...book,start:1})).status,400)
const race=await Promise.all([send(slots,book),send(slots,{...book,receipt:receipt()})])
assert.deepEqual(race.map(r=>r.status).sort(),[200,409])
const ticket=await race.find(r=>r.ok).json()
assert.equal(ticket.pay,null)
assert.deepEqual((await(await send(slots)).json()).times,[])
const check=()=>send(slots,{action:'status',receipt:ticket.receipt})
env.PHONEPE_MOBILE='9701096777'
assert.equal((await(await check()).json()).pay.mobile,'9701096777')
delete env.PHONEPE_MOBILE
env.LAB_UPI_ID='example@demo';env.LAB_PAYEE='Lab'
assert.match((await(await check()).json()).pay.params,/am=222.00/)
const act=action=>send(diary,{action,receipt:ticket.receipt,start})
assert.equal((await act('paid')).status,200)
assert.equal((await(await check()).json()).state,'paid')
assert.equal((await act('cancelled')).status,409)
assert.equal((await act('refunded')).status,200)
assert.deepEqual((await(await send(slots)).json()).times,[start])
assert.equal((await act('close')).status,200)
assert.deepEqual((await(await send(slots)).json()).times,[])
assert.equal((await check()).status,200)
assert.equal((await check()).status,429)
console.log('Passed slot race, price, consent, origin, payment gating, reconciliation, refund, closure, throttling.')
await send('/logout',new URLSearchParams())
assert.equal((await send(api)).status,401)
console.log('Passed login, isolation, form scripts, stale changes, add/edit/hide, address, call link and logout.')
assert.equal((await send('/api/visits')).status,401);assert.equal((await send('/api/visits',{action:'paid'})).status,401)
if(process.env.TEST_QR_HASH){
 const checkEnv={DB:localDB(':memory:'),LAB_PAYEE:'Fixture only',PHONEPE_QR_SHA256:process.env.TEST_QR_HASH}
 const ref=receipt()
 checkEnv.DB.prepare("INSERT INTO visit_slots(start) VALUES(?)").bind(start).run()
 checkEnv.DB.prepare("INSERT INTO visits VALUES(?,?,?,10,1,'reserved',1)").bind(ref,start,'Fixture').run()
 const status=async()=> (await site.fetch(new Request(origin+slots,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({action:'status',receipt:ref})}),checkEnv)).json()
 assert.match((await status()).pay.qr,/^data:image\/png;base64,/)
 checkEnv.PHONEPE_QR_SHA256='different'
 assert.equal((await status()).pay,null)
 console.log('Verified image approval and mismatch rejection.')
}
