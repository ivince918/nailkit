import React from 'react';
import { createRoot } from 'react-dom/client';
import SkincarePreview from '../../packages/template/src/designs/esthetics-skincare/SkincarePreview.jsx';
import config from './business.config.json';
const pages=['home','services','book','about','contact','privacy'];
const first=location.pathname.split('/').filter(Boolean)[0]||'home';
const page=document.getElementById('root').dataset.page||(pages.includes(first)?first:'notfound');
createRoot(document.getElementById('root')).render(<SkincarePreview config={config} page={page}/>);
