import fs from "node:fs/promises";
import path from "node:path";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
const run=promisify(execFile),root=process.cwd(),cachePath=path.join(root,"data/municipal-cache.json"),cache=JSON.parse(await fs.readFile(cachePath,"utf8"));
const jobs=[];
for(const [slug,record] of Object.entries(cache))for(const [index,official] of record.officials.entries())if(official.photo&&!official.photo.startsWith("/images/"))jobs.push({slug,index,official});
let cursor=0,done=0;
async function worker(){while(cursor<jobs.length){const job=jobs[cursor++],ext=new URL(job.official.photo).pathname.split(".").pop()?.toLowerCase()||"gif",folder=path.join(root,"public/images/officials",job.slug),file=`${String(job.index+1).padStart(2,"0")}.${ext}`,target=path.join(folder,file);await fs.mkdir(folder,{recursive:true});try{await run("curl",["-L","--fail","--retry","4","--retry-all-errors","--connect-timeout","12","--max-time","90","-A","Mozilla/5.0","-e","https://launion.gov.ph/","-o",target,job.official.photo],{maxBuffer:1024*1024});job.official.photo=`/images/officials/${job.slug}/${file}`;done++;console.log(`${done}/${jobs.length}`,job.slug,file)}catch(error){console.error("failed",job.slug,job.official.photo,error.code||error.message)}}}
await Promise.all(Array.from({length:6},worker));
await fs.writeFile(cachePath,JSON.stringify(cache,null,2)+"\n");
console.log(`localized ${done} of ${jobs.length} remaining portraits`);
