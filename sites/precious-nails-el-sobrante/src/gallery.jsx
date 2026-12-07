import React from 'react'
import { createRoot } from 'react-dom/client'
import SalonSite from '@webdesign/template'
import '@webdesign/template/styles.css'
import config from '../business.config.json'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <SalonSite config={config} page="gallery" />
  </React.StrictMode>
)
