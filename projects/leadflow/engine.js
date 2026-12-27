/* LeadFlow domain engine: fixture adapter contract, idempotent intake, review and funnel events. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./fixtures'):root.LeadFixtures);if(typeof module==='object'&&module.exports)module.exports=api;else root.LeadFlow=api;})(globalThis,function(F){
  const labels={thumbtack:'Thumbtack',website:'Website',google:'Google Ads',meta:'Meta Ads',csv:'CSV row',crm:'External CRM',manual:'Manual prospect'};
  const stages=['New','Qualified','Quoted','Booked','Completed','Lost'];
  const adapters={
    thumbtack:d=>({externalId:d.negotiationID,contact:d.customer,request:d.job,costCents:d.costCents}),
    website:d=>({externalId:d.id,contact:d.contact,request:d.request,costCents:d.costCents}),
    google:d=>({externalId:d.lead_id,contact:d.fields,request:d.request,costCents:d.costCents}),
    meta:d=>({externalId:d.leadgen_id,contact:d.retrieved,request:d.request,costCents:d.costCents}),
    csv:d=>({externalId:d.row_id,contact:{name:d.name,email:d.email},request:{service:d.service,vehicle:d.vehicle,area:d.area,urgency:d.urgency,budgetCents:d.budgetCents},costCents:d.costCents}),
    crm:d=>({externalId:d.opportunityId,contact:d.contact,request:d.request,costCents:d.costCents}),
    manual:d=>({externalId:d.id,contact:d.contact,request:d.request,intent:d.intent,costCents:d.costCents})
  };
  const clean=v=>String(v??'').trim();
  const key=v=>clean(v).toLowerCase().replace(/\s+/g,' ');
  const money=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000?v:0;
  function normalize(raw,now){
    if(!raw||!Object.hasOwn(adapters,raw.source)||!raw.data||!clean(raw.deliveryId))throw Error('Unknown source or missing delivery ID');
    const d=adapters[raw.source](raw.data), c=d.contact||{}, q=d.request||{};
    const externalId=clean(d.externalId), email=key(c.email);
    if(!externalId||!clean(c.name)||!/^[^\s@]+@[^\s@]+\.test$/.test(email)||!clean(q.service)||!clean(q.vehicle))throw Error('Fixture requires an ID, fictional .test email, name, service and vehicle');
    return {source:raw.source,externalId,deliveryId:clean(raw.deliveryId),id:raw.source+':'+externalId,receivedAt:now,
      contact:{name:clean(c.name),email},request:{service:clean(q.service),vehicle:clean(q.vehicle),area:['in-area','out-of-area','unknown'].includes(q.area)?q.area:'unknown',urgency:['today','week','flexible'].includes(q.urgency)?q.urgency:'flexible',budgetCents:money(q.budgetCents)},
      intent:d.intent==='prospect'?'prospect':'inquiry',costCents:money(d.costCents)};
  }
  function createState(){return {version:1,leads:[],pending:[],receipts:[],journal:[],next:1,replays:0};}
  function record(s,at,type,detail,id=null){s.journal.unshift({at,type,detail,id});}
  function createLead(s,r,at){const id='LF-'+String(s.next++).padStart(3,'0');const l={id,contact:r.contact,request:r.request,intent:r.intent,firstSource:r.source,createdAt:at,stage:'New',receipts:[r.id],quoteCents:null,bookedAt:null,completedAt:null,revenueCents:0,history:[{at,stage:'New'}]};s.leads.push(l);r.opportunityId=id;record(s,at,'created',labels[r.source]+' inquiry → '+id,id);return l;}
  function ingest(s,raw,at=new Date().toISOString()){
    const r=normalize(raw,at), dup=s.receipts.find(x=>x.id===r.id||(x.source===r.source&&x.deliveryId===r.deliveryId));
    if(dup){s.replays++;record(s,at,'replay','Ignored retry '+r.id,dup.opportunityId||null);return {kind:'replay',id:dup.opportunityId||null};}
    s.receipts.push(r);
    const matches=s.leads.filter(l=>!['Completed','Lost'].includes(l.stage)&&l.contact.email===r.contact.email&&key(l.request.vehicle)===key(r.request.vehicle)&&key(l.request.service)===key(r.request.service));
    if(matches.length){const reviewId='R-'+String(s.next++).padStart(3,'0');s.pending.push({id:reviewId,receiptId:r.id,candidates:matches.map(l=>l.id)});record(s,at,'review','Possible same request from '+labels[r.source],null);return {kind:'review',reviewId};}
    const l=createLead(s,r,at);return {kind:'created',id:l.id};
  }
  function resolve(s,reviewId,decision,at=new Date().toISOString(),targetId=null){
    const i=s.pending.findIndex(p=>p.id===reviewId);if(i<0||!['merge','separate'].includes(decision))throw Error('Invalid review decision');
    const p=s.pending[i],r=s.receipts.find(x=>x.id===p.receiptId);
    if(!r)throw Error('Missing receipt');let l;
    if(decision==='merge'){const target=targetId||p.candidates[0];if(!p.candidates.includes(target))throw Error('Invalid match');l=s.leads.find(x=>x.id===target);if(!l)throw Error('Missing opportunity');l.receipts.push(r.id);r.opportunityId=l.id;record(s,at,'merged','Attached '+labels[r.source]+' receipt',l.id);}
    else {l=createLead(s,r,at);record(s,at,'separate','Reviewer confirmed distinct request',l.id);}
    s.pending.splice(i,1);return l;
  }
  function score(l){const r=l.request;const factors=[{label:'Service-area fit',points:r.area==='in-area'?35:r.area==='unknown'?12:0,max:35},{label:'Request timing',points:r.urgency==='today'?25:r.urgency==='week'?18:8,max:25},{label:'Budget fit',points:r.budgetCents>=20000?25:r.budgetCents>=10000?12:0,max:25},{label:'Inbound intent',points:l.intent==='inquiry'?15:0,max:15}];return {total:factors.reduce((n,x)=>n+x.points,0),factors};}
  function nextAction(l){if(l.intent==='prospect'&&l.stage==='New')return 'Research fit and confirm contact permission before outreach.';return {New:'Confirm the vehicle, location and service scope before quoting.',Qualified:'Prepare a transparent quote and ask for the preferred appointment window.',Quoted:'Review the quote and send a human-approved follow-up if appropriate.',Booked:'Confirm appointment and service requirements; record actual completion later.',Completed:'Ask for a review or offer maintenance service only with appropriate permission.',Lost:'Record the reason and stop automatic follow-ups.'}[l.stage];}
  function transition(s,id,to,amount,at=new Date().toISOString()){const l=s.leads.find(x=>x.id===id);if(!l||!stages.includes(to)||['Completed','Lost'].includes(l.stage)||!(to==='Lost'||stages.indexOf(to)===stages.indexOf(l.stage)+1))throw Error('Invalid stage transition');
    if(['Quoted','Completed'].includes(to)&&(!Number.isSafeInteger(amount)||amount<0||amount>100000000))throw Error('Enter a valid amount in cents');
    if(to==='Quoted')l.quoteCents=amount;if(to==='Booked')l.bookedAt=at;if(to==='Completed'){l.completedAt=at;l.revenueCents=amount;}
    l.stage=to;l.history.push({at,stage:to});record(s,at,'stage',id+' → '+to,id);return l;}
  function metrics(s){const n=s.leads.length,booked=s.leads.filter(l=>l.bookedAt).length,completed=s.leads.filter(l=>l.completedAt).length,revenueCents=s.leads.reduce((n,l)=>n+l.revenueCents,0),spendCents=s.receipts.reduce((n,r)=>n+r.costCents,0);
    const channels=Object.keys(labels).map(source=>{const leads=s.leads.filter(l=>l.firstSource===source),rs=s.receipts.filter(r=>r.source===source);return {source,receipts:rs.length,opportunities:leads.length,booked:leads.filter(l=>l.bookedAt).length,completed:leads.filter(l=>l.completedAt).length,revenueCents:leads.reduce((n,l)=>n+l.revenueCents,0),spendCents:rs.reduce((n,r)=>n+r.costCents,0)};});
    return {opportunities:n,booked,completed,revenueCents,spendCents,bookingRate:n?booked/n:0,receipts:s.receipts.length,pending:s.pending.length,replays:s.replays,channels};
  }
  function crmPacket(s,id){const l=s.leads.find(x=>x.id===id);if(!l)throw Error('Unknown lead');return {schema:'leadflow.opportunity.v1',simulation:true,opportunity:l,receipts:s.receipts.filter(r=>l.receipts.includes(r.id))};}
  function hydrate(s){if(!s||s.version!==1||!Array.isArray(s.leads)||!Array.isArray(s.receipts)||!Array.isArray(s.pending)||!Array.isArray(s.journal)||!Number.isSafeInteger(s.next)||!Number.isSafeInteger(s.replays))throw Error('Invalid state');return s;}
  function seed(){const s=createState();const at='2026-12-26T18:00:00.000Z';for(const f of F.seed)ingest(s,f,at);
    const a=s.leads;transition(s,a[1].id,'Qualified',null,at);
    for(const i of [2,3]){transition(s,a[i].id,'Qualified',null,at);transition(s,a[i].id,'Quoted',a[i].request.budgetCents,at);transition(s,a[i].id,'Booked',null,at);}
    transition(s,a[3].id,'Completed',18500,at);transition(s,a[4].id,'Lost',null,at);return s;
  }
  return {labels,stages,normalize,createState,ingest,resolve,score,nextAction,transition,metrics,crmPacket,hydrate,seed};
});