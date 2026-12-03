import React, { useEffect, useRef, useState } from 'react';
import './compare.css';

const versions = [
  {name:'Original brown',path:'/versions/brown/',color:'#38271f',description:'The earlier espresso version, including the top strip and hero links.'},
  {name:'Cream & olive',path:'/',color:'#5C6B53',description:'The current version, with a cream header and simplified olive hero.'},
  {name:'Brown + olive',path:'/versions/mixed/',color:'linear-gradient(90deg,#38271f 50%,#5C6B53 50%)',description:'Brown navigation and studio section, an olive hero, and cream surfaces.'},
];
function Preview({version}) {
  const frame = useRef(null);
  const [scale,setScale] = useState(.3);
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setScale(entry.contentRect.width/1440));
    observer.observe(frame.current);
    return ()=>observer.disconnect();
  },[]);
  return <article className="ev-card">
    <div className="ev-card-heading"><span style={{background:version.color}} aria-hidden="true"/><h2>{version.name}</h2></div>
    <p>{version.description}</p>
    <div className="ev-frame" ref={frame} style={{height:1000*scale}}>
      <iframe title={`${version.name} visual preview`} src={version.path} tabIndex={-1} aria-hidden="true" style={{transform:`scale(${scale})`}}/>
    </div>
    <a className="ev-open" href={version.path} target="_blank" rel="noreferrer">Open full version <span aria-hidden="true">↗</span></a>
  </article>;
}
export default function CompareVersions() {
  return <main className="ev-compare">
    <header><p className="ev-kicker">Ebrows Artistry by Truc Le</p><h1>Compare the landing pages.</h1><p>Three live previews at the same desktop width. Open a version to explore the full page.</p><a className="ev-current" href="/">Return to current website ↗</a></header>
    <section className="ev-grid" aria-label="Landing page versions">{versions.map(version=><Preview key={version.name} version={version}/>)}</section>
    <p className="ev-note">These are design previews. All three share the same treatment menu and appointment-request flow. The current website remains cream and olive.</p>
  </main>;
}
