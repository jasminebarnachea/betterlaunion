import {NextResponse} from "next/server";

const PSA_BOUNDARIES="https://ulap-nga.georisk.gov.ph/arcgis/rest/services/PSA/Municipal/MapServer/0/query";

export async function GET(request:Request){
 const {searchParams}=new URL(request.url);const municipality=searchParams.get("municipality");const lat=Number(searchParams.get("lat"));const lng=Number(searchParams.get("lng"));
 if(!municipality||!Number.isFinite(lat)||!Number.isFinite(lng))return NextResponse.json({error:"Municipality and coordinates are required"},{status:400});
 const url=new URL(PSA_BOUNDARIES);url.searchParams.set("where","prov_name = 'La Union'");url.searchParams.set("geometry",`${lng},${lat}`);url.searchParams.set("geometryType","esriGeometryPoint");url.searchParams.set("spatialRel","esriSpatialRelIntersects");url.searchParams.set("inSR","4326");url.searchParams.set("outSR","4326");url.searchParams.set("outFields","city_name,prov_name,city_code,psgc_10d");url.searchParams.set("returnGeometry","true");url.searchParams.set("f","geojson");
 try{const response=await fetch(url,{headers:{Accept:"application/geo+json,application/json"},next:{revalidate:604800}});if(!response.ok)throw new Error(`PSA boundary request failed: ${response.status}`);const data=await response.json();const features=(data.features||[]) as Array<{properties?:{city_name?:string};geometry?:unknown}>;const normalized=municipality.toLowerCase().replace(/^city of /,"").replace(/ city$/,"");const feature=features.find(item=>(item.properties?.city_name||"").toLowerCase().replace(/^city of /,"").replace(/ city$/,"")===normalized)||features[0]||null;return NextResponse.json({feature,source:"PSA Municipal Boundary Feature Service"})}catch(error){return NextResponse.json({feature:null,error:error instanceof Error?error.message:"Boundary unavailable"},{status:502})}
}
