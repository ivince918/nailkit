import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { readFile,writeFile,mkdir,copyFile } from 'node:fs/promises';
const server=await createServer({server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true,include:[]},appType:'custom'});
try {
 const {default:App}=await server.ssrLoadModule('../../packages/template/src/designs/esthetics-skincare/SkincarePreview.jsx');
 const config=JSON.parse(await readFile('business.config.json','utf8'));
 const shell=await readFile('dist/index.html','utf8');
 for(const page of ['home','services','book','about','contact','privacy']) {
  const html=renderToString(React.createElement(App,{config,page}));
  const dir=page==='home'?'dist':`dist/${page}`;await mkdir(dir,{recursive:true});
  await writeFile(`${dir}/index.html`,shell.replace('<div id="root"></div>',`<div id="root">${html}</div>`));
 }
 await copyFile('skincare-mark.svg','dist/skincare-mark.svg');
 console.log('Prerendered six preview routes; no live files changed.');
}finally{await server.close();}
