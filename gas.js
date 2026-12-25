/* あつしの脳: ENEOS・出光の近くで「ガソリンは大丈夫ですか」 */
(function(root,make){if(typeof module==='object')module.exports=make();else root.Gas=make()})(this,function(){
'use strict';
var RE=/eneos|エネオス|出光|idemitsu|apollo|アポロ/i;
function dist(a,b,c,d){var r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)*r/2),y=(c-a)*r;return Math.sqrt(x*x+y*y)*6371000}
function parse(j){return((j&&j.elements)||[]).map(function(e){var t=e.tags||{},p=e.center||e,s=[t.brand,t['brand:ja'],t['brand:en'],t.name,t.operator].join(' ');
 if(!RE.test(s)||typeof p.lat!=='number')return null;return{id:e.type+e.id,name:t.name||t['brand:ja']||t.brand||'ガソリンスタンド',la:p.lat,lo:p.lon}}).filter(Boolean)}
/* 1000m以内で、2時間以内に声をかけていない、いちばん近い店 */
function near(list,la,lo,seen,now){var best=null,d0=1000;list.forEach(function(s){var d=dist(la,lo,s.la,s.lo);if(d<=d0&&!(seen[s.id]&&now-seen[s.id]<72e5)){best=s;d0=d}});return best}
function url(la,lo){return'https://overpass-api.de/api/interpreter?data='+encodeURIComponent('[out:json][timeout:20];nwr["amenity"="fuel"](around:5000,'+la.toFixed(3)+','+lo.toFixed(3)+');out center tags;')}
return{dist:dist,parse:parse,near:near,url:url}
});
