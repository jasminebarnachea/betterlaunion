export default function nextConfig(){
 return {
  outputFileTracingRoot:process.cwd(),
  allowedDevOrigins:["192.168.100.66","192.168.100.6"],
  images:{
   remotePatterns:[
    {protocol:"https",hostname:"launion.gov.ph"},
    {protocol:"https",hostname:"upload.wikimedia.org"},
    {protocol:"https",hostname:"www.gamintraveler.com"},
    {protocol:"https",hostname:"www.launiontayo.com.ph"},
    {protocol:"https",hostname:"mycupoftin.com"},
    {protocol:"https",hostname:"i0.wp.com"},
    {protocol:"https",hostname:"ph.rappler.com"},
    {protocol:"https",hostname:"www.comelec.gov.ph"},
    {protocol:"https",hostname:"www.congress.gov.ph"}
   ],
   formats:["image/avif","image/webp"]
  }
 };
}
