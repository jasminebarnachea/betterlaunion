import {NextResponse} from "next/server";

export const revalidate=3600;

const supported=new Set(["USD","EUR","GBP","JPY","AUD","CAD","SGD","KRW"]);

export async function GET(request:Request){
 try{
  const requested=new URL(request.url).searchParams.get("from")?.toUpperCase()??"GBP";
  const base=supported.has(requested)?requested:"GBP";
  const response=await fetch(`https://api.frankfurter.app/latest?from=${base}&to=PHP`,{next:{revalidate:3600},signal:AbortSignal.timeout(4000)});
  if(!response.ok)throw new Error("Exchange-rate provider unavailable");
  const data=await response.json();
  return NextResponse.json({base,quote:"PHP",rate:data?.rates?.PHP??null,date:data?.date??null,source:"Frankfurter / ECB reference rates"});
 }catch{
  return NextResponse.json({base:"GBP",quote:"PHP",rate:null,date:null},{headers:{"Cache-Control":"public, s-maxage=300, stale-while-revalidate=3600"}});
 }
}
