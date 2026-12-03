// Hand-coded simplified geographic silhouettes, NOT navigation-grade cartography.
export const continents=[
 [[-168,66],[-145,72],[-123,70],[-103,74],[-79,72],[-59,54],[-64,44],[-80,30],[-81,25],[-95,19],[-104,23],[-117,32],[-125,48],[-137,56],[-155,59]],
 [[-82,12],[-64,10],[-51,4],[-35,-6],[-45,-23],[-55,-33],[-67,-55],[-74,-40],[-80,-15]],
 [[-55,59],[-65,76],[-40,83],[-20,75],[-25,61]],
 [[-11,36],[-10,55],[10,62],[30,72],[62,73],[90,76],[120,73],[155,64],[179,65],[171,48],[142,45],[128,36],[121,22],[107,9],[101,21],[80,8],[72,21],[57,27],[45,40],[32,42],[28,33],[13,44],[0,42]],
 [[-17,33],[5,37],[32,31],[42,12],[52,11],[42,-14],[33,-28],[19,-35],[10,-24],[0,-5],[-14,9]],
 [[112,-12],[132,-10],[154,-20],[153,-38],[133,-35],[115,-32]],[[47,-13],[50,-17],[46,-26],[43,-20]],[[130,31],[145,45],[142,34]],[[96,5],[119,4],[135,-5],[116,-9]],[[166,-35],[179,-38],[170,-47]], [[-180,-65],[-120,-72],[-60,-68],[0,-70],[60,-65],[120,-70],[180,-65],[180,-90],[-180,-90]]
];
export const mongolia=[[87.8,49.1],[91,50],[98,52],[105,50.3],[111,49.3],[116.6,49.8],[119.8,46.6],[114.6,44.8],[110,43.4],[105,42],[98,42.7],[93,44.5],[90,45.8]];
export const LAT=46.86*Math.PI/180,LON=103.84*Math.PI/180;
export const geo=(lat,lon,r=1)=>[r*Math.cos(lat)*Math.cos(lon),r*Math.sin(lat),r*Math.cos(lat)*Math.sin(lon)];
export function makeMap(){let c=document.createElement('canvas');c.width=1024;c.height=512;let x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);function draw(p,color){x.fillStyle=color;x.beginPath();p.forEach(([lon,lat],i)=>{let a=(lon+180)/360*c.width,b=(90-lat)/180*c.height;i?x.lineTo(a,b):x.moveTo(a,b)});x.closePath();x.fill()}continents.forEach(p=>draw(p,'#f00'));draw(mongolia,'#ff0');return c}
export const terrainGLSL=`
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.52+noise(p*2.1)*.25+noise(p*4.3)*.13+noise(p*8.6)*.07;}
vec3 earth(vec3 p, vec3 view, sampler2D mapTex){float lat=asin(clamp(p.y,-1.,1.));float lon=atan(p.z,p.x);vec2 uv=vec2(lon/6.2831853+.5,lat/3.14159265+.5);vec2 m=texture2D(mapTex,uv).rg;float n=fbm(p*9.);float land=smoothstep(.15,.8,m.r);float dry=smoothstep(.28,.78,n+(.35-abs(p.y))*.35);vec3 water=mix(vec3(.018,.08,.12),vec3(.05,.25,.27),n);vec3 dirt=mix(vec3(.12,.27,.19),vec3(.62,.49,.29),dry);float snow=smoothstep(.72,.96,abs(p.y)+n*.1);dirt=mix(dirt,vec3(.75,.83,.79),snow);vec3 col=mix(water,dirt,land);col=mix(col,vec3(1.,.67,.22),m.g*.72);float cloud=smoothstep(.58,.76,fbm(p*17.+vec3(0.3,1.,0.)))*.22;col=mix(col,vec3(.78,.84,.78),cloud);float lit=max(dot(p,normalize(view+vec3(-.45,.62,.15))),0.);float rim=pow(1.-max(dot(p,view),0.),3.);return col*(.46+.8*lit)+vec3(.10,.37,.43)*rim;}
`;
// Shared primitive recipe: coordinates in vehicle units, Y is up, X is length.
export const vehicleParts=[
 {p:[0,0.72,0],s:[4.65,.23,1.72],c:'#313b36'}, {p:[0,1.04,0],s:[4.52,.57,1.78],c:'#bca77e'},
 {p:[-1.66,1.43,0],s:[1.2,.25,1.7],c:'#d4c29b'}, {p:[-.35,1.73,0],s:[2.0,1.06,1.68],c:'#c8b38a'},
 {p:[-.35,2.30,0],s:[2.12,.12,1.78],c:'#ded1ad'}, {p:[.82,1.43,0],s:[.25,.5,1.75],c:'#bba783'},
 {p:[1.56,1.5,-.80],s:[1.45,.46,.17],c:'#bca77e'}, {p:[1.56,1.5,.80],s:[1.45,.46,.17],c:'#bca77e'}, {p:[2.23,1.5,0],s:[.14,.46,1.73],c:'#c3b08b'},
 {p:[-2.32,1.13,0],s:[.12,.41,1.8],c:'#303b38'}, {p:[-2.40,.80,0],s:[.22,.25,1.95],c:'#202d2c'}, {p:[2.36,.8,0],s:[.22,.22,1.84],c:'#263332'},
 {p:[-2.39,1.24,-.61],s:[.09,.25,.42],c:'#f8d88b'}, {p:[-2.39,1.24,.61],s:[.09,.25,.42],c:'#f8d88b'},
 {p:[-1.37,1.99,0],s:[.05,.52,1.48],c:'#456065'}, {p:[.67,1.99,0],s:[.05,.48,1.48],c:'#456065'},
 ...[-1,1].flatMap(z=>[-.86,.12].flatMap(x=>[{p:[x,1.99,z*.848],s:[.78,.46,.035],c:'#405c61'},{p:[x,1.50,z*.91],s:[.18,.045,.035],c:'#454941'}])),
 ...[-1,1].map(z=>({p:[-1.04,1.82,z*1.04],s:[.24,.14,.23],c:'#283330'})),
 {p:[.30,2.44,0],s:[3.5,.12,1.98],c:'#293a35'}, {p:[.52,2.6,0],s:[3.04,.25,1.87],c:'#738470'},
 {p:[.52,2.93,0],s:[3.04,.5,1.87],c:'#a5a185'}, {p:[.52,3.23,0],s:[3.13,.15,1.97],c:'#586b60'},
 ...[-1,1].map(z=>({p:[.52,2.93,z*.95],s:[.94,.28,.035],c:'#394c43'})),
 {p:[1.72,1.24,0],s:[.8,.24,1.2],c:'#686650'},
];
export const wheels=[-1.51,1.49].flatMap(x=>[-.98,.98].map(z=>({p:[x,.57,z],r:.56,w:.37})));
