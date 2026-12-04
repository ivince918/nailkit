import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'vite';
import React from 'react';
import { renderToString } from 'react-dom/server';

// Public information is present in the built HTML before JavaScript runs.
// Booking and staff pages retain client rendering for authenticated server data.
const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(await readFile(resolve(root, 'salon.config.json'), 'utf8'));
// Supply an unbound server so Vite 5 does not open an HMR socket while rendering.
// This server only renders HTML; a background browser-dependency scan is unnecessary.
const server = await createServer({ root, optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: { server: createHttpServer() } }, appType: 'custom' });
try {
  const { default: Site } = await server.ssrLoadModule(resolve(root, '../../packages/template/src/designs/esthetics/EstheticsSite.jsx'));
  for (const page of ['home', 'services', 'about', 'results', 'contact', 'privacy', ...(process.env.VITE_HOSTED_PREVIEW === 'true' ? ['book','staff'] : [])]) {
    const path = resolve(root, 'dist', page === 'home' ? 'index.html' : `${page}/index.html`);
    const html = await readFile(path, 'utf8');
    const markup = renderToString(React.createElement(Site, { config, page }));
    if (!html.includes('<div id="root"></div>')) throw new Error(`Missing render target: ${page}`);
    await writeFile(path, html.replace('<div id="root"></div>', `<div id="root">${markup}</div><noscript><style>.reveal{opacity:1!important;transform:none!important}.eb-filter-row,.eb-menu-toggle{display:none}</style></noscript>`));
  }
  console.log('Prerendered public pages. Preview indexing remains disabled.');
} finally {
  await server.close();
}
