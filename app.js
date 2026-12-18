const $=s=>document.querySelector(s),view=$('#view'),modal=$('dialog'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
money=x=>x==null?'—':'₹'+x.toLocaleString('en-IN',{maximumFractionDigits:2}),pct=x=>x==null?'—':(100*x).toFixed(1)+'%',ratio=(a,b)=>b?a/b:null,
months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),pad=n=>String(n).padStart(2,'0'),iso=d=>d.toISOString().slice(0,10),today=iso(new Date(Date.now()+19800000)),shift=(d,n)=>iso(new Date(+new Date(d)+n*86400000)),days=(a,b)=>(Date.parse(b)-Date.parse(a))/86400000,fmt=d=>d.slice(8)+' '+months[+d.slice(5,7)-1]+' '+d.slice(0,4),
key='bella-dream-v1',editsKey='bella-dream-edits-v1',green='#12695b',gold='#d39951',purple='#8870b1',pages=['Overview','Calendar','Bookings','Revenue','Insights','Compare','Quality'],
icons=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M3 5h18v16H3zM7 3v5M17 3v5M3 11h18','M5 3h14v18H5zM9 8h6M9 12h6M9 16h4','M6 4h13M6 9h13M7 4c11 0 11 10 0 10l8 7','M3 20V9m6 11V4m6 16v-7m6 7V7','M3 7h18l-4-4M21 17H3l4 4','M12 2l9 4v6q0 6-9 10Q3 18 3 12V6zM8 12l3 3 5-6']
let local=JSON.parse(localStorage.getItem(key)||'[]'),edits=JSON.parse(localStorage.getItem(editsKey)||'{}'),all,years,page=0,year='',month='',source='',cal=today.slice(0,7),annual=false,q='',sort='Newest',statusFilter='',rows,from='',to='',metric='Revenue',minRent='',maxRent=''
function resetFilters(){year=month=source=from=to='';render()}
function prepare(){
 all=[...inventory.map(d=>edits[d.id]?{...d,...edits[d.id],edited:true}:d),...local].map(d=>{
 let n=days(d.start,d.end),sv=d.source==='StayVista',rate=d.rate??(sv?30:d.start>='2026-12-01'?10:0),fee=d.rent==null?null:d.rent*rate/100
 return {...d,n,rate,sv,fee,net:d.rent==null?null:d.rent-fee,status:d.end<=today?'Completed':d.start>today?'Upcoming':'In house',dates:Array.from({length:n},(_,i)=>shift(d.start,i))}
 }).sort((a,b)=>b.start.localeCompare(a.start))
 years=[...new Set(all.flatMap(d=>[d.start.slice(0,4),shift(d.end,-1).slice(0,4)]))].sort()
}
const sum=(a,f)=>a.reduce((s,d)=>s+f(d),0),ym=(y,m)=>y+'-'+pad(m),next=m=>iso(new Date(Date.UTC(+m.slice(0,4),+m.slice(5),1))),inSource=d=>!source||source===d.source,
select=(a,v,change,label)=>`<select aria-label="${label}" onchange="${change}">${a.map(x=>`<option ${x===v?'selected':''}>${x}</option>`).join('')}</select>`,
dot=(name,c)=>`<span><i class="dot" style="background:${c}"></i>${name}</span>`,item=(k,v)=>`<div class="line item"><span>${k}</span><b>${v??'—'}</b></div>`,panel=(title,html)=>`<article><h2>${title}</h2>${html}</article>`,
card=(title,val,hint)=>`<article><div class="muted">${title}</div><div class="num">${val}</div><div class="muted">${hint}</div></article>`,
tag=d=>`<span class="badge ${d.sv?'sv':d.rate?'har':''}">${d.source}${!d.sv&&d.rate?' · '+d.rate+'%':''}</span>`
function limits(y=year,m=month){
 let a=from|| (y||years[0])+'-'+(m||'01')+'-01',b=to?shift(to,1):m?next(a.slice(0,7)):(+(y||years.at(-1))+1)+'-01-01'
 return [a<'2024-03-01'?'2024-03-01':a,b]
}
function stats(a,b){
 let list=all.filter(d=>inSource(d)&&d.start>=a&&d.start<b),paid=list.filter(d=>d.rent!=null),gross=sum(paid,d=>d.rent),sv=sum(paid,d=>d.sv?d.fee:0),h=sum(paid,d=>d.sv?0:d.fee),net=gross-sv-h,nights=new Set(all.filter(inSource).flatMap(d=>d.dates).filter(x=>x>=a&&x<b)),length=Math.max(0,days(a,b)),unknown=a<'2026-10-01'&&b>'2026-09-01'
 return {list,paid,gross,sv,h,net,nights,length,unknown,occ:unknown?null:ratio(nights.size,length),adr:ratio(gross,sum(paid,d=>d.n))}
}
function go(i){page=i;render();scrollTo(0,0)}
function render(){
 $('nav').innerHTML=pages.map((x,i)=>`<button class="${i===page?'active':''}" onclick="go(${i})"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg>${x}</button>`).join('')
 $('h1').textContent=['Overview','Stay calendar','All bookings','Revenue','Guest insights','Yearly trends','Data quality'][page]
 $('#filters').innerHTML=[1,5,6].includes(page)?'':select(['All years',...years],year||'All years',"year=+this.value?this.value:'';month=from=to='';render()", 'Year')+(year?select(['All months',...months],months[+month-1]||'All months',"month=this.selectedIndex?pad(this.selectedIndex):'';from=to='';render()",'Month'):'')+select(['All sources','Direct','StayVista'],source||'All sources',"source=this.selectedIndex?this.value:'';render()", 'Source')+`<button onclick="range()">${from?fmt(from)+' – '+fmt(to):'Custom dates'}</button>`+((year||source||from)?'<button onclick="resetFilters()">Reset</button>':'')
 let [a,b]=limits(),s=stats(a,b)
 view.innerHTML=[overview,calendar,bookings,revenue,insights,compare,quality][page](s,a,b)
 if(page===2)list()
 if(page===3)simulate(10)
 if(![1,6].includes(page))view.insertAdjacentHTML('beforeend','<p>Rent and bookings follow check-in dates, including future reservations. Occupancy counts unique booked nights through the day before checkout. Coverage starts March 2024. September 2026 is unconfirmed, so the overview excludes that month from occupancy. Other views leave affected rates blank. Earnings are after commission, before taxes, TDS and expenses. Missing rents are excluded.</p>')
}
function show(html){$('#content').innerHTML=html;modal.showModal()}
function range(){
 show('<h2>Custom dates</h2><form id="period"><label>From<input type="date" required min="2024-03-01" value="'+from+'"></label><label>Through<input type="date" required value="'+to+'"></label><button class="primary">Apply</button></form>')
 $('#period').onsubmit=e=>{e.preventDefault();let [a,b]=e.target.elements;if(b.value<a.value)return alert('Choose an end date on or after the start.');from=a.value;to=b.value;year=month='';modal.close();render()}
}
function mix(s){
 let a=100*(s.net/s.gross||0),b=a+100*(s.sv/s.gross||0)
 return panel('Revenue split',`<div class="ring" style="background:${s.gross?'conic-gradient('+green+' '+a+'%,'+gold+' 0 '+b+'%,'+purple+' 0)':'#eee'}"><div>${pct(ratio(s.net,s.gross))}<small>RETAINED</small></div></div>`+item(dot('Bella Dream',green),money(s.net))+item(dot('StayVista',gold),money(s.sv))+item(dot('Harshul',purple),money(s.h)))
}
function chart(a,b){
 let data=[],multi=a.slice(0,4)!==shift(b,-1).slice(0,4)
 for(let x=a;x<b;){
 let end=multi?(+x.slice(0,4)+1)+'-01-01':next(x.slice(0,7)),s=stats(x,end>b?b:end),v=metric==='Revenue'?s.gross:metric==='Occupancy'?s.occ:s.list.length
 data.push({x,v,label:multi?x.slice(0,4):months[+x.slice(5,7)-1],part:metric==='Revenue'?s.sv+s.h:0});x=end}
 let max=Math.max(1,...data.map(d=>d.v)),display=v=>metric==='Revenue'?money(v):metric==='Occupancy'?pct(v):v
 return '<article><div class="line"><h2>'+metric+' trend</h2>'+select(['Revenue','Occupancy','Bookings'],metric,'metric=this.value;render()','Trend')+'</div><p>'+(metric==='Revenue'?dot('Owner',green)+' &nbsp; '+dot('Commissions',gold)+' · ':'')+'Peak '+display(data.length?data.reduce((a,d)=>d.v!=null&&(a==null||d.v>a)?d.v:a,null):null)+'</p><div class="plot">'+data.map(d=>`<button class="bar" aria-label="${d.label} ${display(d.v)}" data-tip="${display(d.v)}" onclick="from=to='';year='${d.x.slice(0,4)}';month='${multi?'':d.x.slice(5,7)}';render()"><i style="height:${100*d.part/max}%;background:${gold}"></i><i style="height:${100*(d.v-d.part)/max}%;background:${green}"></i><span>${d.label}${d.v==null?' ?':''}</span></button>`).join('')+'</div><p>Select a bar to open the full period.</p></article>'
}
function overview(s,a,b){
 return '<div class="cards">'+card('Gross revenue',money(s.gross),s.paid.length+' priced bookings')+card('Bella Dream earnings',money(s.net),pct(ratio(s.net,s.gross))+' retained')+card('Bookings',s.list.length,s.nights.size+' unique nights')+card('Occupancy',pct(s.unknown?ratio([...s.nights].filter(x=>!x.startsWith('2026-09')).length,s.length-days(a>'2026-09-01'?a:'2026-09-01',b<'2026-10-01'?b:'2026-10-01')):s.occ),s.unknown?'Excludes Sep 2026':s.length+' calendar nights')+'</div><div class="split">'+chart(a,b)+mix(s)+'</div>'+panel('Latest check-ins',table(s.list.slice(0,5))+'<br><button onclick="go(2)">View all bookings →</button>')
}
function table(a){
 return !a.length?'<p>No bookings in this selection.</p>':'<div class="row muted head"><span>Guest</span><span>Check-in</span><span>Source</span><span>Nights</span><span>Rent</span><span>Owner</span><span></span></div>'+a.map(d=>`<div class="row" role="button" tabindex="0" onclick="detail(${d.id})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();detail(${d.id})}"><b>${esc(d.name)}</b><span>${fmt(d.start)}</span><span>${tag(d)}</span><span>${d.n}</span><span>${money(d.rent)}</span><span>${money(d.net)}</span><button type="button" class="row-edit" onclick="event.stopPropagation();add(${d.id})">Edit</button></div>`).join('')
}
function detail(id){
 let d=all.find(x=>x.id===id)
 show('<h2>'+esc(d.name)+'</h2>'+tag(d)+' · '+d.status+(d.edited?' · Edited':'')+`<div class="tools" style="margin:12px 0 8px"><button class="primary" onclick="add(${id})">Edit booking</button>${d.local?`<button onclick="removeLocal(${id})">Remove</button>`:''}${d.edited?`<button onclick="resetEdit(${id})">Reset to original</button>`:''}</div>`+item('Check-in',fmt(d.start))+item('Checkout',fmt(d.end))+item('Nights',d.n)+item('Guests',esc(d.guests)||'—')+item('Contact',esc(d.phone)||'—')+item('Booking ID',esc(d.ref)||'BD-'+d.id)+item('Rent',money(d.rent))+item('Nightly rate',money(d.rent==null?null:d.rent/d.n))+item('Advance entry',typeof d.advance==='number'?money(d.advance):esc(d.advance??'—'))+item('Rent less numeric advance',money(typeof d.advance==='number'&&d.rent!=null?d.rent-d.advance:null))+item((d.sv?'StayVista':'Harshul')+' · '+d.rate+'%',money(d.fee))+item('Owner',money(d.net))+'<p>'+esc(d.row)+' '+esc(d.monthly)+'</p>'+d.notes.map(n=>'<p class="warn">'+esc(n)+'</p>').join(''))
}
function calendar(){
 let y=cal.slice(0,4),m=cal.slice(5),a=cal+'-01',b=next(cal),list=all.filter(d=>d.start<b&&d.end>a),busy=x=>list.filter(d=>d.start<=x&&d.end>x)
 let html='<div class="tools"><button onclick="move(-1)">‹</button>'+select(months,months[+m-1],"cal=cal.slice(0,5)+pad(this.selectedIndex+1);annual=false;render()", 'Calendar month')+select([...new Set([...years,y,today.slice(0,4)])].sort(),y,'cal=this.value+cal.slice(4);render()','Calendar year')+'<button onclick="move(1)">›</button><button onclick="cal=today.slice(0,7);annual=false;render()">Today</button><button onclick="annual=!annual;render()">'+(annual?'Month':'Year')+' view</button></div>'
 if(annual)return html+'<p>Green marks booked nights. September 2026 coverage is unknown.</p><div class="cards">'+months.map((name,i)=>{
 let c=ym(y,i+1),start=c+'-01',end=next(c),ns=new Set(all.flatMap(d=>d.dates).filter(x=>x.startsWith(c)))
 return `<button class="mini" onclick="cal='${c}';annual=false;render()">${name} · ${c==='2026-09'||c<'2024-03'?'?':ns.size+' nights'}<div class="cal">${'<i style="visibility:hidden"></i>'.repeat((new Date(start).getUTCDay()+6)%7)+Array.from({length:days(start,end)},(_,j)=>'<i class="'+(ns.has(shift(start,j))?'busy':'')+'"></i>').join('')}</div></button>`
 }).join('')+'</div>'
 let dates=Array.from({length:days(a,b)},(_,j)=>shift(a,j)),n=dates.filter(x=>busy(x).length).length
 return html+panel(months[+m-1]+' '+y,'<p>'+n+' booked nights · '+money(sum(list.filter(d=>d.start>=a),d=>d.rent||0))+' known check-in rent</p><div class="tools"><span class="badge">Direct</span><span class="badge sv">StayVista</span><span class="badge har">Direct · Harshul</span></div>'+(cal==='2026-09'||cal<'2024-03'?'<p class="warn">Incomplete coverage. Blank dates are unverified.</p>':'')+'<div class="cal">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>'<b>'+d+'</b>').join('')+'<span></span>'.repeat((new Date(a).getUTCDay()+6)%7)+dates.map((x,i)=>{
 let r=busy(x),d=r[0]
 return `<button class="day ${x===today?'today':''} ${d?'badge '+(d.sv?'sv':d.rate?'har':''):''}" onclick="${r.length>1?'conflict()':d?'detail('+d.id+')':"add(null,'"+x+"')"}">${i+1}${r.map(z=>'<em>'+esc(z.name)+'</em>').join('')}</button>`
 }).join('')+'</div><p>Choose a stay for details or an empty night to add a booking. Checkout is excluded.</p>')+panel('Stays this month',table(list))
}
function conflict(){show('<h2>Overlapping records</h2>'+table(all.filter(d=>d.notes.some(x=>x.startsWith('Overlapping')))))}
function move(n){cal=iso(new Date(Date.UTC(+cal.slice(0,4),+cal.slice(5)-1+n*(annual?12:1),1))).slice(0,7);render()}
function bookings(){
 let editCount=Object.keys(edits).length
 return '<article><div class="tools"><input placeholder="Guest, ID or phone" value="'+esc(q)+'" oninput="q=this.value;list()">'+select(['Newest','Oldest','Highest rent','Most nights','Most guests'],sort,'sort=this.value;list()','Order')+select(['All stays','Upcoming','Completed','In house','Local','Edited'],statusFilter||'All stays',"statusFilter=this.selectedIndex?this.value:'';list()", 'Status')+'<input type="number" style="width:114px" placeholder="Min rent" value="'+minRent+'" oninput="minRent=this.value;list()"><input type="number" style="width:114px" placeholder="Max rent" value="'+maxRent+'" oninput="maxRent=this.value;list()"><button onclick="csv()">Export CSV</button></div><div id="results"></div></article>'+panel('Local bookings & edits','<p>New entries and booking edits stay in this browser. Back them up before clearing site data. Restore a backup on another device to copy them there.</p><button onclick="backup()">Back up '+local.length+' new'+(editCount?' · '+editCount+' edited':'')+'</button><label>Restore JSON backup<input type="file" accept=".json" onchange="restore(this.files[0])"></label>')
}
function list(){
 rows=stats(...limits()).list.filter(d=>[d.name,d.ref,d.phone,'BD-'+d.id].join(' ').toLowerCase().includes(q.toLowerCase())&&(!statusFilter||d.status===statusFilter||statusFilter==='Local'&&d.local||statusFilter==='Edited'&&d.edited)&&(!minRent||d.rent!=null&&d.rent>=+minRent)&&(!maxRent||d.rent!=null&&d.rent<=+maxRent))
 if(sort==='Oldest')rows.reverse()
 if(sort==='Highest rent')rows.sort((a,b)=>b.rent-a.rent)
 if(sort==='Most nights')rows.sort((a,b)=>b.n-a.n)
 if(sort==='Most guests')rows.sort((a,b)=>guestCount(b)-guestCount(a))
 $('#results').innerHTML='<p>'+rows.length+' bookings · '+money(sum(rows,d=>d.rent||0))+' known rent · '+money(sum(rows,d=>d.net||0))+' owner</p>'+table(rows)
}
function download(file,str){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([str]));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function csv(){
 let keys=['name','ref','phone','source','start','end','guests','n','rent','advance','rate','fee','net','row']
 download('bella-bookings.csv','\ufeff'+[keys,...rows.map(d=>keys.map(k=>d[k]))].map(r=>r.map(x=>'"'+String(x??'').replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n'))
}
function backup(){download('bella-local.json',JSON.stringify(Object.keys(edits).length?{local,edits}:local,null,2))}
function validate(d,records,allowOverlap=false){
 if(typeof d.name!=='string'||!d.name.trim()||![d.start,d.end].every(x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&iso(new Date(x))===x)||d.start<'2024-03-01'||d.end<=d.start||days(d.start,d.end)>3660)throw Error('Check guest name and stay dates.')
 if(!allowOverlap&&records.some(x=>x.start<d.end&&x.end>d.start))throw Error('This stay overlaps another booking.')
 if(!['Direct','StayVista'].includes(d.source)||!Number.isFinite(d.rate)||d.rate<0||d.rate>100)throw Error('Check booking source and commission %.')
 if(![d.rent].every(x=>x===null||Number.isFinite(x)&&x>=0))throw Error('Check total rent.')
 if(!(d.advance===null||typeof d.advance==='string'||Number.isFinite(d.advance)&&d.advance>=0))throw Error('Check advance amount.')
 if(typeof d.advance==='number'&&d.rent!=null&&d.advance>d.rent)throw Error('Advance cannot exceed total rent.')
}
function save(data){
 localStorage.setItem(key,JSON.stringify(data));local=data;prepare();modal.close();render()
}
function saveEdits(data){
 localStorage.setItem(editsKey,JSON.stringify(data));edits=data;prepare();modal.close();render()
}
async function restore(file){
 if(!file)return
 try{
 let copy=[...local],editsCopy={...edits},raw=JSON.parse(await file.text())
 let data=Array.isArray(raw)?raw:raw&&typeof raw==='object'&&Array.isArray(raw.local)?raw.local:null
 if(!data)throw Error('Use a Bella Dream backup.')
 for(let d of data){
 if(typeof d.start!=='string'||typeof d.end!=='string'||!Number.isSafeInteger(d.id)||d.id<1000||d.local!==true||!['Direct','StayVista'].includes(d.source)||!Array.isArray(d.notes))throw Error('Invalid entry.')
 let existing=copy.find(x=>x.id===d.id)
 if(existing&&JSON.stringify(existing)===JSON.stringify(d))continue
 if(existing)throw Error('A local entry with that ID differs.')
 validate({...d,rate:d.rate??(d.source==='StayVista'?30:d.start>='2026-12-01'?10:0)},[...inventory,...copy]);copy.push(d)
 }
 if(!Array.isArray(raw)&&raw.edits&&typeof raw.edits==='object'){
  for(let [k,ed] of Object.entries(raw.edits)){
   let orig=inventory.find(x=>String(x.id)===k)
   if(!orig)throw Error('Invalid edited booking ID.')
   validate(ed,[],true)
   editsCopy[k]=ed
  }
 }
 localStorage.setItem(key,JSON.stringify(copy));local=copy
 localStorage.setItem(editsKey,JSON.stringify(editsCopy));edits=editsCopy
 prepare();modal.close();render();alert('Backup restored.')
 }catch(e){alert(e.message)}
}
function removeLocal(id){if(confirm('Remove this local booking?'))save(local.filter(d=>d.id!==id))}
function resetEdit(id){if(confirm('Reset this booking to original workbook values?')){let next={...edits};delete next[id];saveEdits(next)}}
function add(id,start=today){
 let orig=id!=null?all.find(x=>x.id===id):null
 let d=orig||{start,end:shift(start,1),source:'Direct',rate:start>='2026-12-01'?10:0}
 let field=(k,label,type='text',attrs='')=>`<label>${label}<input name="${k}" type="${type}" ${attrs} value="${esc(d[k])}"></label>`
 show('<h2>'+(orig?'Edit':'Add')+' booking</h2><p>Saved on this browser only. Backups are in Bookings.</p><form id="entry">'+field('name','Guest name','text','required')+'<div class="pair"><label>Source<select name="source"><option value="Direct" '+(d.source==='StayVista'?'':'selected')+'>Direct</option><option value="StayVista" '+(d.source==='StayVista'?'selected':'')+'>StayVista</option></select></label>'+field('rate','Commission (%)','number','min="0" max="100" step=".1" required')+field('start','Check-in','date','required min="2024-03-01"')+field('end','Checkout','date','required')+field('phone','Phone','tel')+field('guests','Guests','text')+field('ref','Booking ID','text')+field('rent','Total rent (₹)','number','min="0" step=".01"')+field('advance','Advance (₹ or note)','text','inputmode="decimal" placeholder="e.g. 5000 or 5000 online"')+'</div><p id="error"></p><button class="primary">Save booking</button></form>')
 let f=$('#entry')
 f.elements.source.onchange=()=>{f.elements.rate.value=f.elements.source.value==='StayVista'?30:f.elements.start.value>='2026-12-01'?10:0}
 f.elements.start.onchange=e=>{let x=e.target.value;if(!x)return;if(!orig&&f.elements.source.value==='Direct')f.elements.rate.value=x>='2026-12-01'?10:0;if(f.elements.end.value<=x)f.elements.end.value=shift(x,1)}
 f.onsubmit=e=>{
 e.preventDefault()
 try{
 let x=Object.fromEntries(new FormData(f))
 for(let k of ['name','phone','guests','ref'])x[k]=x[k].trim()
 x.rent=x.rent===''?null:+x.rent
 x.rate=x.rate===''?0:+x.rate
 let adv=x.advance.trim()
 x.advance=adv===''?null:/^-?\d+(\.\d+)?$/.test(adv)?+adv:adv
 let datesChanged=!orig||x.start!==orig.start||x.end!==orig.end
 validate(x,all.filter(z=>z.id!==id),!datesChanged)
 if(orig&&!orig.local){
  saveEdits({...edits,[id]:{name:x.name,source:x.source,start:x.start,end:x.end,phone:x.phone,guests:x.guests,ref:x.ref,rent:x.rent,advance:x.advance,rate:x.rate}})
 }else{
  Object.assign(x,{id:id||Date.now(),row:'Local booking',notes:[],local:true})
  if(!orig){cal=x.start.slice(0,7);annual=false;year=month=source=q=from=to=statusFilter=minRent=maxRent=''}
  save([...local.filter(z=>z.id!==id),x])
  if(!orig)go(1)
 }
 }catch(e){$('#error').textContent=e.message}
 }
}
function revenue(s,a,b){
 let rent=sv=>sum(s.paid,d=>d.sv===sv?d.rent:0)
 return '<div class="cards">'+card('Bella Dream',money(s.net),'After commission')+card('StayVista',money(s.sv),'30% of channel rent')+card('Harshul',money(s.h),'Direct stays at 10%')+card('Nightly rate',money(s.adr),'Priced booking nights')+'</div><div class="split">'+chart(a,b)+mix(s)+'</div>'+panel('Booking channels',item('StayVista gross',money(rent(true)))+item('Bella Dream via StayVista',money(rent(true)-s.sv))+item('Direct gross',money(rent(false)))+item('Bella Dream via direct',money(rent(false)-s.h))+item('Numeric advances only',money(sum(s.list,d=>typeof d.advance==='number'?d.advance:0)))+'<p>Advances are part of rent. Text entries and missing payments are excluded. Balances do not confirm unpaid debt.</p>')+panel('Commission simulator','<p>Hypothetical owner share on the selected StayVista rent of '+money(rent(true))+'. Direct bookings are unchanged.</p><input style="width:100%" type="range" min="0" max="30" value="10" aria-label="Hypothetical commission" oninput="simulate(+this.value)"><div id="sim"></div>')
}
function simulate(n){let s=stats(...limits()),r=sum(s.paid,d=>d.sv?d.rent:0);$('#sim').innerHTML=item('Owner at '+n+'% commission',money(r*(1-n/100)))+item('Savings against 30%',money(r*(30-n)/100))}
function guestCount(d){
 let x=String(d.guests)
 return /^\d+$/.test(x)?+x:/^\d+(\+| ad\.)/.test(x)?sum(x.match(/\d+/g),Number):0
}
function insights(s,a,b){
 let groups=s.list.filter(guestCount),people=sum(groups,guestCount),n=sum(s.list,d=>d.n),wd=x=>[5,6].includes(new Date(x).getUTCDay()),byDay=w=>{
 let rents=[],dates=new Set()
 for(let d of all.filter(inSource))for(let x of d.dates)if(x>=a&&x<b&&wd(x)===w){dates.add(x);if(d.rent!=null)rents.push(d.rent/d.n)}
 let available=0;for(let x=a;x<b;x=shift(x,1))if(wd(x)===w)available++
 return panel(w?'Friday & Saturday':'Sunday to Thursday',item('Booked nights',dates.size)+item('Occupancy',pct(s.unknown?null:ratio(dates.size,available)))+item('Allocated rent',money(sum(rents,Number)))+item('Average nightly rate',money(ratio(sum(rents,Number),rents.length))))
 }
 let best=(label,arr,f,display)=>{let d=arr.slice().sort((x,y)=>f(y)-f(x))[0];return d?item(label+' · '+fmt(d.start),`<button onclick="detail(${d.id})">${display(f(d))}</button>`):''}
 let peak={},streak=0,run=0,prev=''
 for(let d of s.paid){let k=d.start.slice(0,7);peak[k]=(peak[k]||0)+d.rent}
 let top=Object.keys(peak).sort((a,b)=>peak[b]-peak[a])[0]
 for(let x of [...s.nights].sort()){run=prev&&days(prev,x)===1?run+1:1;streak=Math.max(run,streak);prev=x}
 return '<div class="cards">'+card('Recorded guests',people||'—',groups.length+' usable group counts')+card('Average group',ratio(people,groups.length)?.toFixed(1)??'—','Including listed children')+card('Average stay',ratio(n,s.list.length)?.toFixed(1)??'—','Nights per booking')+card('Average booking',money(ratio(s.gross,s.paid.length)),'Known rent only')+'</div><p>Nightly estimates split rent evenly across each stay. Actual daily prices can vary.</p><div class="pair">'+byDay(true)+byDay(false)+'</div>'+panel('Villa records',(top?item('Highest rent month · '+top,money(peak[top])):'')+best('Largest booking',s.paid,d=>d.rent,money)+best('Highest nightly rate',s.paid,d=>d.rent/d.n,money)+best('Longest stay',s.list,d=>d.n,n=>n+' nights')+best('Largest group',groups,guestCount,n=>n+' guests')+item('Consecutive nights booked',streak))+panel('Stay length',[1,2,3].map(n=>item(n===3?'3+ nights':n+' night'+(n===1?'':'s'),s.list.filter(d=>n===3?d.n>=3:d.n===n).length)).join(''))
}
function compare(){
 let old=source;source=''
 let periods=years.map(y=>stats(y==='2024'?'2024-03-01':y+'-01-01',(+y+1)+'-01-01'))
 let line=(title,f)=>'<tr><td>'+title+'</td>'+periods.map((s,i)=>'<td>'+f(s,years[i])+'</td>').join('')+'</tr>'
 let html=panel('All channels','<div class="scroll"><table>'+line('Year',(_,y)=>y)+line('Bookings',s=>s.list.length)+line('Booked nights',s=>s.nights.size)+line('Occupancy',s=>pct(s.occ))+line('Gross rent',s=>money(s.gross))+line('Owner',s=>money(s.net))+line('StayVista',s=>money(s.sv))+line('Harshul',s=>money(s.h))+line('Nightly rate',s=>money(s.adr))+line('Average booking',s=>money(ratio(s.gross,s.paid.length)))+'</table></div>')+panel('Monthly check-in revenue','<div class="scroll"><table>'+line('Month',(_,y)=>y)+months.map((m,i)=>line(m,(_,y)=>{let c=ym(y,i+1),s=stats(c+'-01',next(c));return c<'2024-03'||s.unknown?'—':money(s.gross)+(s.paid.length<s.list.length?' *':'')})).join('')+'</table></div><p>* One or more rents missing. A dash indicates incomplete coverage.</p>')
 source=old;return html
}
function quality(){
 let issues=all.filter(d=>d.notes.length||d.rent==null),missing=all.filter(d=>!guestCount(d))
 return panel('Workbook reconciliation','<p>Both masters matched monthly dates. Figures are provisional where source values disagree.</p>'+item('Master rows including December',196)+item('Duplicate on 27 May 2026 excluded','−1')+item('Direct monthly-only stays added','+7')+item('Distinct workbook bookings',inventory.length)+item('Local additions',local.length)+item('Edited workbook bookings',Object.keys(edits).length)+'<p class="warn">The sept sheet repeats the 1 August 2026 stay. No confirmed September inventory. The 28 September 2024 overlap counts both rents but just one occupied night.</p><p>Master amounts take priority. Direct bookings carry no StayVista fee. December 2026 direct bookings use 10% for Harshul. Six February and March 2026 OB records have conflicting commission cells. Check the original rows before settling accounts.</p>')+panel('Review records · '+issues.length,'<p>Open a booking to see its source rows and notes.</p>'+table(issues))+panel('Unclear or missing group counts · '+missing.length,table(missing))
}
const authKey='bella-dream-auth',passCode='12345'
function openApp(){document.body.classList.remove('locked');prepare();render()}
function lockApp(){
 sessionStorage.removeItem(authKey)
 if(modal.open)modal.close()
 view.innerHTML=''
 document.body.classList.add('locked')
 $('#lock-err').textContent=''
 $('#pass').value=''
 $('#pass').focus()
}
$('#pass').oninput=()=>$('#lock-err').textContent=''
$('#unlock').onsubmit=e=>{
 e.preventDefault()
 let p=$('#pass')
 if(p.value===passCode){sessionStorage.setItem(authKey,'1');$('#lock-err').textContent='';p.value='';openApp()}
 else{$('#lock-err').textContent='Incorrect password. Try again.';p.select();p.focus()}
}
if(sessionStorage.getItem(authKey)==='1')openApp()
else $('#pass').focus()
