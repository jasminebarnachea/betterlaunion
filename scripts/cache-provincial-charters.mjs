import {writeFile} from "node:fs/promises";

const offices={
 "Provincial Engineering Office":"https://launion.gov.ph/department/office-of-the-provincial-engineer-2/",
 "Office of the Provincial Assessor":"https://launion.gov.ph/department/office-of-the-provincial-assessor/",
 "Office of the Provincial Planning and Development Coordinator":"https://launion.gov.ph/department/provincial-planning-development-office/",
 "OPG – Information and Communications Technology Unit":"https://launion.gov.ph/department/information-communication-technology-unit/",
 "Office of the Provincial Agriculturist":"https://launion.gov.ph/department/office-of-the-provincial-agriculturist-2/",
 "Office of the Provincial Veterinarian":"https://launion.gov.ph/department/office-of-the-provincial-veterinarian-2/",
 "La Union Provincial Tourism Office":"https://launion.gov.ph/department/la-union-provincial-tourism-office/",
 "Local Economic, Enterprise and Investments Promotions Office":"https://launion.gov.ph/department/local-economic-enterprise-investments-and-promotion-office/",
 "Provincial Social Welfare & Development Office":"https://launion.gov.ph/department/provincial-social-welfare-and-development-office/",
 "Provincial Health Office":"https://launion.gov.ph/department/provincial-health-office-2/",
 "Bacnotan District Hospital":"https://launion.gov.ph/department/bacnotan-district-hospital-2/",
 "Balaoan District Hospital":"https://launion.gov.ph/department/balaoan-district-hospital-2/",
 "Caba District Hospital":"https://launion.gov.ph/department/caba-district-hospital-2/",
 "Naguilian District Hospital":"https://launion.gov.ph/department/naguilian-district-hospital-2/",
 "Rosario District Hospital":"https://launion.gov.ph/department/rosario-district-hospital-2/",
 "La Union Medical Center":"https://launion.gov.ph/department/la-union-medical-center-2/",
 "Provincial Youth, Education and Sports Development Office":"https://launion.gov.ph/department/provincial-youth-education-and-sports-development-office/",
 "La Union Provincial Jail":"https://launion.gov.ph/department/la-union-provincial-jail-2/",
 "Provincial Government – Environment and Natural Resources Office":"https://launion.gov.ph/department/provincial-environment-natural-resources-office/",
 "Provincial Disaster Risk Reduction and Management Office":"https://launion.gov.ph/department/provincial-disaster-risk-reduction-management-office/",
 "Office of the Provincial Governor":"https://launion.gov.ph/department/office-of-the-provincial-governor-2/",
 "Office of the Provincial Vice Governor":"https://launion.gov.ph/department/office-of-the-provincial-vice-governor-2/",
 "Office of the Sangguniang Panlalawigan":"https://launion.gov.ph/department/sangguniang-panlalawigan-2/",
 "Office of the Provincial Administrator":"https://launion.gov.ph/department/office-of-the-provincial-administrator-2/",
 "Human Resource Management Unit":"https://launion.gov.ph/department/human-resource-and-management-unit/",
 "Office of the Provincial General Services Office":"https://launion.gov.ph/department/provincial-general-services-office-2/",
 "Provincial Legal Office":"https://launion.gov.ph/department/office-of-the-provincial-legal-officer-2/",
 "Media Affairs Office":"https://launion.gov.ph/department/provincial-media-affairs-office/",
 "Provincial Treasurer’s Office":"https://launion.gov.ph/department/office-of-the-provincial-treasurer/",
 "Provincial Budget Office":"https://launion.gov.ph/department/office-of-the-provincial-budget-officer/",
 "Office of the Provincial Accounting":"https://launion.gov.ph/department/office-of-the-provincial-accountant/",
 "OPG – Security Services Unit":"https://launion.gov.ph/department/security-services-unit-2/"
};

const clean=(html)=>html
 .replace(/<(script|style|iframe|form)[\s\S]*?<\/\1>/gi,"")
 .replace(/<!--([\s\S]*?)-->/g,"")
 .replace(/\s(?:id|class|style|onclick|onerror|href|src|target)=("[^"]*"|'[^']*')/gi,"")
 .replace(/<(?!\/?(?:h2|h3|h4|h5|p|ol|ul|li|table|thead|tbody|tr|th|td|strong|b|em|i|br|div|span)(?:\s|>|\/))[^>]+>/gi,"")
 .trim();

const extract=(page)=>{
 const start=page.search(/<div[^>]+id=["']CitizensCharter["'][^>]*>/i);
 if(start<0)return "";
 const after=page.slice(start);
 const stops=[/<div[^>]+id=["'](?:Contact|QuickLinks|News)[^"']*["']/i,/<footer\b/i,/<h[1-4][^>]*>\s*Contact Information/i];
 let end=after.length;
 for(const stop of stops){const match=after.search(stop);if(match>200&&match<end)end=match}
 return clean(after.slice(0,end));
};

const results={};
for(const [office,url] of Object.entries(offices)){
 try{
  const response=await fetch(url,{headers:{"user-agent":"BetterLaUnion civic data cache/1.0"}});
  if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const html=extract(await response.text());
  results[office]={url,checkedAt:new Date().toISOString(),html,status:html?"published":"not-published"};
  process.stdout.write(`${html?"✓":"–"} ${office}\n`);
 }catch(error){results[office]={url,checkedAt:new Date().toISOString(),html:"",status:"unavailable",error:String(error)};process.stdout.write(`! ${office}: ${error}\n`)}
}
await writeFile(new URL("../data/provincial-charters.json",import.meta.url),`${JSON.stringify(results,null,2)}\n`);
