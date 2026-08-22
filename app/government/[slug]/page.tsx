import Link from "next/link";
import {notFound} from "next/navigation";
import {HugeiconsIcon} from "@hugeicons/react";
import {ArrowLeft01Icon,ArrowUpRight01Icon,ChampionIcon,CheckmarkBadge01Icon} from "@hugeicons/core-free-icons";
import {electionSources,provincialOfficials,representatives} from "@/data/provincial-content";

const leaders=[...provincialOfficials.filter(person=>person.group==="Executive"),...representatives];

export function generateStaticParams(){return leaders.map(person=>({slug:person.slug}));}

export default async function GovernmentProfile({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const person=leaders.find(item=>item.slug===slug);
 if(!person)notFound();
 return <main className="official-profile-page">
  <header><Link href="/government"><HugeiconsIcon icon={ArrowLeft01Icon}/> Back to organizational chart</Link><span>Provincial Government of La Union</span></header>
  <article className="official-profile-hero">
   <figure><img src={person.image} alt={person.name}/></figure>
   <div><small>{person.role}</small><h1>{person.name}</h1><p>{person.detail}</p>{"contact" in person&&person.contact&&<address>{person.contact}</address>}<a href={person.officialProfile} target="_blank" rel="noreferrer">Official profile <HugeiconsIcon icon={ArrowUpRight01Icon}/></a></div>
  </article>
  <section className="official-profile-details">
   <article><HugeiconsIcon icon={ChampionIcon}/><small>2025 election</small><strong>{person.votes?.toLocaleString()}</strong><p>votes in the latest published tally sourced from the COMELEC Media Server</p></article>
   <article><HugeiconsIcon icon={CheckmarkBadge01Icon}/><small>Verification</small><h2>Election references</h2><p>Candidate identity is confirmed by COMELEC’s certified list. The displayed tally was published from COMELEC Media Server data.</p><div><a href={electionSources.comelec} target="_blank" rel="noreferrer">COMELEC record ↗</a><a href={electionSources.tally} target="_blank" rel="noreferrer">Published tally ↗</a></div></article>
  </section>
 </main>;
}
