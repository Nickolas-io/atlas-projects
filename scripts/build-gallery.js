const fs = require('node:fs');
const path = require('node:path');
const base = path.resolve(__dirname,'..');
const out = path.join(base,'dist');
const projects = JSON.parse(fs.readFileSync(path.join(base,'catalog.json'),'utf8'));
const escape = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const seen = new Set();
for (const p of projects) {
  if (!p || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || seen.has(p.slug) || !Array.isArray(p.files) || !p.files.includes('index.html')) throw Error('Invalid catalog entry');
  seen.add(p.slug);
  for (const f of p.files) {
    if (!/^[a-zA-Z0-9_.\/-]+$/.test(f) || f.split('/').some(x=>!x||x.startsWith('.')) || /\.(?:key|pem|pfx|p12|env)$/i.test(f)) throw Error('Unsafe asset: '+f);
    const dir=fs.realpathSync(path.join(base,'projects',p.slug)),src=fs.realpathSync(path.join(dir,f));
    if (!src.startsWith(dir+path.sep)||!fs.statSync(src).isFile()) throw Error('Invalid asset: '+f);
    if (/\.html?$/i.test(f) && !/<a\b(?=[^>]*\bdata-portfolio-home(?:\s|=|>))(?=[^>]*\bhref=["']https:\/\/atlasworks\.dev\/["'])[^>]*>[\s\S]*?<\/a>/i.test(fs.readFileSync(src,'utf8'))) throw Error('Missing Atlas Works home navigation: '+p.slug+'/'+f);
  }
}
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for (const p of projects) for (const f of p.files) {
 const dst=path.join(out,'projects',p.slug,f);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(path.join(base,'projects',p.slug,f),dst);
}
const cards=projects.map(p=>'<article><small>'+escape(p.stage)+'</small><h2>'+escape(p.title)+'</h2><p>'+escape(p.summary)+'</p><div class="tags">'+p.tags.map(t=>'<span>'+escape(t)+'</span>').join('')+'</div><p class="verification">'+escape(p.validation)+'</p><div class="links"><a class="primary" href="/projects/'+p.slug+'/">Open demo</a><a href="https://github.com/Nickolas-io/atlas-projects/tree/main/projects/'+p.slug+'">Source &amp; docs</a></div></article>').join('');
const page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Atlas Projects | Engineering Portfolio</title><style>:root{color-scheme:dark;--bg:#0b101a;--panel:#142131;--muted:#a7b9cb;--accent:#8ddcf1}*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at top right,#1b3345 0%,var(--bg) 60%);color:#edf4fb;font:17px/1.55 system-ui,sans-serif}main{max-width:1100px;margin:auto;padding:55px 24px}header{padding-bottom:32px;border-bottom:1px solid #304456;margin-bottom:30px}small{color:var(--accent);text-transform:uppercase;letter-spacing:.10em;font-weight:700}h1{font-size:clamp(42px,8vw,76px);line-height:1.05;margin:14px 0;letter-spacing:-.045em}h2{font-size:27px;margin:12px 0}p{color:var(--muted);max-width:690px}.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:18px}article{border:1px solid #354659;border-radius:14px;background:var(--panel);padding:26px;max-width:680px}.tags,.links{display:flex;gap:9px;flex-wrap:wrap;align-items:center}.tags span{font-size:14px;border:1px solid #455a6a;border-radius:6px;padding:4px 8px}.verification{border-left:3px solid #5d8798;padding-left:12px;font-size:14px}a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}.primary{border-radius:6px;background:var(--accent);color:#0c2633;padding:9px 13px;font-weight:700}footer{border-top:1px solid #304456;margin-top:45px;padding-top:18px;font-size:13px;color:var(--muted)}</style></head><body><main><header><small>Open engineering portfolio</small><h1>Atlas Projects</h1><p>Focused, testable technical experiments, combining working artifacts with source code, reproducible tests, and documented limitations.</p><div class="links"><a href="https://github.com/Nickolas-io/atlas-projects">GitHub repository</a><a href="https://github.com/Nickolas-io/atlas-projects/blob/main/CONTRIBUTING.md">Engineering standards</a></div></header><small>Project catalog · '+projects.length+' artifact(s)</small><section class="gallery">'+cards+'</section><footer>Public demonstrations use synthetic or explicitly public data. Please do not enter private information.</footer></main></body></html>';
fs.writeFileSync(path.join(out,'index.html'),page);
console.log('Built '+projects.length+' artifact(s) plus project catalog.');
