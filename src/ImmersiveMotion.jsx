import React,{useEffect,useRef} from 'react';
import {colors,heroColors,sectionColors,clamp,mixHex,sceneColor,pageColor} from './immersion.js';

// One lightweight DOM visual layer. It never updates app state, cancels input,
// intercepts clicks, or changes the original globe/scroll/booking handlers.
export default function ImmersiveMotion({soft}){
 const halo=useRef(null);
 useEffect(()=>{
  const root=document.documentElement;
  const main=document.getElementById('main');
  const hero=document.querySelector('.monad-experience');
  const sticky=hero?.querySelector('.monad-sticky');
  const nodes=sectionColors.map(([selector,key])=>({el:document.querySelector(selector),color:colors[key]})).filter(item=>item.el);
  const media=window.matchMedia('(hover: hover) and (pointer: fine)');
  let frame=0,cursorFrame=0,observer=null,resizeObserver=null;
  let targetX=0,targetY=0,x=0,y=0,px=0,py=0,tx=0,ty=0,visible=false;
  let lastColor='',lastHeader='';
  function setColor(value){
   if(value!==lastColor){root.style.setProperty('--monad-page-bg',value);lastColor=value}
   const header=mixHex(value,'#101c1b',.36);
   if(header!==lastHeader){root.style.setProperty('--monad-header-bg',header);lastHeader=header}
  }
  function measure(){
   frame=0;if(!main)return;
   const top=Number.parseFloat(getComputedStyle(root).getPropertyValue('--monad-nav'))||76;
   const usable=Math.max(1,window.innerHeight-top);
   const sy=window.scrollY;
   const regions=nodes.map(({el,color})=>{const rect=el.getBoundingClientRect();return {top:rect.top+sy,height:rect.height,color}});
   if(hero&&sticky){
    const r=hero.getBoundingClientRect();
    const stageTop=Number.parseFloat(getComputedStyle(sticky).top)||0;
    const p=clamp((stageTop-r.top)/Math.max(1,r.height-sticky.offsetHeight)*5,0,4);
    // The original chapter masks/zoom remain the source of the visible story.
    regions.unshift({top:r.top+sy,height:r.height,color:sceneColor(heroColors,p)});
   }
   setColor(pageColor(regions,sy+top+usable*.5,usable));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
  function updateCursor(){
   cursorFrame=0;
   x+=(targetX-x)*.18;y+=(targetY-y)*.18;
   px+=(tx-px)*.12;py+=(ty-py)*.12;
   const el=halo.current;
   if(el){el.style.setProperty('--halo-x',x.toFixed(2)+'px');el.style.setProperty('--halo-y',y.toFixed(2)+'px')}
   root.style.setProperty('--monad-parallax-x',px.toFixed(2)+'px');
   root.style.setProperty('--monad-parallax-y',py.toFixed(2)+'px');
   if((visible&&(Math.abs(targetX-x)+Math.abs(targetY-y)>.35))||Math.abs(tx-px)+Math.abs(ty-py)>.10)cursorFrame=requestAnimationFrame(updateCursor);
  }
  function queueCursor(){if(!cursorFrame)cursorFrame=requestAnimationFrame(updateCursor)}
  function hideCursor(){
   visible=false;tx=0;ty=0;
   if(halo.current)halo.current.dataset.visible='false';
   queueCursor();
  }
  function move(e){
   if(!media.matches||e.pointerType==='touch'||e.pointerType==='pen')return;
   const el=halo.current;if(!el)return;
   const node=e.target instanceof Element?e.target:null;
   // Keep native controls, text editing, SVG route markers and 3D dragging clear.
   if(e.buttons||node?.closest('input,textarea,select,[contenteditable],.monad-atlas,.vehicle-scene,[role="button"]')){
    hideCursor();return;
   }
   targetX=e.clientX;targetY=e.clientY;
   if(!visible){x=targetX;y=targetY;visible=true}
   tx=clamp(e.clientX/Math.max(1,innerWidth),0,1)*20-10;
   ty=clamp(e.clientY/Math.max(1,innerHeight),0,1)*14-7;
   el.dataset.visible='true';
   el.dataset.interactive=node?.closest('button,a,summary')?'true':'false';
   queueCursor();
  }
  function leave(e){if(!e.relatedTarget)hideCursor()}
  function resetPointer(){
   root.dataset.monadPointer=String(!soft&&media.matches);
   if(!media.matches)hideCursor();
  }
  // Static colors remain available when the user enables Soft motion.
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
   window.addEventListener('pointerdown',hideCursor,{passive:true});
   window.addEventListener('blur',hideCursor);
  }
  return ()=>{
   cancelAnimationFrame(frame);cancelAnimationFrame(cursorFrame);
   observer?.disconnect();resizeObserver?.disconnect();
   window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);
   window.removeEventListener('pointermove',move);window.removeEventListener('pointerout',leave);
   window.removeEventListener('pointerdown',hideCursor);window.removeEventListener('blur',hideCursor);
   media.removeEventListener?.('change',resetPointer);
   delete root.dataset.monadFlow;delete root.dataset.monadPointer;
   ['--monad-page-bg','--monad-header-bg','--monad-parallax-x','--monad-parallax-y'].forEach(k=>root.style.removeProperty(k));
   if(halo.current){halo.current.dataset.visible='false';halo.current.dataset.interactive='false'}
   document.querySelectorAll('[data-monad-entered]').forEach(el=>delete el.dataset.monadEntered);
  };
 },[soft]);
 return <div ref={halo} className="monad-cursor-halo" data-visible="false" aria-hidden="true"/>;
}
