"use client";

import boundaries from "@/data/la-union-municipalities-simplified.json";
import {municipalities} from "@/data/municipalities";

type Geometry={type:string;coordinates:unknown};
type Feature={properties?:{city_name?:string};geometry:Geometry};
type Point=[number,number];

const features=boundaries.features as unknown as Feature[];
const points:Point[]=[];
features.forEach(feature=>collectPoints(feature.geometry.coordinates,points));
const minLng=Math.min(...points.map(point=>point[0]));
const maxLng=Math.max(...points.map(point=>point[0]));
const minLat=Math.min(...points.map(point=>point[1]));
const maxLat=Math.max(...points.map(point=>point[1]));
const width=600,height=1300,pad=24;

export function ProvinceBoundaryMap({highlightedSlug,onSelect,onHover}:{highlightedSlug:string|null;onSelect:(slug:string)=>void;onHover:(slug:string|null)=>void}){
 return <svg className="province-boundary-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Municipal boundary map of La Union">
  <g className="boundary-shapes">{features.map(feature=>{const name=feature.properties?.city_name||"";const town=municipalities.find(item=>normalize(item.name)===normalize(name));if(!town)return null;return <path key={town.slug} d={geometryPath(feature.geometry)} className={town.slug===highlightedSlug?"active":""} tabIndex={0} aria-label={town.name} onPointerEnter={()=>onHover(town.slug)} onPointerLeave={()=>onHover(null)} onFocus={()=>onHover(town.slug)} onBlur={()=>onHover(null)} onClick={()=>onSelect(town.slug)}><title>{town.name}</title></path>})}</g>
  <g className="boundary-labels" aria-hidden="true">{features.map(feature=>{const name=feature.properties?.city_name||"";const town=municipalities.find(item=>normalize(item.name)===normalize(name));if(!town)return null;const [x,y]=featureCenter(feature.geometry);const lines=town.name==="San Fernando City"?["San Fernando","City"]:town.name==="Santo Tomas"?["Santo","Tomas"]:[town.name];return <text key={town.slug} x={x} y={y-(lines.length-1)*9} textAnchor="middle" dominantBaseline="middle">{lines.map((line,index)=><tspan key={line} x={x} dy={index?20:0}>{line}</tspan>)}</text>})}</g>
 </svg>
}

function normalize(value:string){return value.toLowerCase().replace(/^city of /,"").replace(/ city$/,"").trim()}
function collectPoints(value:unknown,result:Point[]){if(!Array.isArray(value))return;if(value.length>=2&&typeof value[0]==="number"&&typeof value[1]==="number"){result.push([value[0],value[1]]);return}value.forEach(item=>collectPoints(item,result))}
function rings(value:unknown):Point[][]{const result:Point[][]=[];const visit=(item:unknown)=>{if(!Array.isArray(item)||!item.length)return;if(Array.isArray(item[0])&&typeof item[0][0]==="number"){result.push(item as Point[]);return}item.forEach(visit)};visit(value);return result}
function project([lng,lat]:Point):Point{return[pad+(lng-minLng)/(maxLng-minLng)*(width-pad*2),pad+(maxLat-lat)/(maxLat-minLat)*(height-pad*2)]}
function geometryPath(geometry:Geometry){return rings(geometry.coordinates).map(ring=>ring.map((point,index)=>{const[x,y]=project(point);return`${index?"L":"M"}${x.toFixed(1)},${y.toFixed(1)}`}).join(" ")+" Z").join(" ")}
function featureCenter(geometry:Geometry):Point{const geometryPoints:Point[]=[];collectPoints(geometry.coordinates,geometryPoints);const xs=geometryPoints.map(point=>point[0]),ys=geometryPoints.map(point=>point[1]);return project([(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2])}
