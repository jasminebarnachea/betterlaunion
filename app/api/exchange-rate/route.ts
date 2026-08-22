import {NextResponse} from "next/server";

export const revalidate=3600;

export async function GET(){
 try{
  const response=await fetch("https://api.frankfurter.app/latest?from=GBP&to=PHP",{next:{revalidate:3600},signal:AbortSignal.timeout(4000)});
  if(!response.ok)throw new Error("Exchange-rate provider unavailable");
  const data=await response.json();
  return NextResponse.json({base:"GBP",quote:"PHP",rate:data?.rates?.PHP??null,date:data?.date??null});
 }catch{
  return NextResponse.json({base:"GBP",quote:"PHP",rate:null,date:null},{headers:{"Cache-Control":"public, s-maxage=300, stale-while-revalidate=3600"}});
 }
}
