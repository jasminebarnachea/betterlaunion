import {NextResponse} from "next/server";
import municipalCache from "@/data/municipal-cache.json";

const cache=municipalCache as Record<string,unknown>;

export async function GET(request:Request){
 const slug=new URL(request.url).searchParams.get("slug")||"";
 const record=cache[slug];
 if(!record)return NextResponse.json({officials:[],barangays:[]},{status:404});
 const response=NextResponse.json(record);
 response.headers.set("Cache-Control","public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800");
 return response;
}
