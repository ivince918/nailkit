import React from 'react';
import { createRoot } from 'react-dom/client';
import SkincarePreview from '../../packages/template/src/designs/esthetics-skincare/SkincarePreview.jsx';
import config from './business.config.json';
const page=location.pathname.split('/').filter(Boolean)[0]||'home';
createRoot(document.getElementById('root')).render(<SkincarePreview config={config} page={page}/>);
