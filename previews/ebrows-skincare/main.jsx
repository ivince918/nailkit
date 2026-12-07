import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import SkincarePreview from '../../packages/template/src/designs/esthetics-skincare/SkincarePreview.jsx';
import config from './business.config.json';
const pages=['home','services','gallery','book','about','contact','privacy'];
const first=location.pathname.split('/').filter(Boolean)[0]||'home';
const root=document.getElementById('root');
const page=root.dataset.page||(pages.includes(first)?first:'notfound');
const app=<SkincarePreview config={config} page={page}/>;
// Prerendered pages are hydrated in place, so images and entrance states are not rebuilt (no flash between pages).
if(root.hasChildNodes())hydrateRoot(root,app);else createRoot(root).render(app);
