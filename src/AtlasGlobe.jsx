import React,{memo,useEffect,useMemo,useRef,useState} from 'react';
import * as THREE from 'three';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {OrbitControls,Html} from '@react-three/drei';
import {geoPath} from 'd3-geo';
import {stops} from './data.js';
import {land,borderMesh,mongoliaFeature,countryCenter,destinationCoords,routeLine,graticule,globePoint,globeCenter,makeAtlasTexture,orthographic,visibleFrom,routeSamples} from './atlas.js';

const vertex=`varying vec3 vPoint;void main(){vPoint=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const fragment=`varying vec3 vPoint;uniform sampler2D atlasTex;uniform vec3 eye;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float terrain(vec3 p){return .55*noise(p)+.27*noise(p*2.07)+.13*noise(p*4.3)+.05*noise(p*9.1);}
void main(){
 vec3 p=normalize(vPoint);float lat=asin(clamp(p.y,-1.,1.));float lon=atan(-p.z,p.x);
 vec2 uv=vec2(lon/6.283185307+.5,lat/3.141592654+.5);
 vec3 m=texture2D(atlasTex,uv).rgb;float l=smoothstep(.18,.82,m.r);
 float n=terrain(p*11.);float detail=terrain(p*65.);
 float dry=smoothstep(.32,.76,n+(1.-abs(p.y))*.13);
 vec3 ocean=mix(vec3(.025,.085,.102),vec3(.09,.28,.30),n);
 vec3 ground=mix(vec3(.17,.32,.25),vec3(.68,.56,.35),dry);
 ground=mix(ground,vec3(.78,.85,.82),smoothstep(.79,.97,abs(p.y)+.1*n));
 ground+=vec3(detail-.5)*.09;
 vec3 col=mix(ocean,ground,l);
 col=mix(col,vec3(.92,.63,.27),m.g*.88);
 col=mix(col,vec3(.83,.73,.51),m.b*.55);
 float grid=min(abs(sin(lat*18.)),abs(sin(lon*18.)));
 col+=vec3(.09,.17,.16)*(1.-smoothstep(.0,.075,grid))*.25;
 vec3 light=normalize(eye+vec3(-.35,.8,.2));
 float lit=max(dot(p,light),0.);
 float rim=pow(1.-max(dot(p,normalize(eye)),0.),3.);
 col=col*(.39+.88*lit)+vec3(.08,.25,.27)*rim;
 gl_FragColor=vec4(col,1.);
}`;
const atmosphereVertex=`varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`;
const atmosphereFragment=`varying vec3 n;varying vec3 v;void main(){float a=pow(1.-abs(dot(normalize(n),normalize(v))),2.4);gl_FragColor=vec4(.35,.73,.71,a*.43);}`;

class AtlasBoundary extends React.Component{
 constructor(p){super(p);this.state={failed:false}}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?this.props.fallback:this.props.children}
}

function AtlasWorld({replay,soft,focus,onPick}){
 const {camera}=useThree(),controls=useRef(),motion=useRef(null);
 const [arrived,setArrived]=useState(false);
 const texture=useMemo(()=>new THREE.CanvasTexture(makeAtlasTexture()),[]);
 const uniforms=useMemo(()=>({atlasTex:{value:texture},eye:{value:new THREE.Vector3()}}),[texture]);
 const routeGeometry=useMemo(()=>new THREE.BufferGeometry().setFromPoints(routeSamples().map(p=>new THREE.Vector3(...p))),[]);
 useEffect(()=>()=>{texture.dispose();routeGeometry.dispose()},[texture,routeGeometry]);
 useEffect(()=>{
   const reset=focus===null;
   const from=reset?new THREE.Vector3(...globePoint([-158,12],4.4)):camera.position.clone();
   motion.current={reset,from,start:null,target:new THREE.Vector3(...globePoint(globeCenter(focus),focus===null?3.05:1.38))};
   setArrived(false);if(controls.current)controls.current.enabled=false;
 },[focus,replay,soft,camera]);
 useFrame(({clock})=>{
   const m=motion.current;
   if(m){
     if(m.start===null)m.start=clock.elapsedTime;
     const t=soft?1:Math.min(1,(clock.elapsedTime-m.start)/(m.reset?4.2:1.15));
     const ease=t*t*(3-2*t);
     if(m.reset){
       const lon=-158+(103.84+158+360)*t;
       const turn=THREE.MathUtils.smoothstep(t,.37,1);
       const coord=[THREE.MathUtils.lerp(lon,103.84+360,turn),THREE.MathUtils.lerp(12,46.86,turn)];
       camera.position.set(...globePoint(coord,THREE.MathUtils.lerp(4.4,3.05,turn)));
     }else{
       const a=m.from.clone().normalize(),b=m.target.clone().normalize();
       // Quaternion rotation keeps the camera outside the sphere, even for opposite points.
       const q=new THREE.Quaternion().setFromUnitVectors(a,b);
       a.applyQuaternion(new THREE.Quaternion().slerp(q,ease));
       camera.position.copy(a.multiplyScalar(THREE.MathUtils.lerp(m.from.length(),m.target.length(),ease)));
     }
     camera.lookAt(0,0,0);
     if(t>=1){
       camera.position.copy(m.target);camera.lookAt(0,0,0);motion.current=null;
       if(controls.current){controls.current.target.set(0,0,0);controls.current.enabled=true;controls.current.update()}
       setArrived(true);
     }
   }
   uniforms.eye.value.copy(camera.position).normalize();
 });
 return <>
   <mesh><sphereGeometry args={[1,128,80]}/><shaderMaterial uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment}/></mesh>
   <mesh><sphereGeometry args={[1.035,96,64]}/><shaderMaterial transparent side={THREE.BackSide} depthWrite={false} vertexShader={atmosphereVertex} fragmentShader={atmosphereFragment}/></mesh>
   <line geometry={routeGeometry}><lineBasicMaterial color="#ffd08a" transparent opacity={.75}/></line>
   {destinationCoords.map((coord,i)=><mesh key={stops[i][0]} position={globePoint(coord,1.013)} onClick={e=>{e.stopPropagation();onPick(i)}}>
     <sphereGeometry args={[focus===i?.016:.008,12,12]}/><meshBasicMaterial color={focus===i?'#fff3c9':'#efb65f'}/>
   </mesh>)}
   {arrived&&<Html key={focus??'country'} position={globePoint(globeCenter(focus),1.025)} center occlude style={{pointerEvents:'none'}}>
     <div className="atlas-beacon"><i/><span>{focus===null?'MONGOLIA':stops[focus][0]}<small>{globeCenter(focus)[1].toFixed(2)}° N · {globeCenter(focus)[0].toFixed(2)}° E</small></span></div>
   </Html>}
   <OrbitControls ref={controls} enablePan={false} enableZoom={false} enableDamping={!soft} rotateSpeed={.55} enabled={arrived} minPolarAngle={.04} maxPolarAngle={Math.PI-.04}/>
 </>;
}

// Accessible cartographic SVG fallback: same geographic data and selectable destinations.
function AtlasFallback({focus,onPick,replay}){
 const [center,setCenter]=useState(()=>globeCenter(focus));
 const drag=useRef(null),id=React.useId().replace(/:/g,'');
 useEffect(()=>setCenter(globeCenter(focus)),[focus,replay]);
 const {projection,path}=useMemo(()=>{
   const projection=orthographic(center,focus===null?191:680);
   return {projection,path:geoPath(projection)};
 },[center,focus]);
 return <svg className="atlas-svg" viewBox="0 0 500 500" role="group" aria-label="Interactive geographical globe, drag to rotate" onPointerDown={e=>{if(e.target.closest('[role=button]'))return;drag.current=[e.clientX,e.clientY,...center];e.currentTarget.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(!drag.current)return;const [x,y,lon,lat]=drag.current;setCenter([lon-(e.clientX-x)*.35,Math.max(-82,Math.min(82,lat+(e.clientY-y)*.35))])}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} onLostPointerCapture={()=>drag.current=null}>
   <defs><radialGradient id={id+'ocean'} cx="36%" cy="27%"><stop stopColor="#315b59"/><stop offset="1" stopColor="#102b31"/></radialGradient><clipPath id={id+'clip'}><path d={path({type:'Sphere'})}/></clipPath></defs>
   <path d={path({type:'Sphere'})} fill={'url(#'+id+'ocean)'} stroke="#8ec6be" strokeWidth="1.1"/>
   <g clipPath={'url(#'+id+'clip)'}><path d={path(land)} fill="#778d6c" stroke="#a8bb98" strokeWidth=".55"/><path d={path(borderMesh)} fill="none" stroke="#283f37" strokeOpacity=".65" strokeWidth=".6"/><path d={path(graticule)} fill="none" stroke="#a6c6b9" strokeWidth=".4" opacity=".28"/>{mongoliaFeature&&<path d={path(mongoliaFeature)} fill="#e0a95f" stroke="#ffd38a" strokeWidth="1"/>}<path d={path(routeLine)} fill="none" stroke="#ffdfa7" strokeWidth="1.1" strokeDasharray="3 3"/>
   {destinationCoords.map((point,i)=>{if(!visibleFrom(center,point))return null;const [x,y]=projection(point);if(x<5||x>495||y<5||y>495)return null;return <g key={i} transform={'translate('+x+' '+y+')'} role="button" tabIndex="0" aria-label={stops[i][0]} onClick={()=>onPick(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onPick(i)}}}><circle r="8" fill="transparent"/><circle r={i===focus?4:2.5} fill="#fff0b9" stroke="#614b2e" strokeWidth=".8"/>{i===focus&&<text y="-10" fill="#fff" stroke="#213932" strokeWidth="2" paintOrder="stroke" textAnchor="middle" fontSize="12">{stops[i][0]}</text>}</g>})}
   </g>
 </svg>;
}

export const AtlasGlobe=memo(function AtlasGlobe(props){
 const fallback=<AtlasFallback {...props}/>;
 return <AtlasBoundary fallback={fallback}><Canvas camera={{position:[0,0,4.4],fov:44,near:.01,far:50}} dpr={[1,1.6]} gl={{alpha:true,antialias:true,powerPreference:'high-performance'}} frameloop={props.visible?'always':'never'} fallback={fallback}><AtlasWorld {...props}/></Canvas></AtlasBoundary>;
});
