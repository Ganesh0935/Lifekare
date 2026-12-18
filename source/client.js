const $=id=>document.getElementById(id),selected=new Set()
const esc=s=>String(s).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';')
const money=v=>'₹'+v.toLocaleString('en-IN')
const types=$('categoryFilter')
let telugu=false
const t=(a,b)=>telugu?b:a
const words={'Home':'హోమ్','Tests & Prices':'పరీక్షలు, ధరలు','Packages':'ప్యాకేజీలు','Book Test':'బుకింగ్','Contact':'సంప్రదించండి','Plan a visit':'సందర్శన','Explore Tests':'పరీక్షలు చూడండి','Popular tests & prices':'పరీక్షలు, ధరలు','Checkup packages':'ఆరోగ్య ప్యాకేజీలు','Book by phone':'ఫోన్ ద్వారా బుక్ చేయండి','All categories':'అన్ని రకాలు','Working hours':'పని సమయాలు','Call us':'ఫోన్ చేయండి','Address':'చిరునామా','Choose tests':'పరీక్షలు ఎంచుకోండి','Find directions →':'దారి చూపండి →','Accurate testing.':'ఖచ్చితమైన పరీక్షలు.','Trusted results.':'నమ్మకమైన ఫలితాలు.','Visit our lab':'మా ల్యాబ్','Home collection':'ఇంటి వద్ద సేకరణ','Request a home visit':'ఇంటికి రావాలని కోరండి','Prices marked sample are estimates. Confirm rates and preparation before visiting.':'నమూనా ధరలు అంచనాలు మాత్రమే. ధరలు, సూచనల కోసం ముందుగా ఫోన్ చేయండి.','Book diagnostic tests at our laboratory or request convenient home sample collection in our service area.':'ల్యాబ్‌లో పరీక్షలు లేదా ఇంటి వద్ద నమూనా సేకరణ కోసం ఫోన్ చేయండి.','Call for a lab visit, home collection or report pickup. The lab confirms your time by phone. Do not send personal health information by email or WhatsApp.':'ల్యాబ్ సందర్శన, ఇంటి వద్ద నమూనా సేకరణ, రిపోర్టుల కోసం ఫోన్ చేయండి. వైద్య వివరాలు వాట్సాప్ లేదా ఈమెయిల్‌లో పంపవద్దు.'}
Object.assign(words,{'Book a test slot':'పరీక్షకు సమయం బుక్ చేయండి','1 · Choose a test or package':'1 · పరీక్ష లేదా ప్యాకేజీ ఎంచుకోండి','Select a test':'పరీక్ష ఎంచుకోండి','2 · Visit date':'2 · తేదీ','3 · Time in India':'3 · భారత కాలమానం','Reserve slot':'బుక్ చేయండి','Check booking or payment':'బుకింగ్ లేదా చెల్లింపు స్థితి','Private reference':'రహస్య బుకింగ్ నంబర్','Check status':'స్థితి చూడండి','I agree to the lab storing my selection, time, reference and payment status for this visit. I will save my private reference.':'నా పరీక్షల ఎంపిక, సమయం, బుకింగ్ నంబర్, చెల్లింపు స్థితి నిల్వ చేయడానికి అంగీకరిస్తున్నాను. నా బుకింగ్ నంబర్ భద్రపరుస్తాను.','Call to cancel, change a booking, ask about data deletion or arrange home collection. Keep medical details off WhatsApp.':'బుకింగ్ రద్దు, మార్పులు, వివరాల తొలగింపు లేదా ఇంటి వద్ద సేకరణ కోసం ఫోన్ చేయండి. వైద్య వివరాలను వాట్సాప్‌లో పంపవద్దు.'})
Object.assign(words,{'Prefer to book by phone?':'ఫోన్ ద్వారా బుక్ చేయాలా?','Confirm the test, price and time with reception.':'పరీక్ష, ధర, సమయం కోసం ల్యాబ్‌కు కాల్ చేయండి.','Call to book':'బుకింగ్ కోసం కాల్','Refresh slots':'సమయాలు చూడండి'})
Object.assign(words,{'Choose a visit date':'తేదీ ఎంచుకోండి','Request only means the lab must confirm your time.':'అభ్యర్థన సమయాన్ని ల్యాబ్ నిర్ధారించాలి.','Request a booking on WhatsApp':'వాట్సాప్ ద్వారా బుకింగ్ అభ్యర్థన','Preferred time (IST)':'కావలసిన సమయం (IST)','Visit type':'సందర్శన రకం','Patient name':'రోగి పేరు','Mobile number':'ఫోన్ నంబర్','Address (required for home collection)':'చిరునామా (ఇంటి వద్ద సేకరణకు అవసరం)','Review WhatsApp request':'అభ్యర్థన చూడండి','Review your request':'అభ్యర్థన చూడండి','Lab visit':'ల్యాబ్ సందర్శన','Choose tests and a date above. Reception will confirm the time and price. This request does not reserve a slot.':'పరీక్షలు, తేదీ ఎంచుకోండి. ల్యాబ్ సమయం, ధర నిర్ధారించిన తరువాతే బుకింగ్ పూర్తవుతుంది.'})
Object.assign(words,{'Open WhatsApp':'వాట్సాప్ తెరవండి',"Opening WhatsApp shares the details above with WhatsApp in a link that may appear in browser history, even before you tap Send. Only continue with the patient's permission. You can call instead.":'వాట్సాప్ తెరిస్తే పంపే ముందు కూడా పై వివరాలు లింక్ ద్వారా వాట్సాప్‌కు చేరతాయి. ఆ లింక్ బ్రౌజర్ చరిత్రలో ఉండవచ్చు. రోగి అనుమతితోనే కొనసాగండి. ఫోన్ కూడా చేయవచ్చు.','Check the recipient and tap Send in WhatsApp. The lab will confirm your booking.':'వాట్సాప్‌లో నంబర్ తనిఖీ చేసి పంపండి. ల్యాబ్ బుకింగ్ నిర్ధారిస్తుంది.'})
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
 $('total').textContent=chosen.length?t('Book visit ','అంచనా ')+money(chosen.reduce((s,i)=>s+i.price,0)):''
 $('total').hidden=!chosen.length;syncVisit(chosen)
}
const totalLink=document.createElement('a');totalLink.id='total';totalLink.href='#booking';totalLink.className='btn primary';document.body.append(totalLink)
document.addEventListener('click',e=>{const k=e.target.dataset.key;if(k){if(selected.has(k))selected.delete(k);else selected.add(k);draw()}})
$('lang').onclick=()=>{telugu=!telugu;document.documentElement.lang=telugu?'te':'en';$('lang').textContent=t('తెలుగు','English');for(const [n,v] of nodes)n.data=t(v,words[v]);dateOptions();draw()}
$('menuToggle').onclick=()=>$('mainNav').classList.toggle('open')
$('mainNav').onclick=()=>$('mainNav').classList.remove('open')
$('testSearch').oninput=draw;types.onchange=draw;$('year').textContent=new Date().getFullYear()
const fmtDay=n=>new Date(n+19800000).toISOString().slice(0,10)
const fmt=(n,opts)=>new Intl.DateTimeFormat(t('en-IN','te-IN'),{timeZone:'Asia/Kolkata',...opts}).format(n)
const hasRates=directory.items.some(i=>i.status==='listed')
let loading=false,unavailable=false
let times=[],busy=false,online=false
function syncVisit(items){
 const allowed=items.length>0&&items.length<=20&&items.every(i=>i.status==='listed')
 $('picks').replaceChildren()
 for(const i of items){
  const b=document.createElement('button')
  b.type='button';b.className='small-btn';b.dataset.key=i.id;b.textContent=i.name+' ×'
  $('picks').append(b)
 }
 const canReserve=allowed&&!$('time').disabled
 $('online').hidden=$('slotLabel').hidden=!canReserve
 $('consent').disabled=!canReserve
 $('time').required=canReserve
 const notes=[]
 if(loading)notes.push(t('Checking dates…','తేదీలు చూస్తున్నాం…'))
 else if(unavailable)notes.push(t('Could not load dates. Refresh or call to book.','తేదీలు రాలేదు. మళ్లీ ప్రయత్నించండి లేదా కాల్ చేయండి.'))
 else if(!times.length||($('date').value&&$('time').disabled))notes.push(t('Request a time by WhatsApp or phone. Reception will confirm availability.','వాట్సాప్ లేదా ఫోన్ ద్వారా సమయం కోరండి.'))
 else notes.push(t('Choose an available date, then a time (IST).','అందుబాటులో ఉన్న తేదీ, సమయం ఎంచుకోండి.'))
 if(!hasRates)notes.push(t('Prices are estimates.','ధరలు అంచనా మాత్రమే.'))
 else if(items.length&&!allowed)notes.push(t('For sample prices or large groups, use WhatsApp or call.','నమూనా పరీక్షలను తొలగించండి.'))
 $('availability').textContent=notes.join(' ')
 $('confirmSlot').disabled=busy||loading||!allowed||!$('time').value||$('time').disabled
 $('paymode').textContent=!times.length||!hasRates?'':online?t('Reserve first, then pay via PhonePe or at the lab.','బుక్ చేసిన తర్వాత PhonePe లేదా ల్యాబ్‌లో చెల్లించండి.'):t('Pay at the lab. Online payment is unavailable.','ల్యాబ్‌లో చెల్లించండి.')
}
const chosenItems=()=>directory.items.filter(i=>selected.has(i.id))
function hourOptions(keep=''){
 const day=times.filter(n=>fmtDay(n)===$('date').value)
 $('time').replaceChildren(new Option(t('Choose time','సమయం ఎంచుకోండి'),''),...day.map(n=>new Option(fmt(n,{timeStyle:'short'}),n)))
 $('time').disabled=!day.length||loading
 if(day.includes(Number(keep)))$('time').value=keep
 syncVisit(chosenItems())
}
const cal=$('calendar')
function dateOptions(){
 const today=Date.now(),dates=new Map()
 for(let i=0;i<=7;i++){
  const n=today+i*86400000
  dates.set(fmtDay(n),n)
 }
 for(const n of times)if(!dates.has(fmtDay(n)))dates.set(fmtDay(n),n)
 const date=$('date')
 if(!dates.has(date.value))date.value=''
 date.textContent=date.value?fmt(dates.get(date.value),{dateStyle:'medium'}):t('Choose date','తేదీ ఎంచుకోండి')
 $('range').textContent=fmt(today,{dateStyle:'medium'})+' – '+fmt(today+7*86400000,{dateStyle:'medium'})+' · IST'
 $('days').replaceChildren()
 let index=0
 for(const [key,n] of dates){
  if(index===8){
   const title=document.createElement('strong')
   title.textContent=t('Later openings','తదుపరి తేదీలు')
   $('days').append(title)
  }
  const button=document.createElement('button')
  button.type='button';button.value=key
  const count=times.filter(v=>fmtDay(v)===key).length
  button.className=count?'hasTime':''
  button.setAttribute('aria-pressed',String(date.value===key))
  const label=document.createElement('b'),tag=document.createElement('small')
  label.textContent=(index===0?t('Today','ఈ రోజు'):fmt(n,{weekday:'short'}))+' · '+fmt(n,{day:'numeric',month:'short'})
  tag.textContent=count&&hasRates?count+t(' open',' అందుబాటులో'):t('Request only','అభ్యర్థన మాత్రమే')
  button.append(label,tag)
  button.onclick=()=>{
   if(key!==date.value){$('wanted').value='';$('time').value=''}
   date.value=key;cal.close();dateOptions()
  }
  $('days').append(button);index++
 }
 hourOptions($('time').value)
}
$('date').onclick=()=>{dateOptions();cal.showModal()}
$('closeCal').onclick=()=>cal.close()
$('editRequest').onclick=()=>$('preview').close()
$('visitType').onchange=()=>{$('address').required=$('visitType').selectedIndex===1}
$('time').onchange=()=>{
 if($('time').value)$('wanted').value=new Date(Number($('time').value)+19800000).toISOString().slice(11,16)
 syncVisit(chosenItems())
}
$('enquiry').onsubmit=e=>{
 e.preventDefault()
 const items=chosenItems(),date=$('date').value,time=$('wanted').value
 const warn=s=>{$('requestError').textContent=s}
 warn('')
 if(!items.length)return warn(t('Select a test or package first.','పరీక్ష ఎంచుకోండి.'))
 if(!date)return $('date').click()
 if(!Number.isFinite(Date.parse(date+'T'+time+':00+05:30'))||Date.parse(date+'T'+time+':00+05:30')<=Date.now())return warn(t('Choose a future date and time in India.','భవిష్యత్తులో తేదీ, సమయం ఎంచుకోండి.'))
 const address=$('address').value.trim().replace(/\s+/g,' ')
 if(!$('patient').value.trim()||($('address').required&&!address))return warn('Check the name and address.')
 const message=['Hello, I would like to request a booking.',
 'Patient: '+$('patient').value.trim(),'Phone: '+$('mobile').value,'Visit: '+$('visitType').value,
 address?'Address: '+address:'','Tests / packages: '+items.map(i=>i.name).join(', '),
 'Preferred date: '+date.split('-').reverse().join('-'),'Preferred time: '+time+' IST',
 'Estimated total: '+money(items.reduce((sum,i)=>sum+i.price,0)),
 'Please confirm availability, price and preparation instructions.'].filter(Boolean).join('\n')
 $('draft').value=message
 $('preview').showModal()
}
$('openChat').onclick=()=>{
 const number=$('openChat').dataset.number
 const message=$('draft').value
 if(!/^91[0-9]{10}$/.test(number)||!message)return
 const target='https://wa.me/'+number+'?text='+encodeURIComponent(message)
 window.open(target,'_blank','noopener,noreferrer')
}
$('preview').onclose=()=>{$('draft').value=''}
async function slotApi(body){
 const r=await fetch('/api/slots',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 if(!r.ok)throw Error((await r.text()).slice(0,150))
 return r.json()
}
async function availability(){
 if(loading)return
 loading=true;unavailable=false
 $('reloadSlots').disabled=true
 $('time').disabled=true
 syncVisit(chosenItems())
 try{
  const out=await slotApi()
  if(!Array.isArray(out.times))throw Error()
  times=out.times;online=out.online
 }catch{times=[];online=false;unavailable=true}
 finally{loading=false;$('reloadSlots').disabled=false;dateOptions()}
}
$('reloadSlots').onclick=()=>{if(!hasRates)location.reload();else availability()}
function showTicket(r){
 const box=$('ticket')
 $('reserve').hidden=true;$('enquiry').hidden=true;box.hidden=false;$('ref').value=r.receipt
 const states={reserved:t('Slot reserved · payment unverified','స్లాట్ బుక్ అయింది · చెల్లింపు నిర్ధారణ కాలేదు'),paid:t('Paid · verified by lab','చెల్లింపు నిర్ధారించబడింది'),cancelled:'Cancelled',refunded:'Cancelled · refunded'}
 box.innerHTML='<h3>'+(!r.amount&&r.state==='reserved'?'Slot reserved':states[r.state])+'</h3><p>'+esc(fmt(r.start,{dateStyle:'full',timeStyle:'short'}))+' IST</p><p>'+esc(r.summary)+' · <b>'+money(r.amount)+'</b></p><p>'+t('Save this private reference','ఈ నంబర్ భద్రపరచండి')+'<br><strong>'+esc(r.receipt)+'</strong></p>'
 if(r.pay){
  const {mobile,pn,pa,params,qr}=r.pay
  box.innerHTML+='<h3>PhonePe · '+money(r.amount)+'</h3><p>'+t('If you already paid, do not pay again. Staff verify payments manually. Check the recipient in PhonePe before authorising.','ఇప్పటికే చెల్లిస్తే మళ్లీ చెల్లించవద్దు. పేరు తనిఖీ చేయండి. ల్యాబ్ చెల్లింపును నిర్ధారిస్తుంది.')+'</p>'
  if(qr){
   const img=new Image()
   img.alt='Lab PhonePe QR';img.src=qr;img.style='display:block;width:min(100%,300px);height:auto'
   box.append(img)
  }
  const info=document.createElement('p')
  info.textContent=mobile?'PhonePe → To Mobile Number → '+mobile:pn+(pa?' · '+pa:' · Scan this QR in PhonePe or save the image and select it in the scanner.')
  box.append(info)
  if(params){
   for(const [label,href] of [['Open PhonePe on Android','intent://pay?'+params+'#Intent;scheme=upi;package=com.phonepe.app;end'],['Open UPI app','upi://pay?'+params]]){
    const a=document.createElement('a');a.href=href;a.textContent=label;a.className='btn primary';box.append(a)
   }
  }
  for(const [label,value] of [['Copy number',mobile],['Copy amount',r.amount]]){
   if(!value)continue
   const b=document.createElement('button');b.className='small-btn';b.textContent=label;b.onclick=async()=>{try{await navigator.clipboard.writeText(String(value));b.textContent='Copied'}catch{b.textContent=String(value)}};box.append(b)
  }
  box.append(document.createElement('p'),'Keep your transaction ID. Call the lab with your booking reference for verification. Never share a PIN or OTP.')
 }else if(r.state==='reserved'&&r.amount)box.insertAdjacentHTML('beforeend','<div class="qr-off"><strong>PhonePe QR</strong>'+t('Online payment unavailable. Pay at the lab.','ఆన్‌లైన్ చెల్లింపు అందుబాటులో లేదు. ల్యాబ్‌లో చెల్లించండి.')+'</div>')
 const again=document.createElement('button');again.className='small-btn';again.textContent='Start another booking'
 again.onclick=()=>location.reload();box.append(document.createElement('br'),again)
 box.scrollIntoView({block:'center'})
}
$('reserve').onsubmit=async e=>{
 e.preventDefault()
 if(busy)return
 const items=chosenItems(),receipt=crypto.randomUUID().replaceAll('-','').slice(0,24).toUpperCase()
 const body={start:Number($('time').value),ids:items.map(i=>i.id),summary:items.map(i=>i.name).join(' • '),amount:items.reduce((s,i)=>s+i.price,0),consent:$('consent').checked,receipt}
 busy=true;syncVisit(items);$('visitError').textContent='';$('ref').value=receipt
 try{showTicket(await slotApi(body))}
 catch(err){$('visitError').textContent=err.message+' Check reference '+receipt+' before retrying.';await availability()}
 finally{busy=false;syncVisit(chosenItems())}
}
$('check').onsubmit=async e=>{
 e.preventDefault();$('visitError').textContent='';$('ticket').hidden=true
 try{showTicket(await slotApi({action:'status',receipt:$('ref').value.trim().toUpperCase()}))}
 catch(err){$('visitError').textContent=err.message;$('reserve').hidden=false;$('enquiry').hidden=false}
}
$('pick').onchange=e=>{if(e.target.value)selected.add(e.target.value);e.target.value='';draw()}
for(const i of directory.items)$('pick').add(new Option(i.name+' · '+money(i.price)+(i.status==='sample'?' (sample)':''),i.id))

new IntersectionObserver(([e])=>{$('total').style.visibility=e.isIntersecting?'hidden':'visible'}).observe($('booking'))

draw();availability()
