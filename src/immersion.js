// Pure visual math. All color changes are scroll-position driven and reversible.
export const colors={
  "opening": "#101419",
  "spring": "#20262d",
  "summer": "#101419",
  "autumn": "#20262d",
  "winter": "#101419",
  "intro": "#20262d",
  "planner": "#101419",
  "vehicle": "#20262d",
  "explorer": "#101419",
  "route": "#20262d",
  "itinerary": "#101419",
  "included": "#20262d",
  "faq": "#101419",
  "account": "#20262d",
  "proposal": "#101419",
  "footer": "#20262d"
};
export const heroColors=["#101419","#20262d","#101419","#20262d","#101419"];
export const sectionColors=[["#journey-details","intro"],["#planner","planner"],["#vehicle","vehicle"],["#explorer","explorer"],["#route","route"],[".itinerary-section","itinerary"],[".included-section","included"],[".faq-section","faq"],["#account","account"],["#proposal","proposal"],["footer","footer"]];
export function clamp(n,min=0,max=1){return Math.max(min,Math.min(max,n))}
export function smooth(n){const t=clamp(n);return t*t*(3-2*t)}
export function mixHex(a,b,t){
 const u=clamp(t),x=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),y=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));
 return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*u).toString(16).padStart(2,'0')).join('');
}
export function sceneColor(colors,p){
 const n=clamp(p,0,colors.length-1),i=Math.floor(n);
 return mixHex(colors[i],colors[Math.min(colors.length-1,i+1)],smooth(n-i));
}
export function pageColor(regions,y,viewport){
 if(!regions.length)return '#101419';
 let color=regions[0].color;
 for(let i=1;i<regions.length;i++){
  const prev=regions[i-1],next=regions[i];
  const half=Math.max(1,Math.min(viewport*.28,prev.height*.38,next.height*.38));
  if(y<next.top-half)return color;
  if(y<=next.top+half)return mixHex(color,next.color,smooth((y-next.top+half)/(2*half)));
  color=next.color;
 }
 return color;
}

// Time-based easing: consistent response at different display refresh rates.
export function smoothingAlpha(ms,timeConstant=38){return 1-Math.exp(-clamp(ms,0,64)/timeConstant)}
// Neighboring sections share the same edge color, but retain their own center.
export function sectionEdges(palette,previous,index){
 const base=palette[index];
 return {base,top:mixHex(index===0?previous:palette[index-1],base,.5),bottom:index===palette.length-1?base:mixHex(base,palette[index+1],.5)};
}
