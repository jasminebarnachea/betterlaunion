import {NextRequest,NextResponse} from "next/server";

export async function GET(request:NextRequest){
 const key=process.env.GOOGLE_MAPS_API_KEY;const name=request.nextUrl.searchParams.get("name");
 if(!key||!name||!name.startsWith("places/"))return new NextResponse("Missing photo",{status:404});
 const response=await fetch(`https://places.googleapis.com/v1/${name}/media?maxWidthPx=900&maxHeightPx=650&skipHttpRedirect=true&key=${key}`,{cache:"no-store"});
 if(!response.ok)return new NextResponse("Photo unavailable",{status:404});
 const data=await response.json() as {photoUri?:string};
 return data.photoUri?NextResponse.redirect(data.photoUri):new NextResponse("Photo unavailable",{status:404});
}
