"use client";

import {useMemo,useState} from "react";
import Link from "next/link";
import {officialDepartmentSectors} from "@/data/provincial-content";

export function ProvincialServicesPreview(){
 const [query,setQuery]=useState("");
 const sectors=useMemo(()=>officialDepartmentSectors.map(sector=>({...sector,offices:sector.offices.filter(office=>`${office.name} ${office.services?.join(" ")} ${office.charter.service}`.toLowerCase().includes(query.toLowerCase()))})).filter(sector=>sector.offices.length),[query]);
 return <div className="frontline-service-textbox">
  <div className="frontline-search"><span>Search services</span><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Try permit, hospital, tax declaration, agriculture…" aria-label="Search provincial frontline services"/><b>{sectors.reduce((sum,sector)=>sum+sector.offices.length,0)} offices</b></div>
  <div className="frontline-sector-grid">{sectors.map((sector,index)=><article className="frontline-sector-card" key={sector.name}>
   <header><small>{String(index+1).padStart(2,"0")} · service sector</small><h3>{sector.name}</h3></header>
   <div>{sector.offices.map(office=><section className="frontline-office-box" key={office.name}>
    <div className="frontline-office-summary"><strong>{office.name}</strong><p>{office.services?.slice(0,3).join(" · ")}</p></div>
    <details className="frontline-charter-box">
     <summary><span>Citizen’s Charter</span><b>{office.charter.service}</b><i>+</i></summary>
     <div className="frontline-charter-content">
      <dl><div><dt>Who may avail</dt><dd>{office.charter.eligible}</dd></div><div><dt>Classification</dt><dd>{office.charter.classification}</dd></div></dl>
      <h4>Requirements</h4><ul>{office.charter.requirements.map(requirement=><li key={requirement.item}><span>{requirement.item}</span><small>{requirement.source}</small></li>)}</ul>
      <h4>Client process</h4><ol>{office.charter.steps.map((step,stepIndex)=><li key={`${step.client}-${stepIndex}`}><b>{String(stepIndex+1).padStart(2,"0")}</b><div><strong>{step.client}</strong><p>{step.agency}</p><small>{step.fees} · {step.time}</small></div></li>)}</ol>
      {office.charter.note&&<p className="frontline-charter-note">{office.charter.note}</p>}
      <Link href={`/official-directory/services?office=${encodeURIComponent(office.name)}`}>Open complete service record →</Link>
     </div>
    </details>
   </section>)}</div>
  </article>)}</div>
  {!sectors.length&&<p className="frontline-empty">No matching provincial service. Try a broader office or service name.</p>}
 </div>
}
