"use client";

import {useMemo,useState} from "react";
import {HugeiconsIcon} from "@hugeicons/react";
import {ArrowRight01Icon,Building03Icon,Search01Icon} from "@hugeicons/core-free-icons";
import {officialDepartmentSectors} from "@/data/provincial-content";

export function OfficialDepartmentBrowser({initialOffice,showCitizenCharters=true,servicesOnly=false}:{initialOffice?:string;showCitizenCharters?:boolean;servicesOnly?:boolean}){
  const firstOffice=officialDepartmentSectors[0]?.offices[0];
  const requestedOffice=officialDepartmentSectors.flatMap((sector)=>sector.offices).find((office)=>office.name===initialOffice);
  const [query,setQuery]=useState("");
  const [openSector,setOpenSector]=useState(officialDepartmentSectors[0]?.name??"");
  const [selectedOffice,setSelectedOffice]=useState(requestedOffice?.name??firstOffice?.name??"");
  const [selectedService,setSelectedService]=useState("");

  const serviceRecords=useMemo(()=>officialDepartmentSectors.flatMap((sector)=>sector.offices.flatMap((office)=>(office.charters??[office.charter]).filter((charter)=>!charter.note?.startsWith("This on-page workflow is a service-navigation summary")).map((charter)=>({sector:sector.name,office,charter})))).filter((record)=>`${record.charter.service} ${record.office.name}`.toLowerCase().includes(query.trim().toLowerCase())),[query]);

  const filteredSectors=useMemo(()=>{
    const term=query.trim().toLowerCase();
    if(!term)return officialDepartmentSectors;
    return officialDepartmentSectors.map((sector)=>({
      ...sector,
      offices:sector.offices.filter((office)=>
        office.name.toLowerCase().includes(term)||sector.name.toLowerCase().includes(term)||office.charter.service.toLowerCase().includes(term)||office.services?.some((service)=>service.toLowerCase().includes(term))
      ),
    })).filter((sector)=>sector.offices.length>0);
  },[query]);

  const selected=officialDepartmentSectors.flatMap((sector)=>sector.offices).find((office)=>office.name===selectedOffice)??firstOffice;
  const selectedSector=officialDepartmentSectors.find((sector)=>sector.offices.some((office)=>office.name===selected?.name));
  const selectedCharters=selected?.charters??(selected?[selected.charter]:[]);
  const selectedCharter=selectedCharters.find((charter)=>charter.service===selectedService)??selectedCharters[0];

  return <div className="official-department-browser">
    <aside className="official-department-sidebar" aria-label="Provincial department directory">
      <div className="official-department-search">
        <HugeiconsIcon icon={Search01Icon}/>
        <input value={query} onChange={(event)=>setQuery(event.target.value)} placeholder={servicesOnly?"Find a Citizen’s Charter service":"Find an office"} aria-label={servicesOnly?"Find a Citizen’s Charter service":"Find a provincial office"}/>
      </div>
      <p className="official-department-sidebar-label">{servicesOnly?"Citizen’s Charter services":"Operating sectors"}</p>
      <nav>
        {servicesOnly?<div className="charter-service-nav">{serviceRecords.map((record,index)=><button type="button" className={selected?.name===record.office.name&&selectedCharter?.service===record.charter.service?"active":""} key={`${record.office.name}-${record.charter.service}`} onClick={()=>{setSelectedOffice(record.office.name);setSelectedService(record.charter.service)}}><b>{String(index+1).padStart(2,"0")}</b><span><strong>{record.charter.service}</strong><small>{record.office.name}</small></span><HugeiconsIcon icon={ArrowRight01Icon}/></button>)}</div>:filteredSectors.map((sector,index)=>{
          const isOpen=query.length>0||openSector===sector.name;
          return <div className="official-department-nav-group" key={sector.name}>
            <button type="button" className={isOpen?"open":""} onClick={()=>setOpenSector(isOpen?"":sector.name)} aria-expanded={isOpen}>
              <b>{String(index+1).padStart(2,"0")}</b>
              <span>{sector.name}</span>
              <small>{sector.offices.length}</small>
              <HugeiconsIcon icon={ArrowRight01Icon}/>
            </button>
            {isOpen&&<ul>{sector.offices.map((office)=><li key={office.name}>
              <button type="button" className={selected?.name===office.name?"active":""} onClick={()=>setSelectedOffice(office.name)}>{office.name}</button>
            </li>)}</ul>}
          </div>;
        })}
      </nav>
      {(servicesOnly?serviceRecords.length===0:filteredSectors.length===0)&&<p className="official-department-empty">No service matches “{query}”.</p>}
    </aside>

    {selected&&<article className="official-department-detail">
      <header>
        <span><HugeiconsIcon icon={Building03Icon}/> Official provincial office</span>
        <p>{selectedSector?.name}</p>
        <h2>{selected.name}</h2>
      </header>

      {!servicesOnly&&<div className="official-department-intro">
        {selected.mandate&&<section><small>Mandate</small><p>{selected.mandate}</p></section>}
        {selected.mission&&<section><small>Service direction</small><p>{selected.mission}</p></section>}
      </div>}

      {!servicesOnly&&selected.services&&<section className="official-department-services">
        <small>Published service areas</small>
        <ol>{selected.services.map((service,index)=><li key={service}><b>{String(index+1).padStart(2,"0")}</b><span>{service}</span></li>)}</ol>
      </section>}

      {!servicesOnly&&selected.organizationChart&&<section className="official-department-structure">
        <small>Office structure</small>
        <h3>{selected.organizationChart.head}</h3>
        <div>{selected.organizationChart.branches.map((branch)=><article key={branch.name}><strong>{branch.name}</strong><p>{branch.detail}</p></article>)}</div>
      </section>}

      {showCitizenCharters&&selectedCharter&&<details className={`official-department-charter${servicesOnly?" service-only-charter":""}`} open={servicesOnly}>
        <summary><span>Citizen’s Charter service guide</span><HugeiconsIcon icon={ArrowRight01Icon}/></summary>
        <div>
          <p className="official-department-charter-name">{selectedCharter.service}</p>
          <dl><div><dt>Classification</dt><dd>{selectedCharter.classification}</dd></div><div><dt>Who may avail</dt><dd>{selectedCharter.eligible}</dd></div></dl>
          <small>Checklist of requirements</small>
          <div className="official-charter-requirements">{selectedCharter.requirements.map((requirement,index)=><div key={`${requirement.item}-${index}`}><b>{String(index+1).padStart(2,"0")}</b><span>{requirement.item}</span><small>{requirement.source}</small></div>)}</div>
          <small>Step-by-step process</small>
          <ol>{selectedCharter.steps.map((step,index)=><li key={`${step.client}-${index}`}><b>{String(index+1).padStart(2,"0")}</b><div><strong>Client action</strong><p>{step.client}</p><strong>Office action</strong><p>{step.agency}</p><span>{step.fees} · {step.time} · {step.responsible}</span></div></li>)}</ol>
          {selectedCharter.note&&<p className="official-department-note">{selectedCharter.note}</p>}
        </div>
      </details>}
    </article>}
  </div>;
}
