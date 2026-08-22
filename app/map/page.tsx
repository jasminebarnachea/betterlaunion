import {MunicipalityProfile} from "@/components/MunicipalityProfile";
import {municipalities} from "@/data/municipalities";

export default async function MapPage({searchParams}:{searchParams:Promise<{municipality?:string}>}){
 const query=await searchParams;
 const initialSlug=query.municipality&&municipalities.some(town=>town.slug===query.municipality)?query.municipality:"san-fernando-city";
 return <MunicipalityProfile initialSlug={initialSlug}/>;
}
