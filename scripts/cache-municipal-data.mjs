import fs from "node:fs/promises";
import path from "node:path";

const root=process.cwd();
const allSlugs=["san-fernando-city","agoo","aringay","bacnotan","bagulin","balaoan","bangar","bauang","burgos","caba","luna","naguilian","pugo","rosario","san-gabriel","san-juan","santol","santo-tomas","sudipen","tubao"];
const slugs=process.argv.slice(2).length?process.argv.slice(2):allSlugs;
const clean=value=>value.replace(/<[^>]+>/g," ").replace(/&#8217;|&rsquo;/g,"’").replace(/&#8220;|&#8221;|&quot;/g,'"').replace(/&amp;/g,"&").replace(/&#8211;|&ndash;/g,"–").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
const paragraphs=value=>[...(value||"").matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map(x=>clean(x[1])).filter(x=>x.length>45).slice(0,3).join(" ");

await fs.mkdir(path.join(root,"public/images/officials"),{recursive:true});
const records=await Promise.all(slugs.map(async slug=>{
 const page=slug==="san-fernando-city"?"city-of-san-fernando":`municipality-of-${slug}`;
 const url=`https://launion.gov.ph/${page}/`;
 try{
  const html=await fetch(url,{signal:AbortSignal.timeout(25000)}).then(r=>{if(!r.ok)throw Error(String(r.status));return r.text()});
  const governmentStart=html.search(/(?:# Government|<h[1-6][^>]*>[\s\S]*?Government[\s\S]*?<\/h[1-6]>)/i);
  const block=governmentStart>=0?html.slice(governmentStart):html;
  const cards=[...block.matchAll(/<div class="gallery">([\s\S]*?)<div class="desc">([\s\S]*?)<\/div>/gi)].slice(0,14);
  const folder=path.join(root,"public/images/officials",slug);await fs.mkdir(folder,{recursive:true});
  const officials=await Promise.all(cards.map(async(match,index)=>{
   const remote=match[1].match(/<img[^>]+(?:src|data-src)="([^"]+)"/i)?.[1]?.replace(/&amp;/g,"&");
   const parts=match[2].replace(/<br\s*\/?>/gi," ").split(/<\/p>\s*<p[^>]*>/i).map(clean).filter(Boolean);
   const name=(parts[0]||"").replace(/^Hon\.\s*/i,"").trim(),role=parts[1]||"Sangguniang Member";
   if(!remote||!name)return null;
   try{const response=await fetch(remote,{signal:AbortSignal.timeout(20000),headers:{"user-agent":"Mozilla/5.0","referer":"https://launion.gov.ph/","accept":"image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8"}});if(!response.ok)throw Error(String(response.status));const type=response.headers.get("content-type")||"image/jpeg";const ext=type.includes("png")?"png":type.includes("webp")?"webp":"jpg";const file=`${String(index+1).padStart(2,"0")}.${ext}`;await fs.writeFile(path.join(folder,file),Buffer.from(await response.arrayBuffer()));return{name,role,photo:`/images/officials/${slug}/${file}`}}catch{return{name,role,photo:remote}}
  }));
  const heading=(name,next)=>html.match(new RegExp(`<h[1-6][^>]*>\\s*(?:<[^>]+>)*\\s*${name}\\s*(?:<\\/[^>]+>)*\\s*<\\/h[1-6]>([\\s\\S]*?)(?=<h[1-6][^>]*>[\\s\\S]*?${next}[\\s\\S]*?<\\/h[1-6]>)`,`i`))?.[1]||"";
  const text=clean(html);const fact=label=>text.match(new RegExp(`${label}:\\s*([^|]+?)(?=Land Area:|Population:|Number of Barangays:|Classification:|Average Annual Income:|Government|$)`,`i`))?.[1]?.trim()||"";
  let barangays=[...html.matchAll(/<td[^>]*class="brgy"[^>]*>([\s\S]*?)<\/td>/gi)].map(x=>clean(x[1])).filter(Boolean);
  if(!barangays.length){const section=html.match(/(?:\d+\s+)?Barangays([\s\S]*?)(?=<h[1-6]|<footer)/i)?.[1]||"";barangays=[...section.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(x=>clean(x[1])).filter(x=>x&&!/^barangay/i.test(x))}
  return[slug,{officials:officials.filter(Boolean),history:paragraphs(heading("History","Profile")),profile:paragraphs(heading("Profile","Quick Facts|Government")),quickFacts:{landArea:fact("Land Area"),population:fact("Population"),barangayCount:fact("Number of Barangays"),classification:fact("Classification"),averageAnnualIncome:fact("Average Annual Income")},barangays:[...new Set(barangays)],source:url,cachedAt:new Date().toISOString()}];
 }catch(error){return[slug,{officials:[],history:"",profile:"",quickFacts:{},barangays:[],source:url,error:String(error)}]}
}));
let existing={};try{existing=JSON.parse(await fs.readFile(path.join(root,"data/municipal-cache.json"),"utf8"))}catch{}
const updated={...existing};for(const [slug,data] of records)if(!data.error||!updated[slug])updated[slug]=data;
await fs.writeFile(path.join(root,"data/municipal-cache.json"),JSON.stringify(updated,null,2)+"\n");
for(const [slug,data] of records)console.log(slug,data.officials.length,data.barangays.length,data.error||"ok");
