import fs from 'node:fs'
const read=f=>fs.readFileSync('source/'+f,'utf8')
const entries={initial:JSON.parse(read('data.json')),css:read('styles.css'),client:read('client.js'),editor:read('admin.html'),template:read('page.html')}
// The Worker and exported page both use the same locally bundled logo.
const logo=fs.readFileSync('source/logo.png')
if(logo.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||logo.length>300000)
 throw Error('Use a valid PNG of 300 KB or less for source/logo.png')
entries.template=entries.template.replaceAll('%%brandImage%%','data:image/png;base64,'+logo.toString('base64'))
const file='source/phonepe.png'
if(fs.existsSync(file)){
 const buf=fs.readFileSync(file)
 if(buf.length>300000||buf.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('Supply a PNG up to 300 KB')
 entries.qrImage='data:image/png;base64,'+buf.toString('base64')
 entries.qrHash=(await import('node:crypto')).createHash('sha256').update(buf).digest('hex')
 console.log('Verify QR before setting PHONEPE_QR_SHA256:',entries.qrHash)
}else{entries.qrHash='';entries.qrImage=''}
const code=Object.entries(entries).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('\n')+'\n'+read('handler.js')
fs.mkdirSync('public',{recursive:true})
fs.writeFileSync('public/_worker.js',code)
const mod=await import('data:text/javascript;base64,'+Buffer.from(code+'\nexport {render,initial}').toString('base64'))
fs.writeFileSync('public/index.html',mod.render(mod.initial,false))
console.log('Built public page and server')
