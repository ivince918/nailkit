import React from 'react'
import {createRoot} from 'react-dom/client'
import original from '../../sites/signature-bellagio-nail-spa/business.config.json'
import direction from './design.config.json'
import './utilities.css'
import {FreshSetSite} from '../../packages/template/src/designs/fresh-set/FreshSetSite.jsx'
const config={...original,preview:true,bookingDelivery:'preview',freshSet:direction}
// Isolated failure fixture: never changes the real salon config or files.
if(new URLSearchParams(location.search).get('qa')==='missing-image'){
 config.photos=original.photos.map(p=>({...p,src:'/missing'+p.src,srcSm:'/missing'+p.srcSm}))
 config.studio={...original.studio,moods:original.studio.moods.map(m=>({...m,photo:'/missing'+m.photo}))}
 config.freshSet={...direction,heroPhotos:direction.heroPhotos.map(src=>'/missing'+src)}
}
createRoot(document.getElementById('root')).render(<FreshSetSite config={config} />)
