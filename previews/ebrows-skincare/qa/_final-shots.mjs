// Final-design check: EN and VI at 1440, 390 and 320 on every route. Reports horizontal overflow, text under 16px,
// console errors and failed requests, and writes full-page screenshots. Usage: node qa/_final-shots.mjs <outDir> [shots]
import puppeteer from 'puppeteer';
const out=process.argv[2];const shots=process.argv[3]!=='noshots';
const b=await puppeteer.launch({headless:true});const base='http://127.0.0.1:5196';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const problems=[];
for(const [w,h] of [[1440,900],[390,844],[320,700]])for(const lang of ['en','vi']){
  const p=await b.newPage();await p.setViewport({width:w,height:h});
  p.on('pageerror',e=>problems.push(`${w} ${lang} pageerror ${e.message}`));
  p.on('console',m=>{if(m.type()==='error')problems.push(`${w} ${lang} console ${m.text()} ${m.location()?.url||''}`)});
  p.on('requestfailed',r=>{if(!/google|gstatic/.test(r.url()))problems.push(`${w} ${lang} failed ${r.url()}`)});
  await p.goto(base+'/',{waitUntil:'load'});await sleep(400);await p.evaluate(l=>localStorage.setItem('ebrows-preview-language',l),lang);
  for(const route of ['/','/services/','/about/','/book/','/contact/','/privacy/','/404.html']){
    await p.goto(base+route,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);
    await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,90));}scrollTo({top:0,behavior:'instant'});});await sleep(900);
    const r=await p.evaluate(()=>{const small=new Set();const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
      while(n=tw.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;if(e.closest('svg,script,style,.sk-sr-only,dialog:not([open]),[hidden]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const fs=parseFloat(cs.fontSize);if(fs<16)small.add(`${fs}px "${n.textContent.trim().slice(0,30)}" .${e.className}`);}
      const wide=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left<-1)&&!e.closest('.sk-marquee,.sk-hero-shadow,dialog')&&getComputedStyle(e).position!=='fixed';}).slice(0,6).map(e=>e.className+' '+Math.round(e.getBoundingClientRect().right));
      return {overflow:document.documentElement.scrollWidth>innerWidth,sw:document.documentElement.scrollWidth,small:[...small],wide,lang:document.documentElement.lang};});
    if(r.overflow)problems.push(`${w} ${lang} ${route} OVERFLOW ${r.sw}`);
    if(r.small.length)problems.push(`${w} ${lang} ${route} SMALL ${r.small.join(' | ')}`);
    if(r.lang!==lang)problems.push(`${w} ${lang} ${route} lang=${r.lang}`);
    if(r.wide.length&&route==='/')console.log(`note ${w} ${lang} ${route} elements past the edge (clipped by a parent):`,r.wide.join(' ; '));
    if(shots&&(lang==='en'||['/','/services/'].includes(route)))await p.screenshot({path:`${out}/${w}-${lang}-${route==='/'?'home':route.replaceAll('/','').replace('.html','')}.png`,fullPage:true});
  }
  await p.close();
}
// The map must load when a visitor really scrolls to it.
const p=await b.newPage();await p.setViewport({width:1440,height:900});await p.goto(base+'/',{waitUntil:'load'});
await p.evaluate(async()=>{const el=document.querySelector('#visit');const end=el.getBoundingClientRect().top+scrollY-200;for(let y=0;y<end;y+=300){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,60));}});await sleep(3500);
const frame=p.frames().find(f=>f.url().includes('google.com/maps/embed'));
let map='no frame';if(frame){try{map=await frame.evaluate(()=>document.body.innerText.length+' chars, '+document.querySelectorAll('canvas,img').length+' canvas/img');}catch(e){map='frame present ('+e.message.slice(0,40)+')';}}
console.log('map:',map);if(shots)await p.screenshot({path:`${out}/1440-map.png`});
console.log(problems.length?problems.join('\n'):'no overflow, no text under 16px, no console errors');
await b.close();
