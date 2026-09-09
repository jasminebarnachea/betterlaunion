"use client";

import {useState} from "react";
import dynamic from "next/dynamic";
import {HugeiconsIcon} from "@hugeicons/react";
import {Call02Icon,Hospital01Icon} from "@hugeicons/core-free-icons";
import {hospitals} from "@/data/provincial-content";

const Province3DMap=dynamic(()=>import("@/components/Province3DMap").then((module)=>module.Province3DMap),{
  loading:()=> <div className="map-loading-placeholder" aria-label="Loading hospital map"/>,
});

const slugForLocation=(location:string)=>location.toLowerCase().replace(/\s+/g,"-");
const telephoneHref=(phone:string)=>`tel:${phone.replace(/[^+\d]/g,"")}`;

export function HospitalMapDirectory(){
  const [selectedName,setSelectedName]=useState(hospitals[0]?.name??"");
  const selected=hospitals.find((hospital)=>hospital.name===selectedName)??hospitals[0];
  const selectedSlug=selected?slugForLocation(selected.location):null;

  const focusTown=(slug:string)=>{
    const hospital=hospitals.find((entry)=>slugForLocation(entry.location)===slug);
    if(hospital)setSelectedName(hospital.name);
  };

  return <div className="hospital-map-directory">
    <div className="hospital-map-stage">
      <Province3DMap selectedSlug={selectedSlug} focusLabel={selected?.name} focusScale={1.08} onSelectTown={focusTown} onSelect={focusTown}/>
    </div>
    <aside className="hospital-map-sidebar" aria-label="Provincial hospital locations and telephone contacts">
      <header><HugeiconsIcon icon={Hospital01Icon}/><div><span>Health network</span><strong>{hospitals.length} provincial facilities</strong></div></header>
      <div className="hospital-map-list">
        {hospitals.map((hospital,index)=>{
          const active=hospital.name===selected?.name;
          return <button className={active?"active":""} type="button" onClick={()=>setSelectedName(hospital.name)} aria-pressed={active} key={hospital.name}>
              <b>{String(index+1).padStart(2,"0")}</b>
              <span><small>{hospital.location}</small><strong>{hospital.name}</strong></span>
            </button>;
        })}
      </div>
      {selected&&<div className="hospital-contact-panel"><span>Published telephone contacts</span>{selected.phones.split("·").map((phone)=>phone.trim()).filter(Boolean).map((number)=><a href={telephoneHref(number)} key={number}><HugeiconsIcon icon={Call02Icon}/>{number}</a>)}</div>}
    </aside>
  </div>;
}
