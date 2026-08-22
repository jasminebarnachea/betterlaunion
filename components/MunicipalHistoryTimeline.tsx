"use client";

import {useMemo,useState} from "react";

type Milestone={year:string;title:string;text:string};

const sentenceList=(text:string)=>text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(item=>item.trim()).filter(Boolean)||[];
const compactText=(text:string,limit=330)=>text.length<=limit?text:`${text.slice(0,limit).replace(/\s+\S*$/,"").trim()}…`;

const milestoneTitle=(sentence:string)=>{
  const value=sentence.toLowerCase();
  if(value.includes("founded")||value.includes("established")||value.includes("became a municipality")) return "Municipal foundation";
  if(value.includes("joined la union")||value.includes("province was created")) return "Becoming part of La Union";
  if(value.includes("renamed")||value.includes("name came")||value.includes("name is believed")) return "The name and local identity";
  if(value.includes("world war")||value.includes("occupation")||value.includes("resistance")) return "War, resistance, and resilience";
  if(value.includes("cityhood")||value.includes("became a city")) return "A new civic chapter";
  if(value.includes("church")||value.includes("shrine")||value.includes("mission")) return "Faith and built heritage";
  return "A defining local milestone";
};

function buildMilestones(name:string,history:string,today:string):Milestone[]{
  const sentences=sentenceList(history);
  const dated:Milestone[]=[];
  const usedYears=new Set<string>();

  sentences.forEach((sentence)=>{
    const years=sentence.match(/\b(?:15|16|17|18|19|20)\d{2}(?:[–-]\d{2,4})?\b/g)||[];
    years.forEach((year)=>{
      if(!usedYears.has(year)){
        usedYears.add(year);
        dated.push({year,title:milestoneTitle(sentence),text:compactText(sentence)});
      }
    });
  });

  const milestones:Milestone[]=[];
  const originText=sentences.find(sentence=>!/(?:15|16|17|18|19|20)\d{2}/.test(sentence))||sentences[0]||history;
  milestones.push({year:"Origins",title:`The beginnings of ${name}`,text:compactText(originText)});
  milestones.push(...dated.slice(0,4));

  if(milestones.length<3&&sentences[1]){
    milestones.push({year:"Heritage",title:"Community identity takes shape",text:compactText(sentences[1])});
  }

  milestones.push({year:"Today",title:`${name} in the present`,text:compactText(today)});
  return milestones;
}

export function MunicipalHistoryTimeline({name,history,today}:{name:string;history:string;today:string}){
  const milestones=useMemo(()=>buildMilestones(name,history,today),[name,history,today]);
  const [active,setActive]=useState(0);

  return <div className="municipal-history-experience">
    <header className="municipal-history-summary">
      <div><small>Local historical record</small><strong>{name} through time</strong></div>
      <span>{milestones.length} chapters</span>
    </header>
    <ol className="municipal-history-timeline">
      {milestones.map((item,index)=><li className={active===index?"active":""} key={`${item.year}-${index}`}>
        <button type="button" onClick={()=>setActive(index)} onMouseEnter={()=>setActive(index)} aria-expanded={active===index}>
          <span className="municipal-history-index">{String(index+1).padStart(2,"0")}</span>
          <time>{item.year}</time>
          <div><h3>{item.title}</h3><p>{item.text}</p></div>
        </button>
      </li>)}
    </ol>
    <p className="municipal-history-note">Historical language is lightly edited for clarity. Dates are drawn from the municipality record displayed by Better La Union.</p>
  </div>;
}
