import {notFound} from "next/navigation";
import {PublicPortalPage} from "@/components/PublicPortalPage";
import {portalSections} from "@/data/public-portal";

export function generateStaticParams(){return portalSections.map(section=>({feature:section.slug}))}
export default async function FeaturePage({params,searchParams}:{params:Promise<{feature:string}>;searchParams:Promise<{category?:string;resource?:string;office?:string}>}){const [{feature},{category,resource,office}]=await Promise.all([params,searchParams]);const section=portalSections.find(item=>item.slug===feature);if(!section)notFound();const safeSection=section.slug==="transparency"?{...section,links:section.links.map(({metrics:_metrics,table:_table,facts:_facts,...link})=>link)}:section;return <PublicPortalPage section={safeSection} category={category} resource={resource} office={office}/>}
