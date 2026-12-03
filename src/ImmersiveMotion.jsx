import React,{useEffect,useRef} from 'react';
import {colors,heroColors,sectionColors,clamp,mixHex,sceneColor,pageColor,smoothingAlpha} from './immersion.js';

// Presentation only. Native cursor, controls, 3D dragging and app state stay intact.
const areaSelector='.monad-layer, #main>section:not(.monad-experience), footer';
const nativeSelector='input,textarea,select,[contenteditable],.monad-atlas,.vehicle-scene,[role="button"]';
const actionSelector='button,a,summary';

export default function ImmersiveMotion({soft}){
 const halo=useRef(null);
 useEffect(()=>{
  const root=document.documentElement;
  const main=document.getElementById('main');
  const hero=document.querySelector('.monad-experience');
  const sticky=hero?.querySelector('.monad-sticky');
  const nodes=sectionColors.map(([selector,key])=>({el:document.querySelector(selector),color:colors[key]})).filter(item=>item.el);
  const media=window.matchMedia('(hover: hover) and (pointer: fine)');
  let frame=0,pointerFrame=0,observer=null,resizeObserver=null,previousTime=0;
  let active=null,known=false,pressed=false,clientX=0,clientY=0;
  let lightX=0,lightY=0,parX=0,parY=0,lastColor='',lastHeader='';
  const touched=new Set();
  function setColor(value){
   if(value!==lastColor){root.style.setProperty('--monad-page-bg',value);lastColor=value}
   const header=mixHex(value,'#101419',.36);
   if(header!==lastHeader){root.style.setProperty('--monad-header-bg',header);lastHeader=header}
  }
  function measure(){
   frame=0;if(!main)return;
   const top=Number.parseFloat(getComputedStyle(root).getPropertyValue('--monad-nav'))||76;
   const usable=Math.max(1,window.innerHeight-top),sy=window.scrollY;
   const regions=nodes.map(({el,color})=>{
    const rect=el.getBoundingClientRect();
    // A broad, low-contrast background highlight moves with the scroll.
    if(rect.bottom>top&&rect.top<window.innerHeight){
     const drift=clamp((window.innerHeight-rect.top)/(rect.height+usable));
     const value=(24+52*drift).toFixed(1)+'%';
     if(el.style.getPropertyValue('--monad-drift')!==value)el.style.setProperty('--monad-drift',value);
     touched.add(el);
    }
    return {top:rect.top+sy,height:rect.height,color};
   });
   if(hero&&sticky){
    const r=hero.getBoundingClientRect();
    const stageTop=Number.parseFloat(getComputedStyle(sticky).top)||0;
    const p=clamp((stageTop-r.top)/Math.max(1,r.height-sticky.offsetHeight)*5,0,4);
    regions.unshift({top:r.top+sy,height:r.height,color:sceneColor(heroColors,p)});
   }
   setColor(pageColor(regions,sy+top+usable*.5,usable));
   if(known)queuePointer();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
  function clearArea(){
   if(!active)return;
   active.removeAttribute('data-monad-reactive');
   active.style.setProperty('--monad-parallax-x','0px');
   active.style.setProperty('--monad-parallax-y','0px');
   active=null;previousTime=0;
  }
  function setHalo(show,interactive=false){
   const el=halo.current;if(!el)return;
   if(show)el.style.transform='translate3d('+clientX+'px,'+clientY+'px,0) translate(-50%,-50%)';
   const visible=String(show),action=String(interactive);
   if(el.dataset.visible!==visible)el.dataset.visible=visible;
   if(el.dataset.interactive!==action)el.dataset.interactive=action;
  }
  function updatePointer(now){
   pointerFrame=0;
   if(!known||!media.matches){clearArea();setHalo(false);return}
   const node=document.elementFromPoint(clientX,clientY);
   const area=node?.closest(areaSelector)||null;
   const native=Boolean(node?.closest(nativeSelector));
   // The ring is positioned at the latest actual pointer coordinates every frame,
   // not lerped behind the native cursor. Only the scenery is softly eased.
   setHalo(!pressed&&!native&&Boolean(node),Boolean(node?.closest(actionSelector)));
   if(pressed||!area){clearArea();return}
   const rect=area.getBoundingClientRect();
   if(!rect.width||!rect.height){clearArea();return}
   const localX=clamp(clientX-rect.left,0,rect.width);
   const localY=clamp(clientY-rect.top,0,rect.height);
   const px=native?0:(localX/rect.width-.5)*14;
   const py=native?0:(clientY/Math.max(1,innerHeight)-.5)*10;
   if(active!==area){
    clearArea();active=area;touched.add(area);
    lightX=localX;lightY=localY;parX=0;parY=0;
    area.dataset.monadReactive='true';
   }
   const dt=previousTime?now-previousTime:16.67;
   previousTime=now;
   const a=smoothingAlpha(dt,38),b=smoothingAlpha(dt,54);
   lightX+=(localX-lightX)*a;lightY+=(localY-lightY)*a;
   parX+=(px-parX)*b;parY+=(py-parY)*b;
   const moving=Math.abs(localX-lightX)+Math.abs(localY-lightY)>.25||Math.abs(px-parX)+Math.abs(py-parY)>.06;
   if(!moving){lightX=localX;lightY=localY;parX=px;parY=py}
   active.style.setProperty('--monad-light-x',lightX.toFixed(2)+'px');
   active.style.setProperty('--monad-light-y',lightY.toFixed(2)+'px');
   active.style.setProperty('--monad-parallax-x',parX.toFixed(2)+'px');
   active.style.setProperty('--monad-parallax-y',parY.toFixed(2)+'px');
   if(moving)queuePointer();else previousTime=0;
  }
  function queuePointer(){if(!pointerFrame)pointerFrame=requestAnimationFrame(updatePointer)}
  function move(e){
   if(!media.matches||e.pointerType==='touch'||e.pointerType==='pen')return;
   known=true;pressed=Boolean(e.buttons);clientX=e.clientX;clientY=e.clientY;
   queuePointer();
  }
  function down(e){if(e.pointerType==='mouse'){pressed=true;setHalo(false);clearArea()}}
  function up(e){if(e.pointerType==='mouse'){pressed=false;move(e)}}
  function hide(){
   known=false;pressed=false;clearArea();setHalo(false);
   cancelAnimationFrame(pointerFrame);pointerFrame=0;
  }
  function leave(e){if(!e.relatedTarget)hide()}
  function resetPointer(){
   root.dataset.monadPointer=String(!soft&&media.matches);
   if(!media.matches)hide();
  }
  if(!soft){
   root.dataset.monadFlow='true';
   window.addEventListener('scroll',schedule,{passive:true});
   window.addEventListener('resize',schedule,{passive:true});
   if(typeof ResizeObserver!=='undefined'){
    resizeObserver=new ResizeObserver(schedule);
    if(main)resizeObserver.observe(main);
    if(hero)resizeObserver.observe(hero);
    nodes.forEach(({el})=>resizeObserver.observe(el));
   }
   measure();
   if(typeof IntersectionObserver!=='undefined'){
    observer=new IntersectionObserver(entries=>{
     for(const entry of entries)if(entry.isIntersecting){
      entry.target.dataset.monadEntered='true';observer.unobserve(entry.target);
     }
    },{threshold:.12});
    document.querySelectorAll('#main .section-head,#main .intro-gallery,#main .explorer-art,#main .itinerary-mini').forEach(el=>observer.observe(el));
   }
   resetPointer();
   media.addEventListener?.('change',resetPointer);
   window.addEventListener('pointermove',move,{passive:true});
   window.addEventListener('pointerout',leave,{passive:true});
   window.addEventListener('pointerdown',down,{passive:true});
   window.addEventListener('pointerup',up,{passive:true});
   window.addEventListener('pointercancel',hide,{passive:true});
   window.addEventListener('blur',hide);
  }
  return ()=>{
   cancelAnimationFrame(frame);cancelAnimationFrame(pointerFrame);
   observer?.disconnect();resizeObserver?.disconnect();
   window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);
   window.removeEventListener('pointermove',move);window.removeEventListener('pointerout',leave);
   window.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);
   window.removeEventListener('pointercancel',hide);window.removeEventListener('blur',hide);
   media.removeEventListener?.('change',resetPointer);
   clearArea();
   for(const el of touched){
    el.removeAttribute('data-monad-reactive');
    ['--monad-light-x','--monad-light-y','--monad-parallax-x','--monad-parallax-y','--monad-drift'].forEach(k=>el.style.removeProperty(k));
   }
   delete root.dataset.monadFlow;delete root.dataset.monadPointer;
   ['--monad-page-bg','--monad-header-bg'].forEach(k=>root.style.removeProperty(k));
   setHalo(false);
   document.querySelectorAll('[data-monad-entered]').forEach(el=>delete el.dataset.monadEntered);
  };
 },[soft]);
 return <div ref={halo} className="monad-cursor-halo" data-visible="false" aria-hidden="true"/>;
}
