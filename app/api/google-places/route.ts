import {NextRequest,NextResponse} from "next/server";

export async function GET(request:NextRequest){
 const municipality=request.nextUrl.searchParams.get("municipality")||"San Juan";
 const category=request.nextUrl.searchParams.get("category")||"coffee shops";
 const geoKey=process.env.GEOAPIFY_API_KEY||process.env.GEOAPIFY_BACKUP_API_KEY||process.env.GEOAPIFY_SECOND_BACKUP_API_KEY;
 if(geoKey){
  try{
  const categories:Record<string,string>={"coffee shops":"catering.cafe,catering.cafe.coffee,catering.cafe.coffee_shop","beaches":"beach","restaurants":"catering.restaurant,catering.fast_food,catering.food_court","hotels and resorts":"accommodation.hotel,accommodation.resort,accommodation.guest_house","waterfalls":"natural.water,tourism.attraction","heritage attractions":"heritage,tourism.sights","tourist activities":"activity,sport,tourism.attraction","local shops":"commercial"};
  const geocodeUrl=new URL("https://api.geoapify.com/v1/geocode/search");geocodeUrl.searchParams.set("text",`${municipality}, La Union, Philippines`);geocodeUrl.searchParams.set("type","city");geocodeUrl.searchParams.set("filter","countrycode:ph");geocodeUrl.searchParams.set("limit","1");geocodeUrl.searchParams.set("format","json");geocodeUrl.searchParams.set("apiKey",geoKey);
  const geoResponse=await fetch(geocodeUrl,{next:{revalidate:86400},signal:AbortSignal.timeout(2500)});if(!geoResponse.ok)throw new Error("Geoapify geocoding unavailable");const geoData=await geoResponse.json() as {results?:Array<{place_id:string;lon:number;lat:number;bbox?:{lon1:number;lat1:number;lon2:number;lat2:number}}>};const area=geoData.results?.[0];
  if(!area)return NextResponse.json({configured:true,provider:"Geoapify",places:[],message:"Municipality boundary was not found."});
  const placesUrl=new URL("https://api.geoapify.com/v2/places");placesUrl.searchParams.set("categories",categories[category]||"tourism.attraction");placesUrl.searchParams.set("filter",`place:${area.place_id}`);placesUrl.searchParams.set("bias",`proximity:${area.lon},${area.lat}`);placesUrl.searchParams.set("limit","80");placesUrl.searchParams.set("apiKey",geoKey);
  const placesResponse=await fetch(placesUrl,{next:{revalidate:3600},signal:AbortSignal.timeout(2500)});if(!placesResponse.ok)throw new Error("Geoapify places unavailable");
  const placesData=await placesResponse.json() as {features?:Array<{properties:{place_id?:string;name?:string;formatted?:string;address_line1?:string;address_line2?:string;lat?:number;lon?:number;categories?:string[]}}>};const raw=(placesData.features||[]).filter(x=>x.properties.name);const features=Array.from(new Map(raw.map(x=>[x.properties.place_id||`${x.properties.lat}-${x.properties.lon}-${x.properties.name}`,x])).values());
  return NextResponse.json({configured:true,provider:"Geoapify",total:features.length,places:features.map(({properties:p})=>({id:p.place_id||`${p.lat}-${p.lon}-${p.name}`,name:p.name,address:p.formatted||[p.address_line1,p.address_line2].filter(Boolean).join(", "),lat:p.lat,lng:p.lon,mapsUrl:`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=18/${p.lat}/${p.lon}`,categories:p.categories||[]}))},{headers:{"Cache-Control":"public, s-maxage=3600, stale-while-revalidate=86400"}});
  }catch{
   return NextResponse.json({configured:false,provider:"Geoapify",places:[],message:"Live places are temporarily unavailable."},{headers:{"Cache-Control":"public, s-maxage=300, stale-while-revalidate=3600"}});
  }
 }
 return NextResponse.json({configured:false,provider:"Geoapify",places:[],message:"Add GEOAPIFY_API_KEY to enable live place cards."});
}
