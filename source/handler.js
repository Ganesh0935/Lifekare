const esc=v=>String(v).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
const pageHeaders={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"}
function render(data,admin){
 const published={...data,items:data.items.filter(i=>i.status!=='hidden')}
 return template.replace(/%%(\w+)%%/g,(_,k)=>{
 if(k==='css')return css
 if(k==='client')return client
 if(k==='manage')return admin?'<a href="/admin">Admin</a>':''
 if(k==='data')return JSON.stringify({items:published.items}).replaceAll('<','\\u003c')
 if(k==='map')return encodeURIComponent(data.address)
 return esc(data[k])
 })
}
function change(data,body){
 function clean(value,max=120){
 if(typeof value!=='string'||!value.trim()||value.trim().length>max||/[\u0000-\u0008]/.test(value))throw Error('Check required fields and length.')
 return value.trim()
 }
 if(body.details){
 for(const key of Object.keys(initial))if(key!=='items')data[key]=clean(body.details[key],key==='address'?450:120)
 if(!/^\d{10}$/.test(data.phone)||!/^\d{10}$/.test(data.whatsapp)||!/^[-a-zA-Z0-9._+]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(data.email))throw Error('Check the phone numbers and email.')
 }else{
 const {id,name,category,price,desc,status,kind}=body.item||{}
 if(typeof id!=='string'||!/^[a-z0-9-]{1,48}$/.test(id)||!['listed','hidden','sample'].includes(status)||!['test','package'].includes(kind)||!Number.isSafeInteger(price)||price<0||price>1000000)throw Error('Check the item and price.')
 const entry={id,name:clean(name,100),category:clean(category,60),price,desc:clean(desc,550),status,kind}
 if(data.items.some(i=>i.id!==id&&i.name.toLowerCase()===entry.name.toLowerCase()))throw Error('That name already exists.')
 const index=data.items.findIndex(i=>i.id===id)
 if(index<0)data.items.unshift(entry);else data.items[index]=entry
 }
 return data
}
async function digest(value){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('')
}
const loginPage=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lab administrator</title><style>${css}.panel{max-width:480px;margin-top:12vh}</style><main class="panel"><a href="/">← Visitor website</a><h1>Lab administrator</h1><form action="/login" method="post"><label>Admin password<input type="password" name="password" autocomplete="current-password" required maxlength="256"></label><button class="btn primary">Sign in</button></form><p role="alert">%%message%%</p></main></html>`
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname,db=env.DB
 const fail=(s,status=400)=>new Response(s,{status,headers:{'Cache-Control':'no-store','Content-Type':'text/plain;charset=utf-8'}})
 const html=(body,status=200)=>new Response(body,{status,headers:pageHeaders})
 const login=(s='',status=200)=>html(loginPage.replace('%%message%%',s),status)
 const cookie=url.protocol==='https:'?'__Host-lab':'localLab'
 const redirect=(to,value,seconds)=>new Response(null,{status:303,headers:{Location:to,'Cache-Control':'no-store','Set-Cookie':cookie+'='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds+(url.protocol==='https:'?'; Secure':'')}})
 const method=req.method
 if(!['/','/index.html','/admin','/login','/logout','/api/directory','/index-export'].includes(path))return fail('Not found',404)
 if(url.protocol!=='https:'&&url.hostname!=='127.0.0.1')return fail('Use HTTPS',403)
 if(method==='POST'){
 if(req.headers.get('origin')!==url.origin)return fail('Invalid origin',403)
 if(!['/login','/logout','/api/directory'].includes(path))return fail('Method not allowed',405)
 if(Number(req.headers.get('Content-Length'))>20000)return fail('Too large',413)
 }else if(method!=='GET'||['/login','/logout'].includes(path))return fail('Method not allowed',405)
 if(!db)return fail('Connect the DB binding and run schema.sql.',503)
 const query=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql)
 const now=Date.now()
 try{
 if(path==='/'||path==='/index.html'){
 const row=await query('SELECT content FROM directory WHERE id=1').first()
 return html(render(row?JSON.parse(row.content):initial,false))
 }
 if(!env.ADMIN_PASSWORD||env.ADMIN_PASSWORD.length<24||env.ADMIN_PASSWORD.length>256)return fail('Set ADMIN_PASSWORD in server secrets to 24–256 characters.',503)
 const session=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.split('=')[1]
 const token=session?await digest(env.ADMIN_PASSWORD+'|'+session):''
 if(path==='/logout'){
 await query('DELETE FROM sessions WHERE token=?',token).run()
 return redirect('/admin','',0)
 }
 if(path==='/login'){
 const ip=await digest((req.headers.get('CF-Connecting-IP')||'local')+'|'+Math.floor(now/600000))
 await query('DELETE FROM attempts WHERE expires<=?',now).run()
 const tries=await query('INSERT INTO attempts(ip,hits,expires) VALUES(?,1,?) ON CONFLICT(ip) DO UPDATE SET hits=hits+1 RETURNING hits',ip,now+600000).first()
 if(tries.hits>10)return login('Too many attempts. Wait ten minutes and try again.',429)
 const password=(await req.formData()).get('password')
 if(typeof password!=='string'||await digest(password)!==await digest(env.ADMIN_PASSWORD))return login('Incorrect password.',401)
 const random=crypto.randomUUID()+crypto.randomUUID()
 await query('DELETE FROM sessions WHERE expires<=?',now).run()
 await query('INSERT INTO sessions(token,expires) VALUES(?,?)',await digest(env.ADMIN_PASSWORD+'|'+random),now+1800000).run()
 await query('DELETE FROM attempts WHERE ip=?',ip).run()
 return redirect('/admin',random,1800)
 }
 if(!token||!await query('SELECT 1 AS ok FROM sessions WHERE token=? AND expires>?',token,now).first())return path==='/admin'?login():fail('Sign in again.',401)
 if(path==='/admin')return html(editor.replace('%%css%%',()=>css))
 const saved=await query('SELECT version,content FROM directory WHERE id=1').first()
 const data=saved?JSON.parse(saved.content):structuredClone(initial)
 const version=saved?.version||0
 if(path==='/index-export')return new Response(render(data,false),{headers:{...pageHeaders,'Content-Disposition':'attachment; filename="index.html"'}})
 const reply=v=>Response.json({data,version:v},{headers:{'Cache-Control':'no-store'}})
 if(method==='GET')return reply(version)
 if(req.headers.get('X-Lab-Editor')!=='save'||!req.headers.get('Content-Type')?.startsWith('application/json'))return fail('Invalid request',403)
 const conflict=()=>fail('Another change was saved. Refresh and try again.',409)
 try{const body=await req.json();if(body.version!==version)return conflict();change(data,body)}catch(e){return fail(e.message)}
 const content=JSON.stringify(data)
 if(new TextEncoder().encode(content).length>90000)return fail('Catalogue size limit reached. Contact the maintainer.',413)
 const result=version?await query('UPDATE directory SET version=version+1,content=? WHERE id=1 AND version=?',content,version).run():await query('INSERT OR IGNORE INTO directory(id,version,content) VALUES(1,1,?)',content).run()
 return result.meta.changes===1?reply(version+1):conflict()
 }catch{return fail('Database unavailable. Check the DB binding and schema.sql.',503)}
}}
