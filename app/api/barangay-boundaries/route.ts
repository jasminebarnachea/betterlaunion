import {NextResponse} from "next/server";

type GeoRiskFeature={type:"Feature";properties:{brgy_name?:string;city_name?:string;prov_name?:string;psgc_10d?:string};geometry:{type:"Polygon"|"MultiPolygon";coordinates:unknown}};
const SERVICE="https://ulap-nga.georisk.gov.ph/arcgis/rest/services/PSA/BarangayPopMF/MapServer/0/query";

export async function GET(request:Request){
 const municipality=new URL(request.url).searchParams.get("municipality")?.trim();
 if(!municipality)return NextResponse.json({error:"Municipality is required"},{status:400});
 const serviceMunicipality=/san fernando/i.test(municipality)?"City of San Fernando":municipality;
 const url=new URL(SERVICE);
 url.searchParams.set("where",`prov_name='La Union' AND city_name='${serviceMunicipality.replaceAll("'","''")}'`);
 url.searchParams.set("outFields","brgy_name,city_name,prov_name,psgc_10d");
 url.searchParams.set("returnGeometry","true");
 url.searchParams.set("outSR","4326");
 url.searchParams.set("f","geojson");
 try{
  const response=await fetch(url,{headers:{Accept:"application/geo+json, application/json"},next:{revalidate:604800},signal:AbortSignal.timeout(4500)});
  if(!response.ok)throw new Error(`GeoRisk request failed: ${response.status}`);
  const collection=await response.json() as {features?:GeoRiskFeature[]};
  const features=(collection.features||[]).filter(feature=>feature.properties.brgy_name&&(feature.geometry.type==="Polygon"||feature.geometry.type==="MultiPolygon")).map(feature=>({type:"Feature" as const,properties:{name:feature.properties.brgy_name!,kind:"barangay" as const,psgc:feature.properties.psgc_10d,source:"GeoRisk Philippines / PSA"},geometry:feature.geometry}));
  return NextResponse.json({type:"FeatureCollection",features},{headers:{"Cache-Control":"public, max-age=86400, stale-while-revalidate=604800"}});
 }catch(error){
  return NextResponse.json({type:"FeatureCollection",features:[],error:error instanceof Error?error.message:"Barangay boundaries unavailable"},{headers:{"Cache-Control":"public, s-maxage=300, stale-while-revalidate=3600"}});
 }
}
