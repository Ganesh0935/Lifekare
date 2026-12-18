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
await send('/logout',new URLSearchParams())
assert.equal((await send(api)).status,401)
console.log('Passed login, isolation, form scripts, stale changes, add/edit/hide, address, call link and logout.')
