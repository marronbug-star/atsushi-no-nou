/* あつしの脳: 計算だけ(画面なし) */
(function(root,make){if(typeof module==='object')module.exports=make();else root.Core=make()})(this,function(){
'use strict';
var TR={plaster:'左官',paint:'塗装',proof:'防水',trip:'出張'},KEYS=['common','plaster','paint','proof','trip'];
var DEF={
 common:[['ヘルメット'],['安全靴'],['手袋'],['保護メガネ'],['マスク',1],['養生テープ',1],['マスカー',1],['ブルーシート'],['バケツ'],['ウエス',1],['脚立'],['延長コード'],['ゴミ袋',1],['図面'],['飲み物',1],['フルハーネス(安全帯)'],['救急箱'],['塩あめ・経口補水液',1],['ほうき・ちりとり'],['投光器'],['墨つぼ・チョーク'],['スケール(巻尺)']],
 plaster:[['コテ各種'],['コテ板'],['かくはん機'],['フネ'],['ふるい'],['水平器'],['定規'],['ハケ'],['材料(モルタル・しっくいなど)',1],['接着増強剤',1],['下地材(シーラー)',1],['ひしゃく・計量カップ'],['ワイヤーブラシ'],['ゴムハンマー'],['予備のミキサー羽根']],
 paint:[['塗料(中塗り・上塗り)',1],['下塗り材',1],['シンナー',1],['ローラー'],['ローラーの柄'],['ハケ'],['塗料用の容器'],['サンドペーパー',1],['皮スキ'],['色見本'],['有機溶剤用の防毒マスク'],['耐溶剤手袋'],['こし網',1],['かくはん棒'],['缶開け(マイナスドライバー)']],
 proof:[['防水材',1],['プライマー',1],['トップコート',1],['硬化剤',1],['補強の布',1],['はかり'],['かくはん機'],['ローラー'],['ゴムベラ'],['シーリング材',1],['シーリングガン'],['カッター'],['有機溶剤用の防毒マスク'],['耐溶剤手袋'],['脱泡ローラー'],['バックアップ材・ボンドブレーカー',1],['掃除機・ブロワー'],['含水率計']],
 trip:[['着替え'],['下着・靴下'],['作業着の替え'],['タオル'],['洗面道具・歯ブラシ'],['スマホの充電器'],['モバイルバッテリー'],['常備薬'],['マイナ保険証(または資格確認書)'],['運転免許証'],['資格証・修了証'],['現金・カード'],['ETCカード'],['防寒着'],['雨具']]};
/* ボタンで選ぶ道具。よく使う順。2つ目が1なら使い切る材料 */
var PICK={
 common:['脚立','ヘルメット','安全靴','手袋','フルハーネス(安全帯)','保護メガネ',['マスク',1],['養生テープ',1],['マスカー',1],'ブルーシート','バケツ',['ウエス',1],'延長コード','ほうき・ちりとり','投光器','スケール(巻尺)','墨つぼ・チョーク','カッター','電動ドライバー','高圧洗浄機','足場板','台車','発電機','掃除機・ブロワー','救急箱',['塩あめ・経口補水液',1],['飲み物',1],['ゴミ袋',1],'図面','雨具','防寒着','ジェットヒーター'],
 plaster:['コテ各種','コテ板','かくはん機','フネ','水平器','定規','ハケ','ひしゃく・計量カップ','ふるい','ワイヤーブラシ','ゴムハンマー','タガネ','スコップ','左官クワ','一輪車','散水ホース','霧吹き',['材料(モルタル・しっくいなど)',1],['下地材(シーラー)',1],['接着増強剤',1],'予備のミキサー羽根'],
 paint:['ローラー','ハケ','ローラーの柄','塗料用の容器','皮スキ',['サンドペーパー',1],'かくはん棒',['こし網',1],'有機溶剤用の防毒マスク','耐溶剤手袋','色見本','缶開け(マイナスドライバー)','シーリングガン','エアレス・スプレーガン','ケレン棒',['塗料(中塗り・上塗り)',1],['下塗り材',1],['シンナー',1]],
 proof:['ローラー','ゴムベラ','かくはん機','はかり','シーリングガン','カッター','脱泡ローラー','含水率計','掃除機・ブロワー','有機溶剤用の防毒マスク','耐溶剤手袋','金ゴテ','トーチバーナー',['防水材',1],['プライマー',1],['トップコート',1],['硬化剤',1],['補強の布',1],['シーリング材',1],['バックアップ材・ボンドブレーカー',1]],
 trip:['着替え','下着・靴下','作業着の替え','タオル','洗面道具・歯ブラシ','スマホの充電器','モバイルバッテリー','常備薬','マイナ保険証(または資格確認書)','運転免許証','資格証・修了証','現金・カード','ETCカード','防寒着','雨具','宿の予約の確認','サンダル','洗濯洗剤','爪切り','延長タップ','寝巻き']};
/* v1のときの基本リストの数。これより後ろが、増えた物 */
var V1N={common:15,plaster:10,paint:10,proof:12};
var seq=0;
function id(){return Date.now().toString(36)+(seq++).toString(36)+Math.random().toString(36).slice(2,8)}
function str(v,n){return typeof v==='string'?Array.from(v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g,' ').trim()).slice(0,n).join(''):''}
function norm(s){return s.normalize('NFKC').replace(/\s+/g,'').toLowerCase()}
function same(a,b){return norm(a)===norm(b)}
function date(v){if(typeof v!=='string'||!/^\d{4}-\d\d-\d\d$/.test(v))return'';var d=new Date(v+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===v?v:''}
function shift(v,n){var d=new Date(v+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function geo(v){return v&&typeof v.la==='number'&&typeof v.lo==='number'&&Math.abs(v.la)<=90&&Math.abs(v.lo)<=180?{la:v.la,lo:v.lo}:null}
/* 場所は1つだけ。GPSがあれば町の名前は持たない */
function spot(x){if(x.geo)x.place='';return x}
function kind(v){return v==='material'?'material':'tool'}
function fresh(){var b={};KEYS.forEach(function(k){b[k]=DEF[k].map(function(x){return{name:x[0],kind:x[1]?'material':'tool'}})});return{app:'atsushi-no-nou',v:2,sites:[],base:b,missed:[],stays:[],park:true}}
function trades(a){return Array.isArray(a)?Object.keys(TR).filter(function(k){return a.indexOf(k)>=0}):[]}
function arr(v,n){return Array.isArray(v)?v.slice(0,n).filter(function(x){return x&&typeof x==='object'}):[]}
function clean(v){
 var s=fresh();if(!v||typeof v!=='object')return s;var ids={};
 function uid(x){var r=typeof x==='string'&&/^[\w-]{1,40}$/.test(x)&&!ids['_'+x]?x:id();ids['_'+r]=1;return r}
 KEYS.forEach(function(k){if(v.base&&Array.isArray(v.base[k]))s.base[k]=arr(v.base[k],500).map(function(x){return{name:str(x.name,60),kind:kind(x.kind)}}).filter(function(x){return x.name})});
 /* 最初の公開版(v1)の記録には、あとで増えた道具を足す。自分で消した物は戻さない */
 if(!(v.v>=2))Object.keys(V1N).forEach(function(k){DEF[k].slice(V1N[k]).forEach(function(d){if(s.base[k].length<500&&!has(s.base[k],d[0]))s.base[k].push({name:d[0],kind:d[1]?'material':'tool'})})});
 s.sites=arr(v.sites,1e5).map(function(x){return spot({id:uid(x.id),name:str(x.name,60)||'名前なしの現場',date:date(x.date),place:str(x.place,80),geo:geo(x.geo),trades:trades(x.trades),checkedOn:date(x.checkedOn),
  items:arr(x.items,500).map(function(i){var o=i.out===true;return{id:uid(i.id),name:str(i.name,60),kind:kind(i.kind),src:KEYS.indexOf(i.src)>=0?i.src:'',out:o,back:o&&i.back===true,missed:i.missed===true}}).filter(function(i){return i.name})})});
 s.missed=arr(v.missed,1e5).map(function(m){return{name:str(m.name,60),kind:kind(m.kind),n:Math.max(1,Math.min(9999,Math.floor(+m.n)||1))}}).filter(function(m){return m.name});
 s.stays=arr(v.stays,1e5).map(function(t){return{id:uid(t.id),date:date(t.date),name:str(t.name,60),price:price(t.price)}}).filter(function(t){return t.name});
 s.park=v.park!==false;return s}
function price(v){var t=String(v==null?'':v).normalize('NFKC').replace(/[,、円¥\s]/g,''),n=/^\d+(\.0+)?$/.test(t)?Math.floor(+t):0;return n>0&&n<1e8?n:0}
function parse(t){var v=JSON.parse(t);if(!v||v.app!=='atsushi-no-nou'||!Array.isArray(v.sites))throw new Error('format');return clean(v)}
function dump(s){return JSON.stringify(s)}
function site(s,i){return s.sites.find(function(x){return x.id===i})}
function item(s,a,b){var x=site(s,a);return x&&x.items.find(function(i){return i.name&&i.id===b})}
function has(a,n){return a.some(function(x){return same(x.name,n)})}
function fill(s,x,ks){ks.forEach(function(k){s.base[k].forEach(function(b){if(!has(x.items,b.name)&&x.items.length<500)x.items.push({id:id(),name:b.name,kind:b.kind,src:k,out:false,back:false,missed:false})})})}
function addSite(s,d){
 var x={id:id(),name:str(d.name,60)||'名前なしの現場',date:date(d.date),place:str(d.place,80),geo:geo(d.geo),trades:trades(d.trades),checkedOn:'',items:[]};
 spot(x);fill(s,x,['common'].concat(x.trades));
 s.missed.forEach(function(m){if(!has(x.items,m.name)&&!KEYS.some(function(k){return has(s.base[k],m.name)}))x.items.push({id:id(),name:m.name,kind:kind(m.kind),src:'',out:false,back:false,missed:false})});
 x.items=x.items.filter(function(i){return has(s.missed,i.name)}).concat(x.items.filter(function(i){return !has(s.missed,i.name)})).slice(0,500);
 s.sites.push(x);return x}
function editSite(s,i,d){var x=site(s,i);if(!x)return;
 if('name'in d)x.name=str(d.name,60)||'名前なしの現場';if('date'in d)x.date=date(d.date);if('place'in d)x.place=str(d.place,80);if('geo'in d)x.geo=geo(d.geo);spot(x);
 if(d.trades){var old=x.trades;x.trades=trades(d.trades);var gone=old.filter(function(k){return x.trades.indexOf(k)<0});
  x.items=x.items.filter(function(it){return gone.indexOf(it.src)<0||it.out||it.missed||x.trades.concat('common').some(function(k){return has(s.base[k],it.name)})});
  fill(s,x,x.trades.filter(function(k){return old.indexOf(k)<0}))}
 return x}
function toggle(s,a,b,w,today){var x=site(s,a),i=item(s,a,b);if(!i)return;
 if(w==='back'){if(i.out)i.back=!i.back}else{var first=!x.items.some(function(q){return q.out});i.out=!i.out;if(!i.out)i.back=false;else if(first||!x.checkedOn)x.checkedOn=date(today);if(!x.items.some(function(q){return q.out}))x.checkedOn=''}
 return i}
function toggleMissed(s,a,b){var i=item(s,a,b);if(!i)return;i.missed=!i.missed;var m=s.missed.find(function(q){return same(q.name,i.name)});
 if(i.missed){i.out=i.back=false;if(m)m.n++;else s.missed.push({name:i.name,kind:i.kind,n:1});var x=site(s,a);if(!x.items.some(function(q){return q.out}))x.checkedOn=''}else if(m&&--m.n<1)s.missed.splice(s.missed.indexOf(m),1);
 return i}
function addItem(s,a,n,k,always){var x=site(s,a);n=str(n,60);if(!n)return'empty';if(!x)return'gone';if(has(x.items,n))return'dup';if(x.items.length>=500)return'full';
 x.items.push({id:id(),name:n,kind:kind(k),src:'',out:false,back:false,missed:false});if(always&&s.base.common.length<500&&!has(s.base.common,n))s.base.common.push({name:n,kind:kind(k)});return'ok'}
function removeItem(s,a,b){var x=site(s,a);if(!x)return;var n=x.items.findIndex(function(i){return i.id===b});if(n<0)return;return{at:n,it:x.items.splice(n,1)[0]}}
function move(s,a,b,d){var x=site(s,a);if(!x)return;var n=x.items.findIndex(function(i){return i.id===b}),m=n+d;if(n<0||m<0||m>=x.items.length)return;var t=x.items[n];x.items[n]=x.items[m];x.items[m]=t}
function progress(x,w){var a=w==='back'?x.items.filter(function(i){return i.kind==='tool'&&i.out}):x.items,l=a.filter(function(i){return !i[w]}).length;return{total:a.length,left:l,done:a.length>0&&l===0}}
function reset(s,a){var x=site(s,a);if(!x)return;x.items.forEach(function(i){i.out=i.back=i.missed=false});x.checkedOn=''}
function again(s,a,d){var x=site(s,a);if(!x)return;reset(s,a);x.date=date(d);return x}
function keep(s,a,today){var x=site(s,a);if(x&&x.checkedOn)x.checkedOn=date(today)}
function stale(x,today){return x.checkedOn&&x.checkedOn<today?x.checkedOn:null}
function sorted(s,today){function g(x){return !x.date?1:x.date>=today?0:2}return s.sites.map(function(x,i){return[x,i]}).sort(function(p,q){var a=p[0],b=q[0];return g(a)-g(b)||(g(a)===2?(a.date<b.date?1:a.date>b.date?-1:0):(a.date<b.date?-1:a.date>b.date?1:0))||p[1]-q[1]}).map(function(p){return p[0]})}
function eve(x){return shift(x.date,-1).replace(/-/g,'')}
function gcal(x){return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('持ち物の確認: '+x.name)+'&dates='+eve(x)+'T200000/'+eve(x)+'T201500&ctz=Asia/Tokyo&details='+encodeURIComponent('「あつしの脳」を開いて、明日の持ち物を確認')}
function bytes(c){var n=c.codePointAt(0);return n<128?1:n<2048?2:n<65536?3:4}
function ics(x){function e(t){return t.replace(/([\\,;])/g,'\\$1')}
 var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//atsushi-no-nou//JA','BEGIN:VEVENT','UID:'+x.id+'@atsushi-no-nou','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+eve(x)+'T200000','DTEND:'+eve(x)+'T201500','SUMMARY:'+e('持ち物の確認: '+x.name),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e('明日の持ち物を確認'),'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''];
 return L.map(function(l){var o='',n=0;Array.from(l).forEach(function(c){var b=bytes(c);if(n+b>74){o+='\r\n ';n=1}o+=c;n+=b});return o}).join('\r\n')}
function mapUrl(q,o){q=q+(o.park?' 駐車場あり':'');if(o.place)return'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q+' '+o.place);
 if(o.pos)return'https://www.google.com/maps/search/'+encodeURIComponent(q)+'/@'+o.pos.la.toFixed(5)+','+o.pos.lo.toFixed(5)+',14z';
 return'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)}
return{PICK:PICK,TR:TR,KEYS:KEYS,id:id,str:str,date:date,price:price,same:same,has:has,shift:shift,fresh:fresh,clean:clean,parse:parse,dump:dump,site:site,item:item,addSite:addSite,editSite:editSite,toggle:toggle,toggleMissed:toggleMissed,addItem:addItem,removeItem:removeItem,move:move,progress:progress,reset:reset,again:again,keep:keep,stale:stale,sorted:sorted,gcal:gcal,ics:ics,mapUrl:mapUrl}
});
