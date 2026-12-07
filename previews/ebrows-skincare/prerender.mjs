import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFile,writeFile,mkdir,copyFile,cp } from 'node:fs/promises';

const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const routes={home:'/',services:'/services/',gallery:'/gallery/',book:'/book/',about:'/about/',contact:'/contact/',privacy:'/privacy/'};
const dayNames={mon:'Monday',tue:'Tuesday',wed:'Wednesday',thu:'Thursday',fri:'Friday',sat:'Saturday',sun:'Sunday'};

// schema.org BeautySalon: name, address, hours and the full priced menu, built from the same config the page renders.
function structuredData(config,origin){
  const prices=config.services.map(s=>s.priceUsd);
  const data={'@context':'https://schema.org','@type':'BeautySalon',name:config.shortName,alternateName:`${config.shortName} ${config.brand.subtitle}`,
    telephone:config.phone,priceRange:`$${Math.min(...prices)}–$${Math.max(...prices)}`,
    address:{'@type':'PostalAddress',streetAddress:config.streetAddress,addressLocality:config.city,addressRegion:config.region,postalCode:config.postalCode,addressCountry:'US'},
    hasMap:config.mapUrl,sameAs:[config.artist.instagram],founder:{'@type':'Person',name:config.artist.name},
    openingHoursSpecification:Object.entries(config.hours).filter(([,v])=>v!=='closed').map(([d,v])=>({'@type':'OpeningHoursSpecification',dayOfWeek:dayNames[d],opens:v.split('-')[0],closes:v.split('-')[1]})),
    hasOfferCatalog:{'@type':'OfferCatalog',name:'Treatments',itemListElement:config.services.map(s=>({'@type':'Offer',itemOffered:{'@type':'Service',name:s.name,description:s.description},priceCurrency:'USD',...(s.startingAt?{priceSpecification:{'@type':'PriceSpecification',minPrice:s.priceUsd,priceCurrency:'USD'}}:{price:s.priceUsd})}))}};
  if(config.geo)data.geo={'@type':'GeoCoordinates',...config.geo};
  if(origin)data.url=origin+'/';
  return JSON.stringify(data).replace(/</g,'\\u003c');
}

// Per-page title, description and Open Graph tags; canonical only once the real domain is set in config.
function head(shell,config,page){
  const seo=config.seo[page];const origin=config.canonicalOrigin;
  let tags=`<title>${esc(seo.title)}</title><meta name="description" content="${esc(seo.description)}"/>`+
    `<meta property="og:type" content="website"/><meta property="og:site_name" content="${esc(config.shortName)}"/><meta property="og:title" content="${esc(seo.title)}"/><meta property="og:description" content="${esc(seo.description)}"/>`;
  if(origin&&routes[page])tags+=`<link rel="canonical" href="${origin}${routes[page]}"/><meta property="og:url" content="${origin}${routes[page]}"/>`;
  if(page==='home')tags+=`<script type="application/ld+json">${structuredData(config,origin)}</script>`;
  return shell.replace(/<meta name="description"[^>]*>/,'').replace(/<title>.*?<\/title>/,tags);
}

const server=await createServer({server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true,include:[]},appType:'custom'});
try {
 const {default:App}=await server.ssrLoadModule('../../packages/template/src/designs/esthetics-skincare/SkincarePreview.jsx');
 const config=JSON.parse(await readFile('business.config.json','utf8'));
 const shell=await readFile('dist/index.html','utf8');
 for(const page of [...Object.keys(routes),'notfound']) {
  const html=renderToString(React.createElement(App,{config,page}));
  const root=page==='notfound'?'<div id="root" data-page="notfound">':'<div id="root">';
  const file=page==='home'?'dist/index.html':page==='notfound'?'dist/404.html':`dist/${page}/index.html`;
  if(!['home','notfound'].includes(page))await mkdir(`dist/${page}`,{recursive:true});
  await writeFile(file,head(shell,config,page).replace('<div id="root"></div>',`${root}${html}</div>`));
 }
 // The shared public folder carries the older site's icons; this preview ships icons drawn from the client's own logo.
 await cp('client-photos','dist/client-photos',{recursive:true});
 await cp('fonts','dist/fonts',{recursive:true});
 // Web-optimised mood and photo copies, plus the line art the pages reference (crescent, the two brow techniques).
 await cp('web','dist/web',{recursive:true});
 await mkdir('dist/art',{recursive:true});
 for(const f of ['crescent','brow-hairstroke','brow-powder'])await copyFile(`art/${f}.svg`,`dist/art/${f}.svg`);
 await copyFile('ebrows-mark.svg','dist/ebrows-mark.svg');
 await copyFile('ebrows-mark.svg','dist/favicon.svg');
 for(const [from,to] of [['favicon.ico','favicon.ico'],['favicon-16.png','favicon-16.png'],['favicon-32.png','favicon-32.png'],['icon-180.png','apple-touch-icon.png'],['icon-192.png','favicon-192.png']])await copyFile(`brand/${from}`,`dist/${to}`);
 console.log('Prerendered six routes and 404.html with per-page titles, descriptions and structured data.');
}finally{await server.close();}
