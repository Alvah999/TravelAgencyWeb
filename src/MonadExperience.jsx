import React,{useCallback,useEffect,useRef,useState} from 'react';
import {AtlasGlobe} from './AtlasGlobe.jsx';
import {Landscape,Icon} from './Art.jsx';
import {seasons,stops} from './data.js';

// Existing seasons and artwork, with destination-led editorial titles.
const chapters=[{season:3,kind:'lake',title:'Orog Lake',region:'SPRING · GOBI ALTAI'},{season:0,kind:'dune',title:'Khongoryn Els',region:'SUMMER · GOBI DESERT'},{season:1,kind:'eagle',title:'Bayan-Ölgii',region:'AUTUMN · WESTERN MONGOLIA'},{season:2,kind:'mountain',title:'Altai Mountains',region:'WINTER · WESTERN MONGOLIA'}];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=x=>x*x*(3-2*x);
export function MonadExperience({soft,replay,onReplay,onSoft,onGoto,onSeason,onStop}){
 const root=useRef(null),stage=useRef(null);
 const [progress,setProgress]=useState(0),[focus,setFocus]=useState(null);
 const pick=useCallback(i=>{setFocus(i);if(i!==null)onStop(i)},[onStop]);
 useEffect(()=>{
   if(soft){setProgress(0);return}
   let raf=0;
   const measure=()=>{raf=0;if(!root.current||!stage.current)return;
     const rect=root.current.getBoundingClientRect(),height=stage.current.offsetHeight;
     const top=parseFloat(getComputedStyle(stage.current).top)||0;
     const p=clamp((top-rect.top)/Math.max(1,rect.height-height)*5,0,4);
     setProgress(old=>Math.abs(old-p)<.001?old:p);
   };
   const schedule=()=>{if(!raf)raf=requestAnimationFrame(measure)};
   measure();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
   return ()=>{cancelAnimationFrame(raf);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)};
 },[soft]);
 const current=Math.floor(progress),fraction=progress-current,phase=ease(clamp((fraction-.12)/.80));
 const active=phase>.58?Math.min(4,current+1):current;
 function layer(i){
   const outgoing=i===current,incoming=i===current+1&&phase>0;
   const visible=soft||outgoing||incoming,interactive=soft||i===active;
   return {
     'aria-hidden':!interactive,
     inert:interactive?undefined:'',
     style:{
       visibility:visible?'visible':'hidden',opacity:visible?1:0,zIndex:soft?0:incoming?2:outgoing?1:0,
       maskImage:!soft&&incoming&&phase<.999?'radial-gradient(ellipse at 50% 48%, #000 '+Math.max(0,phase*155-16)+'%, transparent '+Math.max(.01,phase*155)+'%)':'none',
       WebkitMaskImage:!soft&&incoming&&phase<.999?'radial-gradient(ellipse at 50% 48%, #000 '+Math.max(0,phase*155-16)+'%, transparent '+Math.max(.01,phase*155)+'%)':'none',
       '--monad-scale':soft?1:outgoing&&current<4?1+phase*.92:incoming?.87+.13*phase:1,
       '--monad-copy':soft?1:incoming?clamp((phase-.48)*2.6):outgoing?1-clamp(phase*1.55):1
     }
   };
 }
 return <section id="top" ref={root} className={'monad-experience'+(soft?' monad-static':'')} aria-label="MONAD seasonal expedition">
   {!soft&&<span id="journey" className="monad-anchor" aria-hidden="true"/>}
   <div ref={stage} className="monad-sticky">
     <section className="monad-layer monad-opening" {...layer(0)}>
       <div className="monad-stars" aria-hidden="true">{Array.from({length:90},(_,i)=><i key={i} style={{left:((i*73.31+7)%100)+'%',top:((i*47.73+13)%100)+'%',width:i%11===0?2:1,height:i%11===0?2:1,opacity:.15+i%5*.11}}/>)}</div>
       <div className="monad-opening-grid">
         <div className="monad-heading">
           <div className="monad-kicker">DISCOVER MONGOLIA</div>
           <h1>MONAD</h1>
           <p className="monad-subtitle">Land of the eternal blue sky.</p>
           <p className="monad-line">Gobi Desert · Altai Mountains · Nomadic culture</p>
           <div className="monad-actions"><button className="monad-cta" onClick={()=>onGoto('journey')}>Start exploring <Icon name="arrow" size={17}/></button><button className="monad-quiet" onClick={()=>onGoto('proposal')}>Check availability</button></div>
           <details className="monad-expedition"><summary>Expedition details</summary><p>From the dunes of Khongoryn Els to the lakes, mountains and eagle-hunting heritage of western Mongolia.</p><div><span>From <strong>$3,500</strong> / person*</span><span>11–24 days · three routes</span><span>Difficulty 4 of 5</span></div><small>*Illustrative estimate only.</small></details>
         </div>
         <div className="monad-globe">
           <div className="monad-globe-caption"><span>LIVE / EXPLORATION MODE</span><span>46.86° N · 103.84° E</span></div>
           <div className="monad-atlas"><span className="monad-orbit" aria-hidden="true"/><span className="monad-orbit second" aria-hidden="true"/><AtlasGlobe replay={replay} soft={soft} focus={focus} onPick={pick} visible={soft||current===0}/></div>
           <div className="monad-atlas-controls">
             <label className="monad-location"><span className="monad-sr">Focus destination</span><Icon name="pin" size={16}/><select aria-label="Focus destination" value={focus===null?'':focus} onChange={e=>pick(e.target.value===''?null:Number(e.target.value))}><option value="">Mongolia</option>{stops.map((s,i)=><option key={s[0]} value={i}>{s[0]}</option>)}</select></label>
             <button aria-label="Replay globe opening" onClick={()=>{setFocus(null);onReplay()}}><Icon name="refresh" size={16}/> Replay</button>
             <button role="switch" aria-checked={soft} onClick={()=>onSoft(!soft)}>Motion {soft?'off':'on'}</button>
           </div>
           <div className="monad-map-note">Drag to explore · Natural Earth 1:50m · Not for navigation</div>
         </div>
       </div>
       <div className="monad-opening-bottom"><span>01 / 05</span><button onClick={()=>onGoto('journey')}><Icon name="down" size={16}/> SCROLL TO DISCOVER</button><span>THE ROAD LESS TRAVELLED</span></div>
     </section>
     {chapters.map(({season,kind,title,region},i)=><section key={season} id={soft&&i===0?'journey':undefined} className={'monad-layer monad-season monad-season-'+season} {...layer(i+1)}>
       <div className="monad-visual" aria-hidden="true"><Landscape kind={kind} id={'monad-chapter-'+season}/><div className="monad-season-light"/></div>
       <div className="monad-chapter-copy"><div className="monad-kicker">{String(i+2).padStart(2,'0')} / 05 <span/> {seasons[season].range}</div><h2>{title}</h2><button className="monad-cta" onClick={()=>onSeason(season)}>Explore <Icon name="arrow" size={17}/></button></div>
       <div className="monad-chapter-bottom"><span>{region}</span><span>{seasons[season].range}</span></div>
     </section>)}
     {!soft&&<div className="monad-progress" aria-hidden="true"><i style={{transform:'scaleX('+((progress+1)/5)+')'}}/></div>}
   </div>
 </section>;
}
