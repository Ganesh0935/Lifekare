const $=id=>document.getElementById(id),selected=new Set()
const esc=s=>String(s).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
const money=v=>'₹'+v.toLocaleString('en-IN')
const types=$('categoryFilter')
let telugu=false
const t=(a,b)=>telugu?b:a
const words={'Home':'హోమ్','Tests & Prices':'పరీక్షలు, ధరలు','Packages':'ప్యాకేజీలు','Book Test':'బుకింగ్','Contact':'సంప్రదించండి','Plan a visit':'సందర్శన','Explore Tests':'పరీక్షలు చూడండి','Popular tests & prices':'పరీక్షలు, ధరలు','Checkup packages':'ఆరోగ్య ప్యాకేజీలు','Book by phone':'ఫోన్ ద్వారా బుక్ చేయండి','All categories':'అన్ని రకాలు','Working hours':'పని సమయాలు','Call us':'ఫోన్ చేయండి','Address':'చిరునామా','Choose tests':'పరీక్షలు ఎంచుకోండి','Find directions →':'దారి చూపండి →','Accurate testing.':'ఖచ్చితమైన పరీక్షలు.','Trusted results.':'నమ్మకమైన ఫలితాలు.','Visit our lab':'మా ల్యాబ్','Home collection':'ఇంటి వద్ద సేకరణ','Request a home visit':'ఇంటికి రావాలని కోరండి','Prices marked sample are estimates. Confirm rates and preparation before visiting.':'నమూనా ధరలు అంచనాలు మాత్రమే. ధరలు, సూచనల కోసం ముందుగా ఫోన్ చేయండి.','Book diagnostic tests at our laboratory or request convenient home sample collection in our service area.':'ల్యాబ్‌లో పరీక్షలు లేదా ఇంటి వద్ద నమూనా సేకరణ కోసం ఫోన్ చేయండి.','Call for a lab visit, home collection or report pickup. The lab confirms your time by phone. Do not send personal health information by email or WhatsApp.':'ల్యాబ్ సందర్శన, ఇంటి వద్ద నమూనా సేకరణ, రిపోర్టుల కోసం ఫోన్ చేయండి. వైద్య వివరాలు వాట్సాప్ లేదా ఈమెయిల్‌లో పంపవద్దు.'}
const nodes=[],walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
while(walk.nextNode()){const n=walk.currentNode;if(Object.hasOwn(words,n.data.trim())) nodes.push([n,n.data.trim()])}
for(const cat of new Set(directory.items.filter(i=>i.kind==='test').map(i=>i.category)))types.add(new Option(cat,cat))
function draw(){
 const q=$('testSearch').value.toLowerCase().trim()
 const cards=i=>'<article class="test-card"><span class="tag">'+esc(i.category)+'</span><h3>'+esc(i.name)+'</h3><p>'+esc(i.desc)+'</p><div class="test-card-bottom"><span class="price">'+money(i.price)+'</span>'+(i.status==='sample'?'<span class="sample">'+t('Sample','నమూనా')+'</span>':'')+'<button class="small-btn" data-key="'+esc(i.id)+'">'+(selected.has(i.id)?t('Remove','తొలగించు'):t('Add to estimate','ఎంచుకోండి'))+'</button></div></article>'
 $('testGrid').innerHTML=directory.items.filter(i=>i.kind==='test'&&(types.selectedIndex===0||types.value===i.category)&&(i.name+' '+i.category).toLowerCase().includes(q)).map(cards).join('')||'<p>'+t('No matching tests','పరీక్షలు లేవు')+'</p>'
 $('packageGrid').innerHTML=directory.items.filter(i=>i.kind==='package').map(cards).join('')||'<p>Call for package availability.</p>'
 const chosen=directory.items.filter(i=>selected.has(i.id))
 $('selected').textContent=chosen.length?chosen.map(i=>i.name).join(', ')+' · '+t('Estimate ','అంచనా ')+money(chosen.reduce((s,i)=>s+i.price,0)):''
 $('total').textContent=chosen.length?t('View estimate ','అంచనా ')+money(chosen.reduce((s,i)=>s+i.price,0)):''
 $('total').hidden=!chosen.length
}
const totalLink=document.createElement('a');totalLink.id='total';totalLink.href='#booking';totalLink.className='btn primary';document.body.append(totalLink)
document.addEventListener('click',e=>{const k=e.target.dataset.key;if(k){if(selected.has(k))selected.delete(k);else selected.add(k);draw()}})
$('lang').onclick=()=>{telugu=!telugu;document.documentElement.lang=telugu?'te':'en';$('lang').textContent=t('తెలుగు','English');for(const [n,v] of nodes)n.data=t(v,words[v]);draw()}
$('menuToggle').onclick=()=>$('mainNav').classList.toggle('open')
$('mainNav').onclick=()=>$('mainNav').classList.remove('open')
$('testSearch').oninput=draw;types.onchange=draw;$('year').textContent=new Date().getFullYear();draw()
