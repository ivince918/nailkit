import React, {useEffect,useRef,useState} from 'react'
import './lacquer-study.css'

const Arrow=({diagonal=false})=><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true" style={diagonal?{transform:'rotate(-45deg)'}:undefined}><path d="M4 12h15M13 5l7 7-7 7"/></svg>

export function LacquerStudy({config,direction}){
  const [active,setActive]=useState(0)
  const [settled,setSettled]=useState(false)
  const [lightbox,setLightbox]=useState(false)
  const [failed,setFailed]=useState({})
  const controls=useRef([]), scene=useRef(null), dialog=useRef(null)
  const shade=direction.shades[active]
  const photos=direction.shades.map(s=>config.photos.find(p=>p.src===s.photo))
  const photo=photos[active]
  useEffect(()=>{const t=setTimeout(()=>setSettled(true),60);return()=>clearTimeout(t)},[])
  useEffect(()=>{
    if(lightbox)dialog.current?.showModal()
    else dialog.current?.close()
  },[lightbox])
  function select(index,focus=false){setActive(index);if(focus)controls.current[index]?.focus()}
  function keySelect(e,index){
    const n=direction.shades.length
    const next=e.key==='ArrowRight'?(index+1)%n:e.key==='ArrowLeft'?(index+n-1)%n:e.key==='Home'?0:e.key==='End'?n-1:null
    if(next!==null){e.preventDefault();select(next,true)}
  }
  function move(e){
    if(e.pointerType!=='mouse'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const r=e.currentTarget.getBoundingClientRect()
    scene.current?.style.setProperty('--mx',`${(e.clientX-r.left-r.width/2)*.015}px`)
    scene.current?.style.setProperty('--my',`${(e.clientY-r.top-r.height/2)*.015}px`)
  }
  return <div className={`ls-page ${settled?'is-ready':''}`} style={{'--shade':shade.color,'--tint':shade.tint}}>
    <a className="ls-skip" href="#color-counter">Skip to color selection</a>
    <header className="ls-header">
      <a className="ls-brand" href="#top" aria-label="Signature and Bellagio home"><span>Signature <i>&</i> Bellagio</span><small>NAIL SPA</small></a>
      <nav aria-label="Main navigation"><a href="#color-counter">The color edit</a><a href={`${direction.originalUrl}gallery/`} target="_blank" rel="noreferrer">Our work <Arrow diagonal/></a></nav>
      <a className="ls-visit" href={`${direction.originalUrl}book/`} target="_blank" rel="noreferrer">Plan your visit <Arrow diagonal/></a>
    </header>
    <main id="top">
      <section className="ls-hero" aria-labelledby="ls-title" onPointerMove={move} onPointerLeave={()=>{scene.current?.style.setProperty('--mx','0px');scene.current?.style.setProperty('--my','0px')}}>
        <div className="ls-locality"><span>VALLEJO</span><span className="ls-small-dot"/><span>AMERICAN CANYON</span></div>
        <div className="ls-copy">
          <p className="ls-eyebrow">{direction.eyebrow}</p>
          <h1 id="ls-title"><span>{direction.headline[0]}</span><em>{direction.headline[1]}</em></h1>
          <p className="ls-intro">{direction.intro}</p>
          <a className="ls-main-cta" href="#color-counter">Find your color <span><Arrow/></span></a>
        </div>
        <div className="ls-scene" ref={scene}>
          <div className="ls-scene-wash" aria-hidden="true"/>
          <div className="ls-sculpture" aria-hidden="true"><img src="/art/lacquer-sculpture.webp" alt="" style={{filter:shade.filter}} fetchPriority="high" width="1200" height="1200"/></div>
          <span className="ls-scene-note" aria-hidden="true">a little main-character color.</span>
          <div className="ls-photo-card">
            <button className="ls-photo-open" onClick={()=>setLightbox(true)} aria-label={`View ${shade.name} nail details`}>
              {photos.map((p,i)=><span key={p.src} className={`ls-photo-layer ${i===active?'is-active':''}`} aria-hidden={i!==active}>{!failed[p.src]?<img src={p.src} alt={i===active?p.alt:''} loading={i===0?'eager':'lazy'} width={p.width} height={p.height} onError={()=>setFailed(f=>({...f,[p.src]:true}))}/>:<span className="ls-image-fallback">Photo unavailable</span>}</span>)}
              <span className="ls-photo-more"><Arrow diagonal/></span>
            </button>
            <div className="ls-photo-caption"><span>THE REAL THING</span><span>{String(active+1).padStart(2,'0')} / 05</span></div>
          </div>
          <div className="ls-shade-caption" aria-live="polite" aria-atomic="true"><span className="ls-eyebrow">ON THE MOOD BOARD</span><strong key={shade.name}>{shade.name}</strong></div>
        </div>
        <div className="ls-hero-bottom"><span>GOOD NAILS. GREAT MOOD.</span><span>Scroll to find your shade <span aria-hidden="true">↓</span></span></div>
      </section>
      <section className="ls-counter" id="color-counter" aria-labelledby="ls-counter-title">
        <div className="ls-counter-heading"><p className="ls-eyebrow">01 / THE COLOR EDIT</p><h2 id="ls-counter-title">What's your mood?</h2><p>Pick a shade. See where it takes you.</p></div>
        <div className="ls-swatches" role="group" aria-label="Choose a color mood">
          {direction.shades.map((s,i)=><button key={s.name} ref={el=>controls.current[i]=el} className={`ls-swatch ${active===i?'is-selected':''}`} style={{'--swatch':s.color}} aria-label={s.name} aria-pressed={active===i} onClick={()=>select(i)} onKeyDown={e=>keySelect(e,i)}><span className="ls-nail"><span className="ls-nail-shine"/></span><span className="ls-swatch-label">{s.short}</span><span className="ls-selected-mark" aria-hidden="true"/></button>)}
        </div>
        <div className="ls-selection"><p key={shade.name}>{shade.detail}</p><button onClick={()=>setLightbox(true)}>See the details <Arrow diagonal/></button></div>
      </section>
      <div className="ls-photo-credit"><span>Real nail work. A little inspiration for your next visit.</span><a href={photo.sourceUrl} target="_blank" rel="noreferrer">Photo: {photo.attribution} <span aria-hidden="true">↗</span></a></div>
    </main>
    <footer className="ls-footer"><span>Signature <i>&</i> Bellagio</span><p>Vallejo & American Canyon</p><a href={direction.originalUrl} target="_blank" rel="noreferrer">View original website <Arrow diagonal/></a><small>Design preview · Decorative lacquer artwork</small></footer>
    <dialog ref={dialog} className="ls-dialog" onCancel={()=>setLightbox(false)} onClose={()=>setLightbox(false)} onClick={e=>{if(e.target===e.currentTarget)setLightbox(false)}}>
      <button className="ls-close" onClick={()=>setLightbox(false)} aria-label="Close photo">×</button>
      {lightbox&&<><img src={photo.src} alt={photo.alt}/><div><strong>{shade.name}</strong><a href={photo.sourceUrl} target="_blank" rel="noreferrer">{photo.attribution} ↗</a></div></>}
    </dialog>
  </div>
}
