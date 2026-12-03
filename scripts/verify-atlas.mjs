import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {feature} from 'topojson-client';
import {geoContains,geoOrthographic} from 'd3-geo';
import {stops,seasons} from '../src/data.js';
const require=createRequire(import.meta.url);
const atlas=require('world-atlas/countries-50m.json');
const countries=feature(atlas,atlas.objects.countries);
const mongolia=countries.features.find(f=>String(f.id)==='496');
assert(countries.features.length>150,'Detailed world country geometry');
assert(mongolia,'Mongolia geometry must be present');
assert(geoContains(mongolia,[103.84,46.86]),'Existing Mongolia center within border');
assert.equal(stops.length,12);assert.equal(seasons.length,4);
for(const [name,lat,lon] of stops){
 assert(Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180,name+' coordinate range');
 assert(geoContains(mongolia,[lon,lat]),name+' falls inside Mongolia at 1:50m');
}
const projection=geoOrthographic().rotate([-103.84,-46.86]);
assert(projection([104.84,46.86])[0]>projection([103.84,46.86])[0],'East must be screen-right');
console.log('PASS: Natural Earth geometry, Mongolia center, twelve original stops and geographic orientation.');
