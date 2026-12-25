/* あつしの脳: 現場の天気(Open-Meteo)。気温が低い日は注意を出す */
(function(root,make){if(typeof module==='object')module.exports=make();else root.Wx=make()})(this,function(){
'use strict';
var TOWNS={'札幌':[43.06,141.35],'小樽':[43.19,141.00],'旭川':[43.77,142.37],'函館':[41.77,140.73],'帯広':[42.92,143.20],'釧路':[42.98,144.38],'北見':[43.80,143.89],'苫小牧':[42.63,141.61],'室蘭':[42.32,140.97],'千歳':[42.82,141.65],'恵庭':[42.88,141.58],'江別':[43.10,141.54],'北広島':[42.99,141.56],'石狩':[43.17,141.32],'岩見沢':[43.20,141.76],'滝川':[43.56,141.91],'留萌':[43.94,141.64],'稚内':[45.42,141.67],'網走':[44.02,144.27],'紋別':[44.36,143.35],'名寄':[44.36,142.46],'富良野':[43.34,142.38],'倶知安':[42.90,140.76],'余市':[43.19,140.79],'登別':[42.41,141.11],'伊達':[42.47,140.86],'根室':[43.33,145.58],'中標津':[43.56,144.97],'北斗':[41.82,140.65],'美唄':[43.33,141.85],'砂川':[43.49,141.90],'深川':[43.72,142.05],'赤平':[43.56,142.04],'芦別':[43.52,142.19],'歌志内':[43.52,142.03],'三笠':[43.25,141.88],'夕張':[43.06,141.97],'士別':[44.18,142.40],'当別':[43.22,141.52],'長沼':[43.01,141.70],'栗山':[43.06,141.78],'岩内':[42.98,140.51],'ニセコ':[42.81,140.69],'八雲':[42.26,140.27],'七飯':[41.90,140.69],'松前':[41.43,140.11],'江差':[41.87,140.13],'白老':[42.55,141.36],'浦河':[42.17,142.77],'音更':[42.99,143.20],'芽室':[42.91,143.05],'幕別':[42.91,143.36],'東川':[43.70,142.51],'美瑛':[43.59,142.47],'羽幌':[44.36,141.70],'枝幸':[44.94,142.58],'美幌':[43.82,144.11],'斜里':[43.91,144.67],'遠軽':[44.06,143.53],'弟子屈':[43.49,144.46],'厚岸':[43.05,144.85],'別海':[43.39,145.12]};
var NAMES={0:'快晴',1:'晴れ',2:'晴れ時々くもり',3:'くもり',45:'霧',48:'霧',51:'小雨',53:'小雨',55:'雨',56:'みぞれ',57:'みぞれ',61:'雨',63:'雨',65:'強い雨',66:'みぞれ',67:'みぞれ',71:'雪',73:'雪',75:'大雪',77:'雪',80:'にわか雨',81:'にわか雨',82:'激しい雨',85:'雪',86:'雪',95:'雷雨',96:'雷雨',99:'雷雨'};
/* ほかの県の住所、郡や路線の名前、人の名前(伊達様邸など)は、町と見なさない */
function town(p){var s=String(p||''),best='',at=1e9;if(/東京都|大阪府|京都府|[^\s\d]{2,3}県/.test(s))return'';Object.keys(TOWNS).forEach(function(n){for(var i=s.indexOf(n);i>=0;i=s.indexOf(n,i+1)){if(/^(郡|本線|線|台|様|さん|さま|氏|邸|宅|枝幸)/.test(s.slice(i+n.length)))continue;if(i<at){best=n;at=i}break}});return best}
/* 朝7時から夕方5時までの、いちばん低い気温などをまとめる */
function summary(j,date){var h=j&&j.hourly;if(!h||!h.time)return null;var r={min:null,max:null,hum:0,rain:0,wind:0,code:0,worst:0},cnt={};
 h.time.forEach(function(t,i){var hr=+t.slice(11,13);if(t.slice(0,10)!==date||hr<7||hr>17)return;var v=h.temperature_2m[i];if(v==null)return;
  r.min=r.min===null?v:Math.min(r.min,v);r.max=r.max===null?v:Math.max(r.max,v);r.hum=Math.max(r.hum,h.relative_humidity_2m[i]||0);r.rain=Math.max(r.rain,h.precipitation_probability[i]||0);r.wind=Math.max(r.wind,h.wind_speed_10m[i]||0);var c=h.weather_code[i]||0;cnt[c]=(cnt[c]||0)+1;r.worst=Math.max(r.worst,c)});
 Object.keys(cnt).forEach(function(c){if(!cnt[r.code]||cnt[c]>=cnt[r.code])r.code=+c});
 return r.min===null?null:r}
/* 出張や講習だけの日は、工事の注意を出さない */
function advice(r,trades){var only=trades.length>0;trades=trades.filter(function(k){return k!=='trip'&&k!=='course'});var a=[],has=function(k){return !trades.length?!only:trades.indexOf(k)>=0};
 if(r.min<=5){if(r.min>0&&(trades.length||!only))a.push('5度以下です。固まる・乾くのがとても遅いので、養生に注意。')}
 else if(r.min<=10){if(has('plaster'))a.push('10度以下です。モルタルは固まるのが遅くなります。養生と保温を考えてください。');if(has('paint'))a.push('10度以下です。塗料は乾くのが遅くなります。');if(has('proof'))a.push('10度以下です。防水材は固まるのが遅くなります。')}
 if(r.min<=0)a.push('氷点下です。水や材料を凍らせないように。'+(trades.length||!only?'固まる・乾くのもとても遅くなります。':''));
 if(r.hum>=85&&(has('paint')||has('proof')))a.push('湿度85%以上の時間あり。塗装・防水は注意。');
 if(r.rain>=50)a.push('雨や雪の確率が'+r.rain+'%です。');
 if(r.wind>=10)a.push('風が強い予報です(秒速'+Math.round(r.wind)+'m)。高い所と飛び散りに注意。');
 return a}
function url(la,lo){return'https://api.open-meteo.com/v1/forecast?latitude='+la.toFixed(2)+'&longitude='+lo.toFixed(2)+'&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m&wind_speed_unit=ms&timezone=Asia%2FTokyo&forecast_days=16'}
return{TOWNS:TOWNS,NAMES:NAMES,town:town,summary:summary,advice:advice,url:url}
});
