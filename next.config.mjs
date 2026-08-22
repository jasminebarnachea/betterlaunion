import {PHASE_DEVELOPMENT_SERVER} from "next/constants.js";

export default function nextConfig(phase){
 return {
  distDir:phase===PHASE_DEVELOPMENT_SERVER?".next-dev-runtime":".next",
  outputFileTracingRoot:process.cwd(),
  webpack(config,{dev}){
   if(dev)config.cache=false;
   return config;
  }
 };
}
