"use client";

import {useEffect,useMemo,useState} from "react";

const currencies=["USD","EUR","GBP","JPY","AUD","CAD","SGD","KRW"] as const;

export function CurrencySwapCard(){
 const [currency,setCurrency]=useState<(typeof currencies)[number]>("USD");
 const [amount,setAmount]=useState("100");
 const [rate,setRate]=useState<number|null>(null);
 const [date,setDate]=useState<string|null>(null);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
  const controller=new AbortController();setLoading(true);
  fetch(`/api/exchange-rate?from=${currency}`,{signal:controller.signal}).then(r=>r.ok?r.json():Promise.reject()).then(data=>{setRate(Number.isFinite(data.rate)?data.rate:null);setDate(data.date??null)}).catch(()=>setRate(null)).finally(()=>setLoading(false));
  return()=>controller.abort();
 },[currency]);
 const converted=useMemo(()=>{const value=Number(amount);return rate&&Number.isFinite(value)?value*rate:null},[amount,rate]);
 return <section className="currency-swap-card" aria-labelledby="currency-card-title">
  <div className="currency-card-head"><div><span>Live reference conversion</span><h2 id="currency-card-title">Foreign currency to Philippine peso</h2></div><b>PHP</b></div>
  <label className="currency-field"><span>You send</span><div><input inputMode="decimal" value={amount} onChange={event=>setAmount(event.target.value)} aria-label="Foreign currency amount"/><select value={currency} onChange={event=>setCurrency(event.target.value as (typeof currencies)[number])} aria-label="Source currency">{currencies.map(code=><option key={code}>{code}</option>)}</select></div></label>
  <div className="currency-swap-line" aria-hidden="true"><i>↓</i><span>{rate?`1 ${currency} = ${rate.toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:4})} PHP`:"Reference rate unavailable"}</span></div>
  <div className="currency-result"><span>You receive</span><strong>{loading?"Updating…":converted?.toLocaleString("en-PH",{style:"currency",currency:"PHP",maximumFractionDigits:2})??"Unavailable"}</strong><small>{date?`Reference date ${date}`:"Try again shortly"} · Indicative only</small></div>
 </section>
}
