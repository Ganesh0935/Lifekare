import http from 'node:http'
import {localDB} from './db.mjs'
import site from '../public/_worker.js'
const env={DB:localDB('local.sqlite'),ADMIN_PASSWORD:crypto.randomUUID()}
const origin='http://127.0.0.1:8787'
http.createServer(async(req,res)=>{
 try{
 if(req.headers.host!=='127.0.0.1:8787'){res.writeHead(403).end();return}
 const parts=[]
 for await(const chunk of req)parts.push(chunk)
 const request=new Request(origin+req.url,{method:req.method,headers:req.headers,body:parts.length?Buffer.concat(parts):undefined})
 const result=await site.fetch(request,env)
 res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()))
 }catch{res.writeHead(400).end()}
}).listen(8787,'127.0.0.1',()=>console.log('Visitors',origin,'\nAdmin',origin+'/admin','\nTemporary local password',env.ADMIN_PASSWORD))
