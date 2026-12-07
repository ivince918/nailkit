import React from 'react';
import { createRoot } from 'react-dom/client';
import EstheticsSite from '../../../packages/template/src/designs/esthetics/EstheticsSite.jsx';
import config from '../business.config.json';
import './apple/fluid.js';
createRoot(document.getElementById('root')).render(<EstheticsSite config={config} page="services" />);
