import React, {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {PolishBottle} from '../../packages/template/src/experiments/polish-bottle/PolishBottle.jsx'
import config from '../../sites/signature-bellagio-nail-spa/business.config.json'
import modelUrl from '../../packages/template/assets/3d/polish-bottle/polish-bottle.glb?url'
import blue from '../../packages/template/assets/3d/polish-bottle/blue-poster.webp'
import pink from '../../packages/template/assets/3d/polish-bottle/pink-poster.webp'
import french from '../../packages/template/assets/3d/polish-bottle/french-poster.webp'
import violet from '../../packages/template/assets/3d/polish-bottle/violet-poster.webp'
import citrus from '../../packages/template/assets/3d/polish-bottle/citrus-poster.webp'
import './preview.css'
const posters=[blue,pink,french,violet,citrus]
const photos=import.meta.glob('../../sites/signature-bellagio-nail-spa/public/photos/*@sm.webp',{query:'?url',import:'default',eager:true})
const params=new URLSearchParams(location.search)
const alternate=params.get('palette')==='alternate'
const alternateOrder=[3,4,0,1,2]
const alternateColors=alternateOrder.map(i=>config.studio.moods[i].color)
function App(){
 const [active,setActive]=useState(0),[enabled,setEnabled]=useState(false)
 const selected=config.studio.moods[active]
 const photo=config.photos.find(p=>p.src===selected.photo)
 const photoUrl=photos['../../sites/signature-bellagio-nail-spa/public'+photo.srcSm]
 const label=alternate?`Test shade ${active+1}`:selected.label
 const color=alternate?alternateColors[active]:selected.color
 function choose(index){setActive(index);if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData)setEnabled(true)}
 function keyboard(event,index){let next=index;if(event.key==='ArrowRight')next=(index+1)%5;else if(event.key==='ArrowLeft')next=(index+4)%5;else if(event.key==='Home')next=0;else if(event.key==='End')next=4;else return;event.preventDefault();choose(next);document.querySelectorAll('.samples button')[next].focus()}
 return <><div className="preview-note"><span>DESIGN PREVIEW / COLOR COUNTER IN 3D</span><a href="http://127.0.0.1:5174/">View current site ↗</a></div><header><a className="wordmark" href="#main"><span>Signature</span><span>& Bellagio</span></a><p>NAIL SPAS IN VALLEJO & AMERICAN CANYON</p><span className="preview-tag">Preview only</span></header><main id="main"><section className="color-study" style={{'--shade-surface':alternate?'#e6ded0':selected.surface}}><div className="copy"><p className="eyebrow">A FRESH SET. A FRESH FEELING.</p><h1>Good nails.<br/>Great mood.</h1><p className="sub">A little color goes a long way.</p><p className="description">Find the shade that feels like you. Pick a sample and watch the polish bottle make it its own.</p><div className="picker"><p className="eyebrow">PICK YOUR COLOR CRUSH</p><div className="samples" role="group" aria-label="Nail inspiration colors">{config.studio.moods.map((m,i)=><button key={m.label} aria-label={`View ${alternate?'test shade '+(i+1):m.label} nails`} aria-pressed={active===i} style={{'--swatch':alternate?alternateColors[i]:m.color}} onClick={()=>choose(i)} onKeyDown={e=>keyboard(e,i)}><span className="nail" aria-hidden="true"/><span className="sample-index">0{i+1}</span></button>)}</div><p className="selected" aria-live="polite"><strong>{label}</strong><span>{alternate?'Alternate configuration — same model':selected.note}</span></p></div>{!alternate&&<figure className="real-look"><img src={photoUrl} width="800" height="1000" alt={photo.alt}/><figcaption><span className="eyebrow">THE REAL-LOOK REFERENCE</span><strong>{selected.label}</strong><span>{config.locations.find(l=>l.id===photo.locationId).name}</span></figcaption></figure>}</div><div className="counter"><div className="counter-label"><span>THE COLOR COUNTER</span><span>NO. 0{active+1}</span></div><PolishBottle color={color} label={label} poster={posters[alternate?alternateOrder[active]:active]} modelUrl={params.has('failModel')?'/missing-test-model.glb':modelUrl} enabled={enabled} onEnable={()=>setEnabled(true)}/><p className="concept-note">A playful color study. Decorative bottle, not a salon product.</p></div></section><div className="preview-footer"><span>One bottle. Every color.</span><p>Same cream, cherry, and glossy samples.<br/>A new dimension for the color counter.</p><span className="footer-note">This is an isolated preview.<br/>The current website has not changed.</span></div></main></>
}
createRoot(document.getElementById('root')).render(<App/> )
