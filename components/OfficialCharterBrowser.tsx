"use client";

import {useMemo,useState} from "react";
import {HugeiconsIcon} from "@hugeicons/react";
import {ArrowRight01Icon,File01Icon,Search01Icon} from "@hugeicons/core-free-icons";
import charterData from "@/data/provincial-charters.json";

type CharterRecord={url:string;checkedAt:string;html:string;status:string};
const records=charterData as Record<string,CharterRecord>;

const plain=(value:string)=>value.replace(/<br\s*\/?\s*>/gi," ").replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&#8217;|&rsquo;/g,"’").replace(/&nbsp;/g," ").replace(/\s+/g," ").trim();
const serviceSections=(html:string)=>{
 const found:{name:string;start:number}[]=[];
 for(const match of html.matchAll(/<td>\s*OFFICE OR DIVISION\s*<\/td>/gi)){
  const base=Math.max(0,(match.index??0)-1800);
  const before=html.slice(base,match.index);
  const items=[...before.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)];
  const item=items.at(-1);
  const candidate=plain(item?.[1]??"");
  if(candidate&&candidate.length<220&&!found.some(entry=>entry.name===candidate)){
   const itemPosition=base+(item?.index??0);
   const listStart=html.lastIndexOf("<ol",itemPosition);
   found.push({name:candidate,start:listStart>=0?listStart:itemPosition});
  }
 }
 if(!found.length)return [{name:"Published Citizen’s Charter services",html}];
 return found.map((entry,index)=>({name:entry.name,html:html.slice(entry.start,found[index+1]?.start??html.length)}));
};
const cells=(row:string)=>[...row.matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(match=>plain(match[1]));
const processData=(html:string)=>{
 const tables=[...html.matchAll(/<table[^>]*>[\s\S]*?<\/table>/gi)];
 const process=tables.find(match=>/CLIENT STEPS/i.test(match[0])&&/AGENCY ACTION/i.test(match[0]));
 if(!process)return {steps:[] as string[][],supportingHtml:html};
 const rows=[...process[0].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map(match=>cells(match[1])).filter(row=>row.length>=5&&!/CLIENT STEPS/i.test(row[0]??""));
 return {steps:rows,supportingHtml:html.replace(process[0],"")};
};

export function OfficialCharterBrowser(){
 const available=useMemo(()=>Object.entries(records).filter(([,record])=>record.status==="published"&&record.html),[]);
 const [query,setQuery]=useState("");
 const entries=useMemo(()=>available.flatMap(([office,record])=>serviceSections(record.html).map((service,index)=>({key:`${office}::${index}`,office,record,service}))),[available]);
 const [selectedKey,setSelectedKey]=useState(entries[0]?.key??"");
 const filtered=useMemo(()=>entries.filter(item=>`${item.office} ${item.service.name} ${plain(item.service.html)}`.toLowerCase().includes(query.toLowerCase())),[entries,query]);
 const grouped=useMemo(()=>filtered.reduce<Record<string,typeof filtered>>((result,item)=>{(result[item.office]??=[]).push(item);return result},{}),[filtered]);
 const selected=entries.find(entry=>entry.key===selectedKey)??filtered[0];
 const process=selected?processData(selected.service.html):null;
 return <div className="official-charter-browser">
  <aside className="official-charter-sidebar">
   <div className="official-department-search"><HugeiconsIcon icon={Search01Icon}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Find a service or office" aria-label="Find an official Citizen’s Charter service"/></div>
   <p className="official-department-sidebar-label">Published Citizen’s Charter services</p>
   <nav>{Object.entries(grouped).map(([office,items])=><section key={office}><h3>{office}</h3>{items.map((item,index)=><button type="button" className={selected?.key===item.key?"active":""} key={item.key} onClick={()=>setSelectedKey(item.key)}><b>{String(index+1).padStart(2,"0")}</b><span>{item.service.name}</span><HugeiconsIcon icon={ArrowRight01Icon}/></button>)}</section>)}</nav>
   {!filtered.length&&<p className="official-department-empty">No published service matches “{query}”.</p>}
  </aside>
  {selected&&<article className="official-charter-document">
   <header><span><HugeiconsIcon icon={File01Icon}/> Official Citizen’s Charter service</span><h2>{selected.service.name}</h2><p>{selected.office} · Requirements, client steps, agency actions, fees, processing time, and responsible personnel.</p></header>
   <div className="how-it-works-charter">
    <div className="how-it-works-heading"><span>How it works</span><h3>Official step-by-step process</h3><p>Follow the published sequence below. Every card reproduces one row of the official Citizen’s Charter.</p></div>
    <details className="charter-supporting-disclosure"><summary>Requirements and service information <span>+</span></summary><div className="official-charter-html charter-supporting-details" dangerouslySetInnerHTML={{__html:process?.supportingHtml??selected.service.html}}/></details>
    {!!process?.steps.length&&<><p className="charter-scroll-hint">Scroll sideways to view all {process.steps.length} steps →</p><div className="charter-step-card-grid">{process.steps.map((step,index)=><article className="charter-step-card" key={`${selected.key}-${index}`}><div className="charter-step-icon">{index+1}</div><small>Client action</small><h4>{step[0]||"Proceed as instructed by the receiving office."}</h4><p>{step[1]||"The responsible office processes the request."}</p><ul><li><b>Fee</b><span>{step[2]||"None"}</span></li><li><b>Time</b><span>{step[3]||"—"}</span></li><li><b>Person</b><span>{step[4]||"—"}</span></li></ul></article>)}</div></>}
   </div>
   <footer>Official page checked {new Date(selected.record.checkedAt).toLocaleDateString("en-PH",{year:"numeric",month:"long",day:"numeric"})}. Content is displayed locally for direct public access.</footer>
  </article>}
 </div>
}
