/* あつしの脳: 現場の天気(Open-Meteo)。気温が低い日は注意を出す */
(function(root,make){if(typeof module==='object')module.exports=make();else root.Wx=make()})(this,function(){
'use strict';
var NAMES={0:'快晴',1:'晴れ',2:'晴れ時々くもり',3:'くもり',45:'霧',48:'霧',51:'小雨',53:'小雨',55:'雨',56:'みぞれ',57:'みぞれ',61:'雨',63:'雨',65:'強い雨',66:'みぞれ',67:'みぞれ',71:'雪',73:'雪',75:'大雪',77:'雪',80:'にわか雨',81:'にわか雨',82:'激しい雨',85:'雪',86:'雪',95:'雷雨',96:'雷雨',99:'雷雨'};
/* 返事が、予報の形をしているか */
function ok(j){var h=j&&j.hourly;return !!h&&['time','temperature_2m','relative_humidity_2m','precipitation_probability','weather_code','wind_speed_10m'].every(function(k){return Array.isArray(h[k])})&&h.time.length>0}
/* 朝7時から夕方5時までの、いちばん低い気温などをまとめる */
function summary(j,date){var h=j&&j.hourly;if(!h||!h.time)return null;var r={min:null,max:null,hum:0,rain:0,wind:0,code:0,worst:0},cnt={};
 h.time.forEach(function(t,i){var hr=+t.slice(11,13);if(t.slice(0,10)!==date||hr<7||hr>17)return;var v=h.temperature_2m[i];if(v==null)return;
  r.min=r.min===null?v:Math.min(r.min,v);r.max=r.max===null?v:Math.max(r.max,v);r.hum=Math.max(r.hum,h.relative_humidity_2m[i]||0);r.rain=Math.max(r.rain,h.precipitation_probability[i]||0);r.wind=Math.max(r.wind,h.wind_speed_10m[i]||0);var c=h.weather_code[i]||0;cnt[c]=(cnt[c]||0)+1;r.worst=Math.max(r.worst,c)});
 Object.keys(cnt).forEach(function(c){if(!cnt[r.code]||cnt[c]>=cnt[r.code])r.code=+c});
 return r.min===null?null:r}
/* 講習だけの日は、工事の注意を出さない */
function advice(r,trades){var only=trades.length>0;trades=trades.filter(function(k){return k!=='course'});var a=[],has=function(k){return !trades.length?!only:trades.indexOf(k)>=0};
 if(r.min<=5){if(r.min>0&&(trades.length||!only))a.push('5度以下です。固まる・乾くのがとても遅いので、養生に注意。')}
 else if(r.min<=10){if(has('plaster'))a.push('10度以下です。モルタルは固まるのが遅くなります。養生と保温を考えてください。');if(has('paint'))a.push('10度以下です。塗料は乾くのが遅くなります。');if(has('proof'))a.push('10度以下です。防水材は固まるのが遅くなります。')}
 if(r.min<=0)a.push('氷点下です。水や材料を凍らせないように。'+(trades.length||!only?'固まる・乾くのもとても遅くなります。':''));
 if(r.hum>=85&&(has('paint')||has('proof')))a.push('湿度85%以上の時間あり。塗装・防水は注意。');
 if(r.rain>=50)a.push('雨や雪の確率が'+r.rain+'%です。');
 if(r.wind>=10)a.push('風が強い予報です(秒速'+Math.round(r.wind)+'m)。高い所と飛び散りに注意。');
 return a}
function url(la,lo){return'https://api.open-meteo.com/v1/forecast?latitude='+la.toFixed(2)+'&longitude='+lo.toFixed(2)+'&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m&wind_speed_unit=ms&timezone=Asia%2FTokyo&forecast_days=16'}
return{NAMES:NAMES,ok:ok,summary:summary,advice:advice,url:url}
});
