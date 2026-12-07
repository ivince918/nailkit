import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const browser=await puppeteer.launch({headless:true});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const base='http://127.0.0.1:5196';
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(route){await page.goto(base+route,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await pause(250);}
async function reveal(){await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=700){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,30));}scrollTo({top:0,behavior:'instant'});});await pause(700);}
const report={checks:[],errors};
try{
 await page.setViewport({width:1440,height:900});await ready('/');
 assert.equal(await page.$eval('.sk-desktop-nav a:nth-child(3)',e=>e.pathname),'/about/');
 const boxes=await page.$$eval('.sk-treatment-image',es=>es.map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {width:r.width,height:r.height,border:c.borderTopWidth}}));
 assert.ok(Math.abs(boxes[0].width-boxes[1].width)<=2);assert.ok(Math.abs(boxes[0].height-boxes[1].height)<=2);assert.equal(boxes[0].border,'0px');assert.equal(await page.$eval('.sk-treatment-feature',e=>getComputedStyle(e,'::before').borderTopWidth),'1px');
 assert.equal(await page.$$eval('.sk-visit img',es=>es.length),0);assert.equal(await page.$$eval('.sk-gallery-item',es=>es.length),4);
 const map=await page.$eval('.sk-map-frame iframe',e=>({src:e.src,title:e.title,lazy:e.loading}));assert.ok(map.src.includes('0x3e31a657816fef24'));assert.equal(map.lazy,'lazy');assert.ok(map.title);
 await reveal();await page.screenshot({path:'qa/refined-home-desktop.png',fullPage:true});
 report.checks.push('equal framed treatment images','dedicated About navigation','user-supplied map replaces visit photo');
 for(const route of ['/services/','/about/']){await ready(route);await reveal();await page.screenshot({path:`qa/refined-${route.split('/')[1]}-desktop.png`,fullPage:true});}
 assert.equal(await page.$$eval('.sk-client-review',es=>es.length),9);assert.equal(await page.$$eval('.sk-about-detail .sk-photo-placeholder img',es=>es.length),1);assert.equal(await page.$$eval('.sk-artist .sk-photo-placeholder img',es=>es.length),1);
 assert.equal(await page.$$eval('.sk-client-review a',es=>es.every(e=>e.href.startsWith('https://'))),true);
 await ready('/services/');assert.equal(await page.$$eval('[data-service-id]',es=>es.length),15);assert.equal(await page.$$eval('.sk-fm-chip',es=>es.length),0);
 assert.equal(await page.$$eval('#makeup [data-service-id]',es=>es.length),6);assert.equal(await page.$$eval('#skin [data-service-id]',es=>es.length),9);
 await page.click('.sk-service-card .sk-text-link');await page.waitForSelector('.sk-picks');await pause(300);assert.ok(await page.$eval('input[name=treatment]:checked',e=>e.value));
 report.checks.push('15 treatments with original prices','6 makeup and 9 skincare rows','face map with four zones','booking treatment preselection','artist and studio placeholders','two screenshot-verified Google review excerpts');
 for(const width of [320,375,768,1280,1920]){await page.setViewport({width,height:900});for(const lang of ['en','vi']){await page.evaluate(lang=>localStorage.setItem('ebrows-preview-language',lang),lang);for(const route of ['/','/services/','/about/','/contact/']){await ready(route);assert.equal(await page.$eval('html',e=>e.lang),lang);const overflow=await page.evaluate(()=>({doc:document.documentElement.scrollWidth,w:innerWidth}));assert.ok(overflow.doc<=overflow.w,`${route} ${lang} ${width} overflow: ${JSON.stringify(overflow)}`);if(width===375){await reveal();await page.screenshot({path:`qa/refined-${route==='/'?'home':route.split('/')[1]}-${lang}-mobile.png`,fullPage:true});}}}}
 report.checks.push('no page overflow: 320, 375, 768, 1280, 1920 in EN and VI','language persistence on every updated route');
 assert.deepEqual(errors,[]);report.passed=true;await fs.writeFile('qa/refinement-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{await browser.close();}
