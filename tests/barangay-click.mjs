import {chromium} from "playwright";

const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
const errors=[];
page.on("console",message=>{if(message.type()==="error")errors.push(message.text())});
page.on("pageerror",error=>errors.push(error.message));
const responses=[];
page.on("response",response=>{if(response.url().includes("barangay-boundaries"))responses.push({status:response.status(),url:response.url()})});
await page.goto("http://127.0.0.1:3001/map?municipality=agoo",{waitUntil:"domcontentloaded",timeout:120000});
await page.waitForTimeout(1000);
const button=page.getByRole("button",{name:/Santa Rita Sur/i});
await button.waitFor({state:"visible",timeout:120000});
await page.evaluate(()=>{window.__clicks=[];document.addEventListener("click",event=>window.__clicks.push({tag:event.target?.tagName,text:event.target?.textContent?.trim()}),true)});
const before=await button.evaluate(element=>({html:element.outerHTML,rect:element.getBoundingClientRect().toJSON(),top:document.elementFromPoint(element.getBoundingClientRect().x+20,element.getBoundingClientRect().y+20)?.outerHTML}));
await button.click();
await page.waitForTimeout(15000);
const result={
 active:await button.evaluate(element=>element.classList.contains("active")),
 pathCount:await page.locator(".municipality-svg path").count(),
 svg:await page.locator(".municipality-svg").getAttribute("viewBox"),
 polygonBox:await page.locator(".municipality-svg path").evaluate(element=>{const box=element.getBBox();return{x:box.x,y:box.y,width:box.width,height:box.height}}),
 label:await page.locator(".municipality-svg text").textContent(),
 loadingText:await page.locator(".barangay-list-below header em").allTextContents(),
 responses,
 errors
 ,before
 ,clicks:await page.evaluate(()=>window.__clicks)
};
await page.screenshot({path:"/tmp/barangay-click.png",fullPage:false});
console.log(JSON.stringify(result,null,2));
await browser.close();
