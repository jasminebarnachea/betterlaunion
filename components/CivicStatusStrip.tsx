"use client";
import {useEffect,useState} from "react";

export function CivicStatusStrip(){
 const [weather,setWeather]=useState<string>("Checking weather");
 const [rate,setRate]=useState<string>("Live rate");
 useEffect(()=>{
  fetch("/api/weather?lat=16.6159&lng=120.3166").then(r=>r.ok?r.json():Promise.reject()).then(data=>{const value=data?.current?.temperature_2m??data?.temperature;setWeather(Number.isFinite(value)?`${Math.round(value)}°C`:"Weather unavailable")}).catch(()=>setWeather("Weather unavailable"));
  fetch("/api/exchange-rate").then(r=>r.ok?r.json():Promise.reject()).then(data=>setRate(Number.isFinite(data?.rate)?`₱${data.rate.toFixed(2)}`:"Rate unavailable")).catch(()=>setRate("Rate unavailable"));
 },[]);
 return <aside className="civic-status-strip" aria-label="Live civic information"><span><small>Government services</small><b>Provincial Government of La Union</b></span><span><small>GBP</small><b>{rate}</b></span><span><small>Provincial Capitol</small><b>Brgy. II, City of San Fernando</b></span><span><small>Weather</small><b>{weather}</b></span></aside>
}
