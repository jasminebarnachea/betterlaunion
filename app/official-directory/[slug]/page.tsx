import Link from "next/link";
import {notFound} from "next/navigation";
import {BrandMark} from "@/components/BrandMark";
import {MegaNav} from "@/components/MegaNav";
import {OfficialDepartmentBrowser} from "@/components/OfficialDepartmentBrowser";
import {OfficialCharterBrowser} from "@/components/OfficialCharterBrowser";
import {HospitalMapDirectory} from "@/components/HospitalMapDirectory";
import {hospitals} from "@/data/provincial-content";
import {municipalityFeatures} from "@/data/municipalities";

const records={
  services:{eyebrow:"Citizen services",title:"Provincial Frontline Services",description:"Provincial services with on-page Citizen’s Charter requirements, client steps, office actions, fees, and processing times.",source:"https://launion.gov.ph/wp-content/uploads/2024/05/PGLU%20CC%202024.pdf"},
  departments:{eyebrow:"Official directory",title:"Provincial Departments",description:"Provincial offices grouped under the published operating structure of the Provincial Government of La Union.",source:"https://launion.gov.ph/department/"},
  hospitals:{eyebrow:"Health network",title:"Provincial Hospitals",description:"Official provincial hospital locations and telephone contacts.",source:"https://launion.gov.ph/hospitals/"},
  "local-governments":{eyebrow:"Local government",title:"City & Municipalities",description:"The component LGUs of La Union with 2024 POPCEN population, income class, district, and barangay count.",source:"https://launion.gov.ph/city-and-municipalities/"},
  resources:{eyebrow:"Public records",title:"Knowledge Resources Hub",description:"Official disclosure, procurement, planning, directory, profile, report, and library collections.",source:"https://launion.gov.ph/knowledge-resources-hub/"},
  contacts:{eyebrow:"Public contact",title:"Provincial Contact Directory",description:"Published Provincial Capitol, hospital, disaster-response, and emergency contact information.",source:"https://launion.gov.ph/contact-us/"},
} as const;

type RecordSlug=keyof typeof records;

const resourceGroups=[
  {name:"Full Disclosure Board",count:13,items:["Annual Appropriation Budget","Annual Budget","Annual Audit Report","Annual Procurement Plan","Fund Utilization","Human Resource Complement","Procurement Monitoring Report","Statement of Indebtedness, Payments & Balances","Statement of Receipts and Expenditures","Supplemental Procurement Plan","Statement of Cash Flows","Bid Results on CWGSCS","Unliquidated Cash Advances"]},
  {name:"Bids and Awards",count:3,items:["Consultancy Services","Goods and Services","Infrastructure"]},
  {name:"Provincial Plans",count:19,items:["Annual Investment Plan","Executive Legislative Agenda","Provincial Development and Physical Framework Plan","Provincial Monitoring Plan","Annual Work and Financial Plan","Road Network Development Plan","Peace and Order Safety Plan","Disaster Risk Reduction Management Plan","Solid Waste Management Plan","Provincial Tourism Plan","GAD Plan and Budget","Provincial Statistical Development Plan","Provincial Development Investment Program","Contingency Plans","Social Development Plan","Local Investment Plan for Health","DRRM-H Plan","Local Youth Development Plan","Provincial Transport Route Plan"]},
  {name:"Provincial Directory & Masterlist",count:14,items:["Public and private elementary schools","Public and private secondary schools","Tertiary schools","Multinational industries","Government and private hospitals","Civil society organizations","Rural and private banks","Technical-vocational education and training","Regional line agencies","Local government units","Tourism attractions"]},
  {name:"Provincial Profile",count:6,items:["Ecological Profile","Gender and Development Profile","PSA La Union Monthly Quick Stat","La Union Quick Facts","Human Resource Complement","Ammom Ba Data? publications"]},
  {name:"Accomplishment Reports",count:3,items:["PGLU Annual Accomplishment Report","GAD Accomplishment Report","Actual Field Monitoring Report"]},
  {name:"Provincial Library",count:3,items:["Online Public Access Catalog","E-book Resources","National Library of the Philippines Portal"]},
] as const;

const contacts=[
  ["Provincial Capitol","(072) 242-5550 / 888-6035 / 888-3608 / 888-4453"],
  ["PDRRMO","0998-561-1519"],
  ["National emergency","911"],
  ...hospitals.map((hospital)=>[hospital.name,hospital.phones]),
];

export function generateStaticParams(){return Object.keys(records).map((slug)=>({slug}));}

export default async function OfficialDirectoryPage({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{office?:string}>}){
  const [{slug},{office}]=await Promise.all([params,searchParams]);
  if(!(slug in records))notFound();
  const record=records[slug as RecordSlug];
  return <main className={`official-data-page${slug==="local-governments"?" municipality-dashboard-page":""}`}>
    <header className="official-data-header"><BrandMark href="/"/><MegaNav/><Link href="/#services">← Official information</Link></header>
    <section className="official-data-hero"><span>{record.eyebrow}</span><h1>{record.title}</h1><p>{record.description}</p></section>
    <section className="official-data-content">
      {slug==="services"&&<OfficialCharterBrowser/>}
      {slug==="departments"&&<OfficialDepartmentBrowser initialOffice={office} showCitizenCharters={false}/>} 
      {slug==="hospitals"&&<HospitalMapDirectory/>}
      {slug==="local-governments"&&<div className="official-record-table official-lgu-table"><div className="official-record-row official-record-head"><b>LGU</b><b>District</b><b>Population</b><b>Income class</b><b>Barangays</b></div>{municipalityFeatures.map((town)=><Link href={`/map?municipality=${town.slug}`} className="official-record-row" key={town.slug}><strong>{town.name}</strong><span>{town.district}</span><span>{town.population.toLocaleString()}</span><span>{town.incomeClass} Class</span><span>{town.barangayCount}</span></Link>)}</div>}
      {slug==="resources"&&resourceGroups.map((group,index)=><details name="official-resource-groups" className="official-data-group official-resource-group" key={group.name}><summary><b>{String(index+1).padStart(2,"0")}</b><h2>{group.name}</h2><span>{group.count} categories</span><i>⌄</i></summary><ul>{group.items.map((item)=><li key={item}>{item}</li>)}</ul></details>)}
      {slug==="contacts"&&<div className="official-record-table"><div className="official-record-row official-record-head"><b>Office or facility</b><b>Published contact</b></div>{contacts.map(([name,phone])=><div className="official-record-row" key={name}><strong>{name}</strong><a href={`tel:${phone.split("/")[0].replace(/[^+\d]/g,"")}`}>{phone}</a></div>)}</div>}
    </section>
    <footer className="official-data-source"><span>Source checked against the Provincial Government of La Union and PSA PSGC.</span><a href={record.source} target="_blank" rel="noreferrer">Open official source ↗</a></footer>
  </main>;
}
