/* Browser-only simulation. Never connects to provider APIs or transmits leads. */
(()=>{'use strict';
const E=window.LeadFlow,F=window.LeadFixtures,$=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dollars=cents=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100);
const time=at=>new Date(at).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const storage='atlasworks-leadflow-v1';
const cases={thumbtack:'01 · Thumbtack new inquiry',webMatch:'02 · Website same request (review)',newVehicle:'03 · Same contact, different vehicle',google:'04 · Google Ads lead form',meta:'05 · Meta lead notification + mock retrieval',csv:'06 · CSV import row',crm:'07 · CRM opportunity',googleMatch:'08 · Google Ads / CRM potential match',prospect:'09 · Fictional commercial prospect'};
const adapterNotes={thumbtack:'Mock webhook',website:'Mock form POST',google:'Mock lead webhook',meta:'Mock event + retrieval',csv:'Mock CSV row',crm:'Mock CRM receipt',manual:'Mock prospect discovery'};
let state;try{const saved=localStorage.getItem(storage);state=saved?E.hydrate(JSON.parse(saved)):E.seed()}catch{state=E.seed()}
let selected=state.leads[0]?.id||null,last=null,stageFilter='';
function persist(){try{localStorage.setItem(storage,JSON.stringify(state))}catch{/* Browser storage may be disabled. */}}
function say(message){$('result').textContent=message;}
function render(){
 const m=E.metrics(state);
 $('metrics').innerHTML=[
 ['Unique opportunities',m.opportunities,m.receipts+' accepted source receipts'],
 ['Booked',m.booked,(m.bookingRate*100).toFixed(0)+'% ever booked'],
 ['Completed',m.completed,'Manual completion required'],
 ['Realized revenue',dollars(m.revenueCents),'Synthetic completed jobs'],
 ['Source cost',dollars(m.spendCents),m.replays+' retries ignored']
 ].map(([l,v,h])=>'<article class="metric"><span>'+esc(l)+'</span><b>'+esc(v)+'</b><span class="hint">'+esc(h)+'</span></article>').join('');
 $('pendingBadge').textContent=m.pending+' pending';$('leadCount').textContent=m.opportunities+' opportunities';
 $('stages').innerHTML=E.stages.map(s=>'<button class="stage '+(stageFilter===s?'active':'')+'" aria-pressed="'+(stageFilter===s)+'" data-stage-filter="'+s+'"><b>'+state.leads.filter(l=>l.stage===s).length+'</b>'+s+'</button>').join('');
 $('review').innerHTML=state.pending.length?state.pending.map(p=>{
 const r=state.receipts.find(r=>r.id===p.receiptId);const candidate=p.candidates.map(id=>state.leads.find(l=>l.id===id)).filter(Boolean);
 return '<article class="review-card"><b>'+esc(E.labels[r.source])+' · '+esc(r.contact.name)+'</b><p>'+esc(r.request.service)+' / '+esc(r.request.vehicle)+'</p><p>Possible match: '+candidate.map(l=>esc(l.id)+' '+esc(l.contact.name)).join(', ')+'</p><div class="row">'+candidate.map(l=>'<button class="primary" data-merge="'+esc(p.id)+'" data-target="'+esc(l.id)+'">Merge into '+esc(l.id)+'</button>').join('')+'<button data-separate="'+esc(p.id)+'">Keep separate</button></div></article>';
 }).join(''):'<p class="empty">No suspected duplicates awaiting review.</p>';
 renderLeads();
 const rows=m.channels.map(c=>'<tr><td>'+esc(E.labels[c.source])+'</td><td>'+c.receipts+'</td><td>'+c.opportunities+'</td><td>'+c.booked+'</td><td>'+dollars(c.spendCents)+'</td><td>'+dollars(c.revenueCents)+'</td></tr>').join('');
 $('channels').innerHTML=rows;$('economics').textContent='Gross completed revenue less modeled source cost: '+dollars(m.revenueCents-m.spendCents)+'. Excludes labor, supplies, overhead and taxes; not profit or ad ROAS.';
 $('journal').innerHTML=state.journal.slice(0,18).map(e=>'<div class="entry"><span class="type">'+esc(e.type)+'</span><span>'+esc(e.detail)+'</span><time>'+esc(time(e.at))+'</time></div>').join('')||'<p class="empty">No events yet.</p>';
 $('replay').disabled=!last;
}
function renderLeads(){
 const query=$('search').value.trim().toLowerCase(), source=$('source').value;
 const visible=state.leads.filter(l=>(!source||l.firstSource===source)&&(!stageFilter||l.stage===stageFilter)&&(!query||[l.id,l.contact.name,l.request.service,l.request.vehicle].join(' ').toLowerCase().includes(query))).sort((a,b)=>E.score(b).total-E.score(a).total);
 if(!visible.some(l=>l.id===selected))selected=visible[0]?.id||null;
 $('leads').innerHTML=visible.map(l=>'<button class="lead '+(l.id===selected?'active':'')+'" data-lead="'+esc(l.id)+'" aria-pressed="'+(l.id===selected)+'"><div class="line"><span class="name">'+esc(l.contact.name)+'</span><span class="score">'+E.score(l).total+'</span></div><span class="small">'+esc(l.id)+' · '+esc(E.labels[l.firstSource])+'</span><span class="small">'+esc(l.request.service)+' · '+esc(l.request.vehicle)+'</span><span class="pill">'+esc(l.stage)+'</span></button>').join('')||'<p class="empty">No opportunities match. Select a stage again to clear that filter.</p>';
 const lead=state.leads.find(l=>l.id===selected);renderDetail(lead);
}
function renderDetail(l){
 if(!l){$('detail').innerHTML='<p class="empty">Select a lead to inspect its provenance and next step.</p>';return;}
 const score=E.score(l),next=E.stages[E.stages.indexOf(l.stage)+1],open=!['Completed','Lost'].includes(l.stage);
 const moneyStage=['Quoted','Completed'].includes(next);
 const receiptList=l.receipts.map(id=>state.receipts.find(r=>r.id===id)).filter(Boolean);
 $('detail').innerHTML='<p class="eyebrow">'+esc(l.id)+' / '+esc(l.intent)+'</p><h3>'+esc(l.contact.name)+'</h3><p class="small">'+esc(l.contact.email)+'</p><div class="fact-grid">'+
 [['Stage',l.stage],['First touch',E.labels[l.firstSource]],['Service',l.request.service],['Vehicle',l.request.vehicle],['Estimated budget',dollars(l.request.budgetCents)],['Source receipts',l.receipts.length],['Quoted',l.quoteCents===null?'Not quoted':dollars(l.quoteCents)],['Realized revenue',dollars(l.revenueCents)]].map(([k,v])=>'<div class="fact">'+esc(k)+'<b>'+esc(v)+'</b></div>').join('')+'</div>'+
 '<div class="section-head"><div><p class="eyebrow">Transparent heuristic</p><span class="big">'+score.total+'/100</span></div><span class="small-badge">'+(score.total>=75?'High fit':score.total>=50?'Medium fit':'Needs review')+'</span></div>'+
 '<div class="factors">'+score.factors.map(f=>'<div class="factor"><div>'+esc(f.label)+'<div class="bar"><span style="width:'+100*f.points/f.max+'%"></span></div></div><span>'+f.points+'/'+f.max+'</span></div>').join('')+'</div>'+
 '<div class="callout"><strong>Suggested next action</strong><p>'+esc(E.nextAction(l))+'</p></div>'+
 (open?'<div class="row">'+(moneyStage?'<label style="flex:1;min-width:140px">'+(next==='Quoted'?'Quote amount ($)':'Completed revenue ($)')+'<input id="amount" type="number" min="0" max="1000000" step="0.01" value="'+((next==='Completed'?(l.quoteCents??l.request.budgetCents):l.request.budgetCents)/100).toFixed(2)+'"></label>':'')+(next==='Lost'?'':'<button class="primary" data-to="'+esc(next)+'">Mark '+esc(next)+'</button>')+'<button class="danger" data-to="Lost">Mark Lost</button></div>':'')+
 '<div class="row"><button id="exportLead">Preview CRM handoff JSON</button></div><details><summary>Source receipts and stage history</summary><ul>'+receiptList.map(r=>'<li>'+esc(E.labels[r.source])+': '+esc(r.externalId)+' · '+dollars(r.costCents)+'</li>').join('')+'</ul><ul>'+l.history.map(h=>'<li>'+esc(h.stage)+' · '+esc(time(h.at))+'</li>').join('')+'</ul></details>';
}
function inject(key){
 try{const event=F.events[key];if(!event)throw Error('Scenario not found');last=key;$('payload').textContent=JSON.stringify(event,null,2);const r=E.ingest(state,event);
 if(r.kind==='created'){stageFilter='';$('source').value='';$('search').value='';selected=r.id;say('Created '+r.id+' from '+E.labels[event.source]+'.');}
 else if(r.kind==='review')say('Possible match queued. Confirm merge or keep separate. No new opportunity counted.');
 else say('Provider retry ignored: no duplicate lead, receipt or acquisition charge.');
 persist();render();}catch(err){say(err.message);}
}
for(const [key,label] of Object.entries(cases)){const option=document.createElement('option');option.value=key;option.textContent=label;$('scenario').append(option);}
for(const [source,label] of Object.entries(E.labels)){const option=document.createElement('option');option.value=source;option.textContent=label;$('source').append(option);}
$('adapters').innerHTML=Object.entries(adapterNotes).map(([s,n])=>'<div class="adapter"><strong>'+esc(E.labels[s])+'</strong>'+esc(n)+'</div>').join('');
$('simulate').onclick=()=>inject($('scenario').value);
$('replay').onclick=()=>{if(last)inject(last)};
$('search').oninput=renderLeads;$('source').onchange=renderLeads;
$('reset').onclick=()=>{if(!confirm('Reset only this browser’s fictional LeadFlow workspace?'))return;state=E.seed();stageFilter='';last=null;selected=state.leads[0].id;$('source').value='';$('search').value='';$('payload').textContent='No simulated event yet.';say('Reset to the fictional starting scenario.');persist();render();};
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 try{
 if(b.dataset.lead){selected=b.dataset.lead;renderLeads();}
 if(b.dataset.stageFilter){stageFilter=stageFilter===b.dataset.stageFilter?'':b.dataset.stageFilter;render();}
 if(b.dataset.merge||b.dataset.separate){const l=E.resolve(state,b.dataset.merge||b.dataset.separate,b.dataset.merge?'merge':'separate',new Date().toISOString(),b.dataset.target||null);selected=l.id;stageFilter='';$('source').value='';$('search').value='';say(b.dataset.merge?'Merged source receipt into '+l.id+'.':'Created distinct opportunity '+l.id+'.');persist();render();}
 if(b.dataset.to){let amount=null;if(['Quoted','Completed'].includes(b.dataset.to)){const input=$('amount');if(!input||!input.value||!input.checkValidity())throw Error('Enter a valid nonnegative amount.');amount=Math.round(Number(input.value)*100);}
 const l=E.transition(state,selected,b.dataset.to,amount);stageFilter='';say(l.id+' moved to '+l.stage+'.');persist();render();}
 if(b.id==='exportLead'){$('packet').value=JSON.stringify(E.crmPacket(state,selected),null,2);$('copyStatus').textContent='';$('packetDialog').showModal();}
 if(b.id==='closePacket')$('packetDialog').close();
 if(b.id==='copyPacket'){navigator.clipboard.writeText($('packet').value).then(()=>$('copyStatus').textContent='Copied simulated packet.').catch(()=>$('copyStatus').textContent='Clipboard unavailable. Select and copy the JSON manually.');}
 }catch(err){say(err.message);}
});
render();
})();