import Link from "next/link";
import {notFound} from "next/navigation";
import {HugeiconsIcon} from "@hugeicons/react";
import {ArrowLeft01Icon,ArrowUpRight01Icon,CheckmarkBadge01Icon} from "@hugeicons/core-free-icons";
import {provincialOfficials,representatives} from "@/data/provincial-content";

const leaders=[...provincialOfficials.filter(person=>person.group==="Executive"),...representatives];

export function generateStaticParams(){return leaders.map(person=>({slug:person.slug}));}

export default async function GovernmentProfile({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const person=leaders.find(item=>item.slug===slug);
 if(!person)notFound();
 return <main className="official-profile-page">
  <header><Link href="/government"><HugeiconsIcon icon={ArrowLeft01Icon}/> Back to organizational chart</Link><Link href="/">Hero page →</Link></header>
  <article className="official-profile-hero">
   <figure><img src={person.image} alt={person.name}/></figure>
   <div><small>{person.role}</small><h1>{person.name}</h1>{"contact" in person&&person.contact&&<address>{person.contact}</address>}<a href={person.officialProfile} target="_blank" rel="noreferrer">Official profile <HugeiconsIcon icon={ArrowUpRight01Icon}/></a></div>
  </article>
  <section className="official-profile-details">
   <article><HugeiconsIcon icon={CheckmarkBadge01Icon}/><small>Verification</small><h2>Official profile</h2><p>Use the linked government page for the officeholder’s current official biography, role, and contact information.</p></article>
  </section>
 </main>;
}
