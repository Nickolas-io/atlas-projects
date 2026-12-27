(function(root){
const DAY=86400000, iso=d=>new Date(d).toISOString().slice(0,10);
const today=()=>iso(Date.now());
function day(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;const t=Date.parse(s+'T00:00:00Z');return Number.isFinite(t)&&iso(t)===s?t:NaN;}
function classify(c,asOf=today()){
 const cutoff=day(asOf), ttl=Number(c.maxAgeDays), records=c.evidence.map(e=>{const t=day(e.date), age=(cutoff-t)/DAY;const live=e.reviewed===true&&Number.isFinite(age)&&age>=0&&age<=ttl;return {...e,age:Number.isFinite(age)?age:null,live};});
 const support=records.filter(e=>e.live&&e.stance==='supports'), contradict=records.filter(e=>e.live&&e.stance==='contradicts'), stale=records.filter(e=>e.reviewed&&e.age!==null&&e.age>ttl), unreviewed=records.filter(e=>!e.reviewed), future=records.filter(e=>e.age!==null&&e.age<0);
 let status='Unknown', reason='No current reviewed supporting or contradictory evidence.',next='Add a dated source and review it against this exact claim.';
 if(support.length&&contradict.length){status='Disputed';reason='Current reviewed evidence both supports and contradicts the claim.';next='Reconcile the disagreement before making a decision.';}
 else if(contradict.length){status='Contradicted';reason='Current reviewed contradictory evidence is present; no current reviewed support.';next='Investigate the counterevidence and revise or withdraw the claim.';}
 else if(support.length){status='Supported';reason='Current reviewed support and no current reviewed contradictory evidence.';next=unreviewed.length?'Review pending sources before relying on this claim.':'Re-check the source when its freshness window expires.';}
 else if(stale.length){status='Stale';reason='Reviewed evidence exists but its freshness window has expired.';next='Obtain a fresh source and record a new review.';}
 else if(records.length){status='Unverified';reason='Sources are recorded but none qualify as current reviewed evidence.';next=future.length?'Resolve future-dated sources and review available evidence.':'Review the source and record whether it supports or contradicts the claim.';}
 return {status,reason,next,records,support:support.length,contradict:contradict.length,stale:stale.length,unreviewed:unreviewed.length,future:future.length};
}
const nonblank=x=>typeof x==='string'&&x.trim().length>0;
function normalize(packet){
 if(!packet||packet.schema!=='evidence-ledger/1'||!Array.isArray(packet.claims))throw Error('Expected evidence-ledger/1 packet with claims array.');
 if(packet.claims.length>200)throw Error('Maximum 200 claims per packet.');
 const ids=new Set();return packet.claims.map(c=>{
 if(!c||!nonblank(c.id)||ids.has(c.id)||!nonblank(c.title)||!nonblank(c.owner)||!Number.isInteger(c.maxAgeDays)||c.maxAgeDays<1||c.maxAgeDays>3650||!Array.isArray(c.evidence)||c.evidence.length>200)throw Error('Invalid or duplicate claim; required: id, title, owner, maxAgeDays (1–3650), evidence array.');ids.add(c.id);
 const eids=new Set();const evidence=c.evidence.map(e=>{if(!e||!nonblank(e.id)||eids.has(e.id)||!nonblank(e.source)||!Number.isFinite(day(e.date))||!['supports','contradicts','context'].includes(e.stance)||typeof e.reviewed!=='boolean'||typeof e.note!=='string')throw Error('Invalid or duplicate evidence record in '+c.id);eids.add(e.id);return {id:e.id,source:e.source,date:e.date,stance:e.stance,reviewed:e.reviewed,note:e.note};});
 return {id:c.id,title:c.title,owner:c.owner,maxAgeDays:c.maxAgeDays,evidence};});
}
const api={classify,normalize,today,iso,day};if(typeof module!=='undefined')module.exports=api;else root.Ledger=api;
})(globalThis);
