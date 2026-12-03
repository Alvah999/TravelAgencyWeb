// Natural Earth geographic geometry, bundled at build time through world-atlas (1:50m).
// No map service, API key, runtime network request, or approximate hand-drawn coastline.
import atlas from 'world-atlas/countries-50m.json';
import {feature,mesh} from 'topojson-client';
import {geoEquirectangular,geoPath,geoGraticule10,geoOrthographic,geoDistance,geoInterpolate} from 'd3-geo';
import {stops} from './data.js';

export const land=feature(atlas,atlas.objects.land);
export const countries=feature(atlas,atlas.objects.countries);
export const borderMesh=mesh(atlas,atlas.objects.countries,(a,b)=>a!==b);
export const mongoliaFeature=countries.features.find(f=>String(f.id)==='496');
export const countryCenter=[103.84,46.86]; // longitude, latitude; existing project center.
export const destinationCoords=stops.map(([,lat,lon])=>[lon,lat]);
export const routeLine={type:'LineString',coordinates:[...destinationCoords,destinationCoords[0]]};
export const graticule=geoGraticule10();
export const radians=Math.PI/180;
// East is screen-right when viewed from the equator, unlike the old mirrored sphere.
export function globePoint([lon,lat],r=1){
  const a=lat*radians,b=lon*radians;
  return [r*Math.cos(a)*Math.cos(b),r*Math.sin(a),-r*Math.cos(a)*Math.sin(b)];
}
export function globeCenter(index){return destinationCoords[index]??countryCenter}
export function makeAtlasTexture(){
  const c=document.createElement('canvas');c.width=2048;c.height=1024;
  const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas 2D unavailable');
  const proj=geoEquirectangular().scale(c.width/(2*Math.PI)).translate([c.width/2,c.height/2]).precision(.15);
  const path=geoPath(proj,ctx);
  ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);
  function paint(shape,fill){ctx.beginPath();path(shape);ctx.fillStyle=fill;ctx.fill()}
  paint(land,'#f00');if(mongoliaFeature)paint(mongoliaFeature,'#ff0');
  ctx.globalCompositeOperation='lighter';
  ctx.beginPath();path(borderMesh);ctx.strokeStyle='#0000ff';ctx.lineWidth=.85;ctx.stroke();
  ctx.globalCompositeOperation='source-over';
  return c;
}
export function orthographic(center,scale=185){
  return geoOrthographic().rotate([-center[0],-center[1]]).translate([250,250]).scale(scale).precision(.25);
}
export function visibleFrom(center,point){return geoDistance(center,point)<Math.PI/2-.015}
export function routeSamples(){
  return destinationCoords.flatMap((point,i)=>{
    const interpolate=geoInterpolate(point,destinationCoords[(i+1)%destinationCoords.length]);
    return Array.from({length:17},(_,j)=>globePoint(interpolate(j/16),1.008));
  });
}
