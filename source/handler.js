const esc=v=>String(v).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
const pageHeaders={'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"}
// Set the theme before first paint. Only the colour preference is persisted.
const themeScript=`<script>
(()=>{
 const root=document.documentElement,key='lifekare-theme'
 const system=window.matchMedia('(prefers-color-scheme: dark)')
 let choice,button
 try{choice=localStorage.getItem(key)}catch{}
 function apply(){
  const dark=choice==='dark'||(choice!=='light'&&system.matches)
  root.dataset.theme=dark?'dark':'light'
  const meta=document.querySelector('meta[name="theme-color"]')
  if(meta)meta.content=dark?'#102634':'#087f8c'
  if(!button)return
  const te=root.lang==='te'
  button.title=dark?(te?'లైట్ మోడ్':'Switch to light mode'):(te?'డార్క్ మోడ్':'Switch to dark mode')
  button.setAttribute('aria-label',button.title)
 }
 apply()
 system.addEventListener?.('change',apply)
 window.addEventListener('storage',e=>{if(e.key===key){choice=e.newValue;apply()}})
 document.addEventListener('DOMContentLoaded',()=>{
  const header=document.querySelector('.site-header'),bar=document.querySelector('.panel .bar')
  const parent=header||bar||document.querySelector('.panel')
  if(!parent)return
  button=document.createElement('button')
  button.type='button';button.id='themeSwitch'
  button.innerHTML='<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path class="moon" d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g></svg>'
  button.onclick=()=>{
   choice=root.dataset.theme==='dark'?'light':'dark'
   apply()
   try{localStorage.setItem(key,choice)}catch{}
  }
  parent.insertBefore(button,header?header.querySelector('.header-call'):bar?bar.querySelector('form'):parent.firstChild)
  apply()
  new MutationObserver(apply).observe(root,{attributes:true,attributeFilter:['lang']})
 })
})()
</script>`
function render(data,admin){
 const published={...data,items:data.items.filter(i=>i.status!=='hidden')}
 return template.replace('<style>',themeScript+'<style>').replace(/%%(\w+)%%/g,(_,k)=>{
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
const loginPage=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lab administrator</title>${themeScript}<style>${css}.panel{max-width:480px;margin-top:12vh}</style><main class="panel"><a href="/">← Visitor website</a><h1>Lab administrator</h1><form action="/login" method="post"><label>Admin password<input type="password" name="password" autocomplete="current-password" required maxlength="256"></label><button class="btn primary">Sign in</button></form><p role="alert">%%message%%</p></main></html>`
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname,db=env.DB
 const fail=(s,status=400)=>new Response(s,{status,headers:{'Cache-Control':'no-store','Content-Type':'text/plain;charset=utf-8'}})
 const html=(body,status=200)=>new Response(body,{status,headers:pageHeaders})
 const login=(s='',status=200)=>html(loginPage.replace('%%message%%',s),status)
 const cookie=url.protocol==='https:'?'__Host-lab':'localLab'
 const redirect=(to,value,seconds)=>new Response(null,{status:303,headers:{Location:to,'Cache-Control':'no-store','Set-Cookie':cookie+'='+value+'; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds+(url.protocol==='https:'?'; Secure':'')}})
 const method=req.method
 if(!['/','/index.html','/admin','/login','/logout','/api/slots','/api/visits','/api/directory','/index-export'].includes(path))return fail('Not found',404)
 if(url.protocol!=='https:'&&url.hostname!=='127.0.0.1')return fail('Use HTTPS',403)
 if(method==='POST'){
 if(req.headers.get('origin')!==url.origin)return fail('Invalid origin',403)
 if(!['/login','/logout','/api/slots','/api/visits','/api/directory'].includes(path))return fail('Method not allowed',405)
 if(Number(req.headers.get('Content-Length'))>20000)return fail('Too large',413)
 }else if(method!=='GET'||['/login','/logout'].includes(path))return fail('Method not allowed',405)
 if(!db)return fail('Connect the DB binding and run schema.sql.',503)
 const query=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql)
 const now=Date.now()
 try{
 if(path==='/api/slots')return await appointments({query,path,url,req,now,env,fail})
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
 if(path==='/api/visits')return await appointments({query,path,url,req,now,env,fail})
 if(path==='/admin')return html(editor.replace('<style>',themeScript+'<style>').replace('%%css%%',()=>css))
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

const dayMs=86400000
const indiaDay=ms=>new Date(ms+19800000).toISOString().slice(0,10)
function payment(env,amount,receipt){
 if(amount&&qrHash&&env.PHONEPE_QR_SHA256===qrHash&&env.LAB_PAYEE?.trim())return {qr:qrImage,pn:env.LAB_PAYEE}
 const pa=env.LAB_UPI_ID,pn=env.LAB_PAYEE
 if(amount && env.PHONEPE_MOBILE==='9701096777')return {mobile:env.PHONEPE_MOBILE}
 if(!amount||!pa||!pn||!/^[-a-zA-Z0-9._]{2,128}@[A-Za-z0-9.-]{2,64}$/.test(pa)||!pn.trim()||pn.length>100)return null
 const params=new URLSearchParams({pa,pn,am:amount.toFixed(2),cu:'INR',tn:'LK '+receipt})
 return {pa,pn,params:params.toString().replaceAll('+','%20')}
}
async function appointments({query,path,url,req,now,env,fail}){
 const reply=data=>Response.json(data,{headers:{'Cache-Control':'private,no-store'}})
 const conflict=()=>fail('This slot or price changed. Refresh and choose again.',409)
 const today=indiaDay(now),last=indiaDay(now+60*dayMs)
 const minimum=now+15*60000
 const publicRoute=path==='/api/slots'
 if(req.method==='GET'){
  if(publicRoute){
   const rows=await query("SELECT s.start FROM visit_slots s WHERE s.enabled=1 AND s.start>? AND NOT EXISTS (SELECT 1 FROM visits v WHERE v.start=s.start AND state IN ('reserved','paid')) ORDER BY s.start LIMIT 6000",minimum).all()
   return reply({times:rows.results.map(r=>r.start),online:!!payment(env,1,'test')})
  }
  const day=url.searchParams.get('date')||today
  const start=Date.parse(day+'T00:00:00+05:30')
  if(!Number.isFinite(start)||indiaDay(start)!==day)return fail('Invalid date')
  const rows=await query('SELECT s.start,s.enabled,v.receipt,v.summary,v.amount,v.state FROM visit_slots s LEFT JOIN visits v ON s.start=v.start WHERE s.start>=? AND s.start<? ORDER BY s.start,v.created',start,start+dayMs).all()
  return reply({day,today,last,rows:rows.results,payee:payment(env,1,'check')?.mobile||payment(env,1,'check')?.pa||payment(env,1,'check')?.pn||null})
 }
 if(req.headers.get('content-type')!=='application/json')return fail('Expected JSON')
 let b
 try{b=await req.json()}catch{return fail('Invalid form')}
 if(!b||typeof b!=='object')return fail('Invalid form')
 const {start,receipt,action}=b
 const valid=Number.isSafeInteger(start)&&start>minimum&&start<now+61*dayMs&&start%60000===0
 if(publicRoute){
  const key=await digest('visits|'+(req.headers.get('CF-Connecting-IP')||'local')+Math.floor(now/600000))
  await query('DELETE FROM attempts WHERE expires<=?',now).run()
  const limit=await query('INSERT INTO attempts(ip,hits,expires) VALUES(?,1,?) ON CONFLICT(ip) DO UPDATE SET hits=hits+1 RETURNING hits',key,now+600000).first()
  if(limit.hits>10)return fail('Please call the lab or retry in ten minutes.',429)
  if(!/^[A-F0-9]{24}$/.test(String(receipt))||typeof receipt!=='string')return fail('Invalid reference')
  const result=row=>reply({...row,pay:row.state==='reserved'&&row.start>now?payment(env,row.amount,receipt):null})
  const old=await query('SELECT receipt,state,start,amount,summary FROM visits WHERE receipt=?',receipt).first()
  if(action==='status')return old?result(old):fail('Reference not found.',404)
  if(old)return conflict()
  if(!valid||b.consent!==true||!Array.isArray(b.ids)||!b.ids.length||b.ids.length>20)return fail('Check time, selection and consent.')
  const row=await query('SELECT version,content FROM directory WHERE id=1').first()
  if(!row)return conflict()
  const items=JSON.parse(row.content).items.filter(i=>b.ids.includes(i.id)&&i.status==='listed')
  const amount=items.reduce((n,i)=>n+i.price,0),summary=items.map(i=>i.name).join(' • ')
  if(items.length!==b.ids.length||amount!==b.amount||summary!==b.summary)return conflict()
  const saved=await query("INSERT OR IGNORE INTO visits(receipt,start,summary,amount,created,state,changed) SELECT ?,?,?,?,?,'reserved',? FROM visit_slots WHERE enabled=1 AND start=? AND (SELECT version FROM directory WHERE id=1)=?",receipt,start,summary,amount,now,now,start,row.version).run()
  return saved.meta.changes?result({receipt,start,summary,amount,state:'reserved'}):conflict()
 }
 if(action==='purge'){
  await query("DELETE FROM visits WHERE start<?",now-90*dayMs).run()
  await query('DELETE FROM visit_slots WHERE start<? AND NOT EXISTS(SELECT 1 FROM visits WHERE visits.start=visit_slots.start)',now-90*dayMs).run()
  return reply({ok:true})
 }
 if(action==='open'||action==='close'){
  if(!valid)return fail('Choose a time 15 minutes to 60 days ahead.')
  const r=await (action==='open'?query('INSERT INTO visit_slots(start) VALUES(?) ON CONFLICT(start) DO UPDATE SET enabled=1 WHERE enabled=0',start):query('UPDATE visit_slots SET enabled=0 WHERE start=? AND enabled=1 AND NOT EXISTS(SELECT 1 FROM visits WHERE start=? AND state IN (\'reserved\',\'paid\'))',start,start)).run()
  return r.meta.changes?reply({ok:true}):conflict()
 }
 const before=new Map([['paid','reserved'],['cancelled','reserved'],['refunded','paid']]).get(action)
 if(!before||typeof receipt!=='string')return fail('Check action')
 const r=await query('UPDATE visits SET state=?,changed=? WHERE receipt=? AND state=?',action,now,receipt,before).run()
 return r.meta.changes?reply({ok:true}):conflict()
}
