import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base='https://ebrows.buildtempest.com',routes=['/','/services/','/about/','/contact/','/book/','/privacy/'];
const routeResults=await Promise.all(routes.map(async path=>{const r=await fetch(base+path);const html=await r.text();assert.equal(r.status,200,path);assert.ok(html.includes('index-HAFOoI7n.js'),path+' does not have approved bundle');return {path,status:r.status,approvedBundle:true}}));
for(const asset of ['/assets/index-HAFOoI7n.js','/assets/index-LFVdFyzb.css','/skincare-mark.svg'])assert.equal((await fetch(base+asset)).status,200,asset);
const api=await fetch(base+'/api/requests');assert.equal(api.status,503);
const browser=await puppeteer.launch({headless:true}),p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
await p.setViewport({width:1440,height:900});await p.goto(base,{waitUntil:'domcontentloaded'});await p.evaluate(()=>document.fonts.ready);await wait(600);await p.screenshot({path:'qa/live-home-desktop.png'});
assert.equal(await p.$('.sk-artist'),null);assert.equal(await p.$eval('main>section:last-child',e=>e.id),'visit');const colors=await p.$$eval('.sk-treatment-feature',es=>es.map(e=>getComputedStyle(e).backgroundColor));assert.equal(colors[0],colors[1]);
await p.goto(base+'/services/',{waitUntil:'domcontentloaded'});await wait(400);assert.equal(await p.$$eval('[data-service-id]',es=>es.length),15);await p.click('.sk-filter button:nth-child(3)');assert.equal(await p.$$eval('[data-service-id]',es=>es.length),9);
await p.goto(base+'/about/',{waitUntil:'domcontentloaded'});await wait(400);assert.equal(await p.$eval('.sk-reviews h2',e=>e.textContent),'Real reviews');assert.equal(await p.$$eval('.sk-review-stars svg',es=>es.length),10);await p.click('[role=switch]');assert.equal(await p.$eval('html',e=>e.lang),'vi');
await p.setViewport({width:375,height:812});await p.goto(base,{waitUntil:'domcontentloaded'});await wait(400);assert.equal(await p.$eval('html',e=>e.lang),'vi');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await p.click('.sk-menu-button');await wait(520);assert.equal(await p.$eval('dialog',e=>e.open),true);assert.equal(await p.$eval('dialog',e=>Math.round(e.getBoundingClientRect().width)),375);await p.screenshot({path:'qa/live-menu-mobile.png'});await p.keyboard.press('Escape');await wait(400);assert.equal(await p.$eval('dialog',e=>e.open),false);
assert.deepEqual(errors,[]);const report={domain:base,version:'324df0c6-9cdd-4a9a-b461-927a965e2507',passed:true,routes:routeResults,checks:['approved CSS/JS/logo served','matching cream treatment cards','homepage order','15 treatments and filter','Real reviews and five-star ratings','Vietnamese translation persists','mobile fullscreen menu and Escape','no mobile overflow','booking API remains disabled','no browser runtime errors']};await fs.writeFile('qa/live-deployment-checks.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close()}
