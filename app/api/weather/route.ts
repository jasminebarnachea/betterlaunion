import {NextResponse} from "next/server";

export async function GET(request:Request){
 const query=new URL(request.url).searchParams,lat=Number(query.get("lat")),lng=Number(query.get("lng"));
 if(!Number.isFinite(lat)||!Number.isFinite(lng))return NextResponse.json({error:"Invalid coordinates"},{status:400});
 try{
  const url=new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude",String(lat));url.searchParams.set("longitude",String(lng));
  url.searchParams.set("current","temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m");
  url.searchParams.set("daily","temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,sunrise,sunset");
  url.searchParams.set("timezone","Asia/Manila");url.searchParams.set("forecast_days","3");
  const data=await fetch(url,{next:{revalidate:900},signal:AbortSignal.timeout(3000)}).then(response=>{if(!response.ok)throw new Error("Weather unavailable");return response.json()});
  const result=NextResponse.json(data);result.headers.set("Cache-Control","public, s-maxage=900, stale-while-revalidate=3600");return result;
 }catch{return NextResponse.json({error:"Weather temporarily unavailable"},{headers:{"Cache-Control":"public, s-maxage=300, stale-while-revalidate=1800"}})}
}
