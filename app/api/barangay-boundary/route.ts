import {NextResponse} from "next/server";

export async function GET(request:Request){
 const {searchParams}=new URL(request.url),barangay=searchParams.get("barangay"),municipality=searchParams.get("municipality");
 if(!barangay||!municipality)return NextResponse.json({feature:null,error:"Barangay and municipality are required"},{status:400});
 const url=new URL("https://nominatim.openstreetmap.org/search");
 url.searchParams.set("q",`${barangay}, ${municipality}, La Union, Philippines`);url.searchParams.set("format","jsonv2");url.searchParams.set("polygon_geojson","1");url.searchParams.set("limit","3");
 try{const response=await fetch(url,{headers:{"User-Agent":"ELYU-GO municipality-map prototype","Accept-Language":"en"},next:{revalidate:604800}});if(!response.ok)throw new Error(`Nominatim request failed: ${response.status}`);const results=await response.json() as Array<{display_name:string;geojson?:{type:string;coordinates:unknown}}>;const result=results.find(item=>item.geojson&&/la union/i.test(item.display_name))||results.find(item=>item.geojson);return NextResponse.json({feature:result?.geojson?{type:"Feature",properties:{name:barangay,kind:"barangay"},geometry:result.geojson}:null},{headers:{"Cache-Control":"public, max-age=86400, stale-while-revalidate=604800"}})}catch(error){return NextResponse.json({feature:null,error:error instanceof Error?error.message:"Barangay boundary unavailable"},{status:502})}
}
