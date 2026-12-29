import {readFileSync} from "node:fs";
import path from "node:path";
import {NextResponse} from "next/server";

type GeoRiskFeature={type:"Feature";properties:{name:string;kind:"barangay";municipality:string;psgc?:string};geometry:{type:"Polygon"|"MultiPolygon";coordinates:unknown}};
type Collection={type:"FeatureCollection";features:GeoRiskFeature[]};

// COD-AB (OCHA HDX / NAMRIA-PSA) barangay boundaries for La Union, extracted once
// into data/la-union-barangays.geojson. The previous GeoRisk upstream now requires
// an access token, so boundaries are served from this bundled snapshot instead.
let cache:Collection|null=null;
function loadCollection():Collection{
 if(cache)return cache;
 const file=path.join(process.cwd(),"data","la-union-barangays.geojson");
 const raw=JSON.parse(readFileSync(file,"utf8")) as {features:{properties:{name:string;municipality:string;psgc?:string};geometry:GeoRiskFeature["geometry"]}[]};
 cache={type:"FeatureCollection",features:raw.features.map(feature=>({
  type:"Feature" as const,
  properties:{name:feature.properties.name,kind:"barangay" as const,municipality:feature.properties.municipality,psgc:feature.properties.psgc},
  geometry:feature.geometry,
 }))};
 return cache;
}

const normalize=(value:string)=>value
 .toLowerCase()
 .replace(/\(capital\)/g,"")
 .replace(/^city of /,"")
 .replace(/ city$/,"")
 .replace(/[^a-z0-9]+/g," ")
 .trim();

export async function GET(request:Request){
 const municipality=new URL(request.url).searchParams.get("municipality")?.trim();
 if(!municipality)return NextResponse.json({error:"Municipality is required"},{status:400});
 const target=normalize(municipality);
 const features=loadCollection().features.filter(feature=>normalize(feature.properties.municipality)===target);
 return NextResponse.json({type:"FeatureCollection",features},{headers:{"Cache-Control":"public, max-age=86400, stale-while-revalidate=604800"}});
}
