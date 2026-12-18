import fs from 'node:fs'
const read=f=>fs.readFileSync('source/'+f,'utf8')
const entries={initial:JSON.parse(read('data.json')),css:read('styles.css'),client:read('client.js'),editor:read('admin.html'),template:read('page.html')}
const code=Object.entries(entries).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';').join('\n')+'\n'+read('handler.js')
fs.mkdirSync('public',{recursive:true})
fs.writeFileSync('public/_worker.js',code)
const mod=await import('data:text/javascript;base64,'+Buffer.from(code+'\nexport {render,initial}').toString('base64'))
fs.writeFileSync('public/index.html',mod.render(mod.initial,false))
console.log('Built public page and server')
