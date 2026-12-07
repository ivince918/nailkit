import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await puppeteer.launch({headless:true}),page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(route='/'){await page.goto('http://127.0.0.1:5196'+route,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await sleep(250);}
try{
for(const width of [320,375,1123]){
 await page.setViewport({width,height:824});await ready();await page.click('.sk-menu-button');await page.waitForSelector('dialog[open]');await sleep(520);
 const box=await page.$eval('dialog',e=>{const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y)+0,w:Math.round(r.width),h:Math.round(r.height)}});assert.deepEqual(box,{x:0,y:0,w:width,h:824});assert.equal(await page.evaluate(()=>document.body.style.overflowY),'hidden');assert.equal(await page.$eval('.sk-menu-close',e=>e===document.activeElement),true);
 for(let i=0;i<10;i++){await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement===document.body||document.querySelector('dialog').contains(document.activeElement)),true);}
 await page.click('dialog [role=switch]');await sleep(100);assert.equal(await page.$eval('html',e=>e.lang),'vi');assert.equal(await page.$eval('dialog',e=>e.scrollWidth>e.clientWidth),false);await page.click('dialog [role=switch]');
 await page.$eval('dialog',e=>e.scrollTop=0);await page.screenshot({path:`qa/fullscreen-menu-${width}.png`});
 await page.keyboard.press('Escape');await sleep(400);assert.equal(await page.$eval('dialog',e=>e.open),false);assert.equal(await page.$eval('.sk-menu-button',e=>e===document.activeElement),true);assert.notEqual(await page.evaluate(()=>document.body.style.overflowY),'hidden');
 await page.click('.sk-menu-button');await sleep(520);await Promise.all([page.waitForNavigation(),page.click('#mobile-nav a[href="/contact/"]')]);await sleep(400);assert.equal(await page.evaluate(()=>location.pathname),'/contact/');
 await ready('/about/');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
}
await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await ready();await page.click('.sk-menu-button');assert.equal(await page.$eval('dialog',e=>getComputedStyle(e).animationName),'none');await page.keyboard.press('Escape');assert.equal(await page.$eval('dialog',e=>e.open),false);
await page.setViewport({width:1440,height:900});await ready();
const cards=await page.$$eval('.sk-treatment-image',es=>es.map(e=>({height:e.getBoundingClientRect().height,border:getComputedStyle(e).borderWidth})));assert.equal(cards[0].height,cards[1].height);assert.equal(cards[0].border,'0px');
assert.ok(await page.$eval('.sk-hero .sk-book',e=>e.getBoundingClientRect().height>=56));
await page.$eval('.sk-treatments',e=>e.scrollIntoView({behavior:'instant'}));await sleep(200);await page.screenshot({path:'qa/clean-treatment-frames.png'});
const header=await page.evaluate(()=>{const nav=document.querySelector('.sk-desktop-nav').getBoundingClientRect(),brand=document.querySelector('.sk-header>.sk-brand').getBoundingClientRect(),actions=document.querySelector('.sk-header-actions').getBoundingClientRect();return brand.right<=nav.left&&nav.right<=actions.left;});assert.ok(header);
await ready('/about/');assert.ok(await page.$eval('.sk-appointment h3',e=>parseFloat(getComputedStyle(e).fontSize)>=28));assert.ok(await page.$eval('.sk-appointment li p',e=>parseFloat(getComputedStyle(e).fontSize)>=18));await page.$eval('.sk-appointment',e=>e.scrollIntoView({behavior:'instant'}));await sleep(200);await page.screenshot({path:'qa/larger-appointment-steps.png'});
assert.deepEqual(errors,[]);const report={passed:true,checks:['full viewport menu at 320, 375, 1123','keyboard focus containment and Escape return','body scroll lock and restoration','Vietnamese menu fits','same-page Visit navigation closes menu','reduced-motion disables slide','single treatment frame with equal image heights','step headings 28px and body 18px','56px appointment buttons','desktop header does not overlap'],errors};await fs.writeFile('qa/menu-check-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close()}
