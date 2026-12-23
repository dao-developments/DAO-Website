import fs from 'node:fs';const F=process.argv[2],B='http://localhost:3177',R=process.argv[3];
const walk=(d,r='')=>fs.readdirSync(d+'/'+r,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d,r+e.name+'/'):e.name.endsWith('.html')?[r+e.name.slice(0,-5)]:[]);
const urls=walk(R).filter(u=>/^(en|ar)(\/|$)/.test(u));const out=[];const t=Date.now();
for(const u of urls){const n=fs.statSync(F).size;const r=await fetch(`${B}/${u}`);await r.text();const fd=fs.openSync(F),b=Buffer.alloc(fs.statSync(F).size-n);fs.readSync(fd,b,0,b.length,n);fs.closeSync(fd);
const s=new Set(b.toString().split('\n').filter(Boolean));out.push({u,st:r.status,b:[...s].map(JSON.parse)})}
fs.writeFileSync(process.argv[4],JSON.stringify(out));console.log(urls.length,(Date.now()-t)/1000,'s',out.filter(o=>o.st!==200).length,'not 200');
