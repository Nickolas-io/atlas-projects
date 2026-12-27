const fs = require('node:fs'); const path = require('node:path');
const base = __dirname; const template=fs.readFileSync(path.join(base,'shell.html'),'utf8'); const engine=fs.readFileSync(path.join(base,'engine.js'),'utf8'); fs.writeFileSync(path.join(base,'index.html'),template.replace('/* ENGINE */',()=>engine));
