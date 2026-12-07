import React from 'react'
import {createRoot} from 'react-dom/client'
import config from '../../sites/signature-bellagio-nail-spa/business.config.json'
import direction from './business.config.json'
import {LacquerStudy} from '../../packages/template/src/experiments/lacquer-study/LacquerStudy.jsx'
createRoot(document.getElementById('root')).render(<LacquerStudy config={config} direction={direction} />)
