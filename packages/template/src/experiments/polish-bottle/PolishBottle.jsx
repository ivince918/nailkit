import React, {useEffect, useRef, useState} from 'react'
import './polish-bottle.css'

/** Preview-only component. Existing site routes do not import this module. */
export function PolishBottle({color, label, modelUrl, poster, enabled, onEnable}) {
  const host=useRef(null), api=useRef(null), latest=useRef(color)
  const [status,setStatus]=useState('idle')
  latest.current=color
  useEffect(()=>{
    if(!enabled)return
    let cancelled=false, instance
    setStatus('loading')
    import('./runtime.js').then(({mountBottle})=>mountBottle(host.current,{modelUrl,color:latest.current,onFailure:()=>setStatus('error')})).then(value=>{
      instance=value
      if(cancelled){value.dispose();return}
      api.current=value;value.setColor(latest.current);setStatus('ready')
    }).catch(()=>{if(!cancelled)setStatus('error')})
    return ()=>{cancelled=true;instance?.dispose();api.current=null}
  },[enabled,modelUrl])
  useEffect(()=>{api.current?.setColor(color)},[color])
  return <div className="polish-object" data-state={status}>
    <div className="polish-model-wrap" role="img" aria-label={`Decorative polish bottle in ${label}`}>
      <div className="polish-ground-shadow" aria-hidden="true" />
      <img className="polish-poster" src={poster} width="384" height="480" alt="" hidden={status==='ready'} />
      <div className="polish-canvas" ref={host} hidden={status!=='ready'} />
    </div>
    {status==='idle' && <button className="polish-enable" onClick={onEnable}>Explore in 3D <span aria-hidden="true">↗</span></button>}
    <p className="polish-status" role="status">{status==='loading'?'Loading the 3D bottle…':status==='error'?'3D is unavailable here. Your selected shade is shown as a still.':status==='ready'?'Drag sideways to turn · or use the controls below':'Choose a shade to bring the bottle to life.'}</p>
    {status==='ready' && <div className="polish-turn-controls" role="group" aria-label="Bottle rotation"><button onClick={()=>api.current?.rotate(-Math.PI/4)} aria-label="Rotate bottle left">↶</button><button onClick={()=>api.current?.reset()}>Reset view</button><button onClick={()=>api.current?.rotate(Math.PI/4)} aria-label="Rotate bottle right">↷</button></div>}
  </div>
}
