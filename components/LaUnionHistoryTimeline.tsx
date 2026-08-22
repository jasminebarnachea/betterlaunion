"use client";

import {useState} from "react";

const milestones = [
  {year:"1571",title:"Spanish colonization of Ilokos",text:"On June 24, Spanish forces began the colonization of the Ilokos region."},
  {year:"1572",title:"Juan de Salcedo reaches Agoo",text:"In June, conquistadores led by Juan de Salcedo landed in Agoo, then part of Pangasinan and known as El Puerto de Japón."},
  {year:"1818",title:"The original Ilokos province is divided",text:"The original Ilokos province was separated into Ilocos Norte and Ilocos Sur."},
  {year:"1846",title:"The proposal for a new province",text:"After Abra was organized as a separate province, Governor-General Narciso Clavería approved a proposal on October 29 to unite selected areas of Pangasinan, Ilocos, and the Cordillera into a new province."},
  {year:"1850",title:"La Union is founded",text:"On March 2, Governor-General Antonio María Blanco signed the Superior Decreto establishing La Union as a political-military government."},
  {year:"1854",title:"Royal confirmation",text:"On April 18, Queen Isabella II of Spain issued the royal decree confirming the creation of La Union."},
  {year:"1860",title:"Commerce and agriculture advance",text:"The province recorded significant commercial and agricultural progress, driven primarily by tobacco."},
  {year:"1896",title:"Revolution reaches La Union",text:"The Philippine Revolution reached the province. Native priests and civic leaders were arrested, the seven Balaoan martyrs were executed, and Mariano García of Santo Tomas was shot on May 22, intensifying the local resistance."},
  {year:"1898",title:"Revolutionary government",text:"General Manuel Tinio liberated La Union and served as de facto governor before Dr. Lucino Almeida assumed provincial leadership."},
  {year:"1901",title:"Provincial president appointed",text:"General Emilio Aguinaldo appointed Dr. Lucino Almeida as Presidente Provincial."},
  {year:"1902",title:"First civil governor",text:"Don Joaquín Ortega became La Union’s first elected civil governor."},
  {year:"1947–1963",title:"New municipalities are formed",text:"San Gabriel, Pugo, and Sudipen became municipalities in 1947; Santol followed in 1949, Burgos in 1962, and Bagulin in 1963."},
  {year:"1997",title:"Provincial history is published",text:"La Union: The Making of a Province, 1850–1921 was published as the province’s first historical book."},
  {year:"1998",title:"San Fernando becomes a city",text:"San Fernando attained cityhood through the initiative of First District Representative Victor F. Ortega and Mayor Manuel C. Ortega."},
  {year:"2001",title:"Pamana ng Lahi",text:"La Union received the national Pamana ng Lahi recognition."},
  {year:"2006",title:"Performance Governance System",text:"The Provincial Government entered the Performance Governance System and adopted its vision of becoming the Heart of Agri-Tourism in Northern Luzon by 2025."},
  {year:"2012",title:"Governance performance recognized",text:"La Union was recognized among the Philippines’ best-performing provinces."},
  {year:"2017",title:"Surfing Break Hall of Fame",text:"The La Union Surfing Break received Hall of Fame recognition."},
  {year:"2019",title:"Southeast Asian Games host",text:"La Union served as a host province for the 30th Southeast Asian Games."},
  {year:"2022",title:"A historic governorship",text:"Raphaelle Veronica “Rafy” Ortega-David became La Union’s first woman and youngest governor."},
  {year:"2023",title:"World Surf League",text:"La Union hosted a World Surf League event, reinforcing its position as a major surfing destination."},
];

export function LaUnionHistoryTimeline(){
  const [active,setActive]=useState(4);
  return <section className="history-experience" aria-labelledby="history-title">
    <header className="history-status">
      <span className="history-spinner" aria-hidden="true"/>
      <div><small>Provincial archive · 1571–2023</small><b>La Union historical record</b></div>
      <time>{milestones.length} milestones</time>
    </header>
    <div className="history-intro">
      <p>From union to province</p>
      <h1 id="history-title">The history of<br/>La Union, in text.</h1>
      <span>The province’s official image-based chronology has been converted into a readable, searchable, and interactive timeline. Select a milestone to bring its story forward.</span>
    </div>
    <div className="history-timeline">
      <svg className="history-path" viewBox="0 0 100 1540" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 0v90c0 45-24 45-24 90v110c0 50 48 50 48 100v130c0 45-40 45-40 90v140c0 45 34 45 34 90v150c0 42-36 42-36 84v140c0 50 42 50 42 100v246"/>
      </svg>
      <ol>
        {milestones.map((item,index)=><li key={`${item.year}-${item.title}`} className={active===index?"active":""} style={{"--delay":`${Math.min(index,10)*35}ms`} as React.CSSProperties}>
          <button type="button" onClick={()=>setActive(index)} onMouseEnter={()=>setActive(index)} aria-expanded={active===index}>
            <span className="history-node">{String(index+1).padStart(2,"0")}</span>
            <time>{item.year}</time>
            <div><h2>{item.title}</h2><p>{item.text}</p></div>
          </button>
        </li>)}
      </ol>
    </div>
    <footer><b>Source</b><span>Provincial Government of La Union · History</span><span>Historical wording has been lightly edited for clarity and accessibility.</span></footer>
  </section>
}
