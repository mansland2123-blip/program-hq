// node release.mjs "what changed" -> ../update.json, the file the installed app downloads. APP=rtg does the same for RTG HQ -> ../rtg-update.json
import fs from 'fs';import path from 'path';import crypto from 'crypto';
const rtg=process.env.APP==='rtg',A=path.resolve(import.meta.dirname,rtg?'../rtg':'../app'),v=process.env.V||JSON.parse(fs.readFileSync(A+'/package.json')).version;
const names=[...fs.readdirSync(A).filter(f=>/\.(js|css|html)$/.test(f)&&f!=='boot.js'),'icon.png',...fs.readdirSync(A+'/fonts').map(f=>'fonts/'+f)];
const files=Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(process.env.FROM||A,n)).toString('base64')]));
const sha256=crypto.createHash('sha256').update(Object.keys(files).sort().map(k=>k+':'+files[k]).join('\n')).digest('hex');
const out=process.env.OUT||path.resolve(A,rtg?'../rtg-update.json':'../update.json');fs.writeFileSync(out,JSON.stringify({app:rtg?'rtg-hq':'program-hq',version:v,shell:1,notes:process.argv[2]||'',sha256,files}));console.log(v,names.length,'files',fs.statSync(out).size);
