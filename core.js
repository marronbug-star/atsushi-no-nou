/* あつしの脳: 計算だけ(画面なし) */
(function(root,make){if(typeof module==='object')module.exports=make();else root.Core=make()})(this,function(){
'use strict';
var TR={plaster:'左官',paint:'塗装',proof:'防水',course:'講習',other:'その他',trip:'出張'},KEYS=['common','plaster','paint','proof','course','other','trip'];
var DEF={
 common:[['養生テープ',1],['マスカー',1],['ブルーシート'],['バケツ'],['ウエス',1],['脚立'],['延長コード'],['ゴミ袋',1],['図面'],['救急箱'],['ほうき・ちりとり'],['投光器'],['墨つぼ・チョーク'],['スケール(巻尺)'],['カギ(車・現場)']],
 plaster:[['コテ各種'],['コテ板'],['かくはん機'],['フネ'],['ふるい'],['水平器'],['定規'],['ハケ'],['材料(モルタル・しっくいなど)',1],['接着増強剤',1],['下地材(シーラー)',1],['ひしゃく・計量カップ'],['ワイヤーブラシ'],['ゴムハンマー'],['予備のミキサー羽根']],
 paint:[['塗料(中塗り・上塗り)',1],['下塗り材',1],['シンナー',1],['ローラー'],['ローラーの柄'],['ハケ'],['塗料用の容器'],['サンドペーパー',1],['皮スキ'],['色見本'],['こし網',1],['かくはん棒'],['缶開け(マイナスドライバー)']],
 proof:[['防水材',1],['プライマー',1],['トップコート',1],['硬化剤',1],['補強の布',1],['はかり'],['かくはん機'],['ローラー'],['ゴムベラ'],['シーリング材',1],['シーリングガン'],['カッター'],['脱泡ローラー'],['バックアップ材・ボンドブレーカー',1],['掃除機・ブロワー'],['含水率計']],
 course:[['受講票'],['運転免許証'],['筆記用具'],['テキスト'],['証明写真'],['印鑑'],['資格証・修了証'],['電卓'],['会場の地図'],['カギ(車・現場)']],
 other:[],
 trip:[['着替え'],['下着・靴下'],['作業着の替え'],['タオル'],['洗面道具・歯ブラシ'],['スマホの充電器'],['常備薬'],['マイナ保険証(または資格確認書)'],['運転免許証'],['資格証・修了証'],['ETCカード'],['防寒着'],['雨具']]};
/* ボタンで選ぶ道具。よく使う順。2つ目が1なら使い切る材料 */
var PICK={
 common:['ETCカード','ガソリンカード','脚立',['養生テープ',1],['マスカー',1],'ブルーシート','バケツ',['ウエス',1],'延長コード','ほうき・ちりとり','投光器','スケール(巻尺)','墨つぼ・チョーク','カッター','電動ドライバー','高圧洗浄機','足場板','台車','発電機','掃除機・ブロワー','救急箱',['ゴミ袋',1],'図面','ジェットヒーター','カギ(車・現場)','雨具','防寒着'],
 plaster:['コテ各種','コテ板','かくはん機','フネ','水平器','定規','ハケ','ひしゃく・計量カップ','ふるい','ワイヤーブラシ','ゴムハンマー','タガネ','スコップ','左官クワ','一輪車','散水ホース','霧吹き',['材料(モルタル・しっくいなど)',1],['下地材(シーラー)',1],['接着増強剤',1],'予備のミキサー羽根'],
 paint:['ローラー','ハケ','ローラーの柄','塗料用の容器','皮スキ',['サンドペーパー',1],'かくはん棒',['こし網',1],'色見本','缶開け(マイナスドライバー)','シーリングガン','エアレス・スプレーガン','ケレン棒',['塗料(中塗り・上塗り)',1],['下塗り材',1],['シンナー',1]],
 proof:['ローラー','ゴムベラ','かくはん機','はかり','シーリングガン','カッター','脱泡ローラー','含水率計','掃除機・ブロワー','金ゴテ','トーチバーナー',['防水材',1],['プライマー',1],['トップコート',1],['硬化剤',1],['補強の布',1],['シーリング材',1],['バックアップ材・ボンドブレーカー',1]],
 course:['受講票','運転免許証','筆記用具','テキスト','証明写真','印鑑','資格証・修了証','電卓','会場の地図','カギ(車・現場)','受講料'],
 other:['インパクトドライバー','丸ノコ','ハンマー','バール','ペンチ・ニッパー','ドライバーセット','水平器','スコップ','一輪車',['ビス・釘',1],['結束バンド',1],['ガムテープ',1]],
 trip:['着替え','下着・靴下','作業着の替え','タオル','洗面道具・歯ブラシ','スマホの充電器','常備薬','マイナ保険証(または資格確認書)','運転免許証','資格証・修了証','ETCカード','防寒着','雨具','宿の予約の確認']};
/* v1のときの基本リストの数。これより後ろが、増えた物 */
var V1N={common:9,plaster:10,paint:10,proof:12};
/* v2のあとに増えた物 */
var V3={common:['カギ(車・現場)']};
/* 仕事に関係ないので、v4でやめた物。自分で足した分は消さない */
var DROP={common:['塩あめ・経口補水液','飲み物','弁当','財布'],course:['塩あめ・経口補水液','飲み物','弁当','財布','スマホの充電器'],trip:['モバイルバッテリー','現金・カード']};
/* いつも自分が身につけている物。v5でやめた */
var WEAR={common:['ヘルメット','安全靴','手袋','保護メガネ','マスク','フルハーネス(安全帯)'],paint:['有機溶剤用の防毒マスク','耐溶剤手袋'],proof:['有機溶剤用の防毒マスク','耐溶剤手袋']};
function drop(s,D){function dropped(k,x){return !!D[k]&&D[k].some(function(n){return same(n,x.name)})}
 Object.keys(D).forEach(function(k){s.base[k]=s.base[k].filter(function(x){return !dropped(k,x)})});s.sites.forEach(function(x){x.items=x.items.filter(function(i){return !dropped(i.src,i)||x.trades.some(function(k){return has(s.base[k],i.name)})})});s.missed=s.missed.filter(function(m){return !KEYS.some(function(k){return dropped(k,m)})||KEYS.some(function(k){return has(s.base[k],m.name)})})}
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
function fresh(){var b={};KEYS.forEach(function(k){b[k]=DEF[k].map(function(x){return{name:x[0],kind:x[1]?'material':'tool'}})});return{app:'atsushi-no-nou',v:5,sites:[],base:b,missed:[],stays:[],park:true}}
function trades(a){return Array.isArray(a)?Object.keys(TR).filter(function(k){return a.indexOf(k)>=0}):[]}
function arr(v,n){return Array.isArray(v)?v.slice(0,n).filter(function(x){return x&&typeof x==='object'}):[]}
function clean(v){
 var s=fresh();if(!v||typeof v!=='object')return s;var ids={};
 function uid(x){var r=typeof x==='string'&&/^[\w-]{1,40}$/.test(x)&&!ids['_'+x]?x:id();ids['_'+r]=1;return r}
 KEYS.forEach(function(k){if(v.base&&Array.isArray(v.base[k]))s.base[k]=arr(v.base[k],500).map(function(x){return{name:str(x.name,60),kind:kind(x.kind)}}).filter(function(x){return x.name})});
 /* 最初の公開版(v1)の記録には、あとで増えた道具を足す。自分で消した物は戻さない */
 if(!(v.v>=2))Object.keys(V1N).forEach(function(k){DEF[k].slice(V1N[k]).forEach(function(d){if(s.base[k].length<500&&!has(s.base[k],d[0]))s.base[k].push({name:d[0],kind:d[1]?'material':'tool'})})});
 if(v.v===2)Object.keys(V3).forEach(function(k){DEF[k].forEach(function(d){if(V3[k].indexOf(d[0])>=0&&s.base[k].length<500&&!has(s.base[k],d[0]))s.base[k].push({name:d[0],kind:d[1]?'material':'tool'})})});
 s.sites=arr(v.sites,1e5).map(function(x){return spot({id:uid(x.id),name:str(x.name,60)||'名前なしの現場',date:date(x.date),place:str(x.place,80),geo:geo(x.geo),trades:trades(x.trades),ask:x.ask===true,checkedOn:date(x.checkedOn),
  items:arr(x.items,500).map(function(i){var o=i.out===true;return{id:uid(i.id),name:str(i.name,60),kind:kind(i.kind),src:KEYS.indexOf(i.src)>=0?i.src:'',out:o,back:o&&i.back===true,missed:i.missed===true}}).filter(function(i){return i.name})})});
 s.missed=arr(v.missed,1e5).map(function(m){return{name:str(m.name,60),kind:kind(m.kind),n:Math.max(1,Math.min(9999,Math.floor(+m.n)||1))}}).filter(function(m){return m.name});
 if(!(v.v>=4))drop(s,DROP);if(!(v.v>=5))drop(s,WEAR);
 s.stays=arr(v.stays,1e5).map(function(t){return{id:uid(t.id),date:date(t.date),name:str(t.name,60),price:price(t.price)}}).filter(function(t){return t.name});
 s.park=v.park!==false;return s}
function price(v){var t=String(v==null?'':v).normalize('NFKC').replace(/[,、円¥\s]/g,''),n=/^\d+(\.0+)?$/.test(t)?Math.floor(+t):0;return n>0&&n<1e8?n:0}
function parse(t){var v=JSON.parse(t);if(!v||v.app!=='atsushi-no-nou'||!Array.isArray(v.sites))throw new Error('format');return clean(v)}
function dump(s){return JSON.stringify(s)}
function site(s,i){return s.sites.find(function(x){return x.id===i})}
function item(s,a,b){var x=site(s,a);return x&&x.items.find(function(i){return i.name&&i.id===b})}
function has(a,n){return a.some(function(x){return same(x.name,n)})}
function fill(s,x,ks){ks.forEach(function(k){s.base[k].forEach(function(b){if(!has(x.items,b.name)&&x.items.length<500)x.items.push({id:id(),name:b.name,kind:b.kind,src:k,out:false,back:false,missed:false})})})}
/* 講習だけの日は、現場の道具(共通)を入れない */
function bases(t){var w=t.filter(function(k){return k!=='trip'});return(w.length&&w.every(function(k){return k==='course'})?[]:['common']).concat(t)}
/* ask=社長に言われた物だけを入れる現場。講習と出張の物だけ、先に入れておく */
function pre(x,ks){return x.ask?ks.filter(function(k){return k==='course'||k==='trip'}):ks}
function addSite(s,d,ask){
 var x={id:id(),name:str(d.name,60)||'名前なしの現場',date:date(d.date),place:str(d.place,80),geo:geo(d.geo),trades:trades(d.trades),ask:ask===true,checkedOn:'',items:[]};
 spot(x);fill(s,x,pre(x,bases(x.trades)));
 if(!x.ask)s.missed.forEach(function(m){if(!has(x.items,m.name)&&!KEYS.some(function(k){return has(s.base[k],m.name)}))x.items.push({id:id(),name:m.name,kind:kind(m.kind),src:'',out:false,back:false,missed:false})});
 x.items=x.items.filter(function(i){return has(s.missed,i.name)}).concat(x.items.filter(function(i){return !has(s.missed,i.name)})).slice(0,500);
 s.sites.push(x);return x}
/* 前の現場と同じ中身で、新しい現場を作る。忘れた物は一番上 */
function copySite(s,a,d){var o=site(s,a);if(!o)return;var x={id:id(),name:o.name,date:date(d),place:o.place,geo:geo(o.geo),trades:o.trades.slice(),ask:o.ask===true,checkedOn:'',items:o.items.map(function(i){return{id:id(),name:i.name,kind:i.kind,src:i.src,out:false,back:false,missed:false}})};
 x.items=x.items.filter(function(i){return has(s.missed,i.name)}).concat(x.items.filter(function(i){return !has(s.missed,i.name)}));s.sites.push(x);return x}
/* 名前がちがう現場を、新しい順に */
function recent(s,n){var l=[];s.sites.map(function(x,i){return[x,i]}).sort(function(p,q){return p[0].date<q[0].date?1:p[0].date>q[0].date?-1:q[1]-p[1]}).forEach(function(p){if(l.length<n&&!has(l,p[0].name))l.push(p[0])});return l}
/* 名前を打たなくてもよいように、工事と場所から付ける */
function autoName(d){var t=trades(d.trades),c=t.filter(function(k){return k!=='trip'}).join()==='course',n=t.filter(function(k){return k!=='trip'}).map(function(k){return TR[k]}),w=(n.length>3?n.slice(0,2).join('・')+'など':n.join('・'))||(t.length?'出張':''),p=str(d.place,30);return(p?p+' ':'')+(c?'講習':w?w+'の現場':'現場')}
/* 帰りの確認がまだの、7日以内の現場 */
function unback(s,t){var l=s.sites.filter(function(x){var p=progress(x,'back');return x.date&&x.date<t&&x.date>=shift(t,-7)&&p.total&&p.left});return l.sort(function(a,b){return a.date<b.date?1:-1})[0]}
function allBack(s,a){var x=site(s,a);if(x)x.items.forEach(function(i){if(i.out)i.back=true})}
/* 自分で足した物。もう一度打たなくて済むように */
function own(s,n){var l=[],p=KEYS.reduce(function(a,k){return a.concat(PICK[k].map(function(q){return{name:Array.isArray(q)?q[0]:q}}),DEF[k].map(function(q){return{name:q[0]}}))},[]);function add(i){if(l.length<n&&!has(l,i.name)&&!has(p,i.name))l.push({name:i.name,kind:i.kind})}s.missed.forEach(add);s.sites.slice(-60).reverse().forEach(function(x){x.items.forEach(add)});return l}
/* 声で言った物。「脚立とバケツ」のように、知っている物だけが並んでいれば分ける */
function hkey(t){return norm(t).replace(/刷毛/g,'ハケ').replace(/鏝/g,'コテ').replace(/[ぁ-ゖ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)+96)}).replace(/[・ト]/g,'')}
function names(s){var known=[];KEYS.forEach(function(k){PICK[k].forEach(function(p){known.push(Array.isArray(p)?{name:p[0],kind:'material'}:{name:p,kind:'tool'})});s.base[k].forEach(function(b){known.push(b)})});own(s,200).forEach(function(b){known.push(b)});return known}
/* 書き方だけがちがう、同じ物(はけ・刷毛・ハケ) */
function known(s,t){var h=hkey(str(t,60));return h?names(s).find(function(b){return hkey(b.name)===h}):null}
/* 「えーと」「持って行って」のような、物ではない言葉を取る */
function plain(w){w=w.trim();if(/^(あと|あの|で|じゃあ)$/.test(w))return'';return w.replace(/^(えーと|えっと|ええと|あのー|それと|それから)+/,'').replace(/(を|も|は)?(持って(行って|いって|行け|いけ|きて|来て|こい|け|く)?|用意(して)?|忘れ(ないで|るな|ずに)|お願い(します)?|頼む|ください)+[ねよ]?$/,'').trim()}
function heard(s,t){t=str(t,200).replace(/[。、,\s]+$/,'');if(!t)return[];var known=names(s),l=[];
 function find(w){return look(w)||look(w.replace(/^(あと|じゃあ|で|あの)/,'').replace(/(です)?[ねよも]$/,''))}
 function look(w){var h=hkey(w);return h?known.find(function(b){return hkey(b.name)===h})||known.find(function(b){return b.name.split(/[(・)]/).some(function(q){return q&&hkey(q)===h})}):null}
 function all(a){var f=a.map(plain).filter(Boolean).map(find);return f.length&&f.every(Boolean)?f:null}
 var r=all([t])||all(t.split(/[、,。\s]+|と/))||t.split(/[、,。]+/).map(plain).filter(Boolean).map(function(w){return find(w)||{name:str(w,60),kind:'tool'}});
 r.forEach(function(b){if(!has(l,b.name))l.push({name:b.name,kind:b.kind})});return l}
/* 同じ仕事で3回以上持って行った物を、多い順に。カード2つは、いつも先頭 */
function often(s,x,n){var c={},l=[];s.sites.filter(function(y){return y.id!==x.id&&y.trades.some(function(k){return x.trades.indexOf(k)>=0})}).slice(-40).forEach(function(y){y.items.forEach(function(i){if(!i.out||i.src)return;var k='_'+norm(i.name);if(!c[k]){c[k]={name:i.name,kind:i.kind,n:0};l.push(c[k])}c[k].n++})});
 l=l.filter(function(i){return i.n>=3&&!same(i.name,'ETCカード')&&!same(i.name,'ガソリンカード')}).sort(function(a,b){return b.n-a.n}).slice(0,n);return l.length?[{name:'ETCカード',kind:'tool'},{name:'ガソリンカード',kind:'tool'}].concat(l):[]}
function editSite(s,i,d){var x=site(s,i);if(!x)return;
 if('name'in d)x.name=str(d.name,60)||'名前なしの現場';if('date'in d)x.date=date(d.date);if('place'in d)x.place=str(d.place,80);if('geo'in d)x.geo=geo(d.geo);spot(x);
 if(d.trades){var old=bases(x.trades),now;x.trades=trades(d.trades);now=bases(x.trades);var gone=old.filter(function(k){return now.indexOf(k)<0});
  x.items=x.items.filter(function(it){return gone.indexOf(it.src)<0||it.out||it.missed||now.some(function(k){return has(s.base[k],it.name)})});
  fill(s,x,pre(x,now.filter(function(k){return old.indexOf(k)<0})))}
 return x}
function toggle(s,a,b,w,today){var x=site(s,a),i=item(s,a,b);if(!i)return;
 if(w==='back'){if(i.out)i.back=!i.back}else{var first=!x.items.some(function(q){return q.out});i.out=!i.out;if(!i.out)i.back=false;else if(first||!x.checkedOn)x.checkedOn=date(today);if(!x.items.some(function(q){return q.out}))x.checkedOn=''}
 return i}
function toggleMissed(s,a,b){var i=item(s,a,b);if(!i)return;i.missed=!i.missed;var m=s.missed.find(function(q){return same(q.name,i.name)});
 if(i.missed){i.out=i.back=false;if(m)m.n++;else s.missed.push({name:i.name,kind:i.kind,n:1});var x=site(s,a);if(!x.items.some(function(q){return q.out}))x.checkedOn=''}else if(m&&--m.n<1)s.missed.splice(s.missed.indexOf(m),1);
 return i}
function addItem(s,a,n,k,always){var x=site(s,a);n=str(n,60);if(!n)return'empty';if(!x)return'gone';if(has(x.items,n))return'dup';if(x.items.length>=500)return'full';
 x.items.push({id:id(),name:n,kind:kind(k),src:'',out:false,back:false,missed:false});if(always&&s.base.common.length<500&&!has(s.base.common,n))s.base.common.push({name:n,kind:kind(k)});return'ok'}
/* まだ積んでいない物を、全部外す */
function clearPick(s,a){var x=site(s,a);if(x)x.items=x.items.filter(function(i){return i.out||i.missed})}
function removeItem(s,a,b){var x=site(s,a);if(!x)return;var n=x.items.findIndex(function(i){return i.id===b});if(n<0)return;var it=x.items.splice(n,1)[0];if(!x.items.some(function(q){return q.out}))x.checkedOn='';return{at:n,it:it}}
function move(s,a,b,d){var x=site(s,a);if(!x)return;var n=x.items.findIndex(function(i){return i.id===b}),m=n+d;if(n<0||m<0||m>=x.items.length)return;var t=x.items[n];x.items[n]=x.items[m];x.items[m]=t}
function progress(x,w){var a=w==='back'?x.items.filter(function(i){return i.kind==='tool'&&i.out}):x.items,l=a.filter(function(i){return !i[w]}).length;return{total:a.length,left:l,done:a.length>0&&l===0}}
function reset(s,a){var x=site(s,a);if(!x)return;x.items.forEach(function(i){i.out=i.back=i.missed=false});x.checkedOn=''}
function again(s,a,d){var x=site(s,a);if(!x)return;reset(s,a);x.date=date(d);return x}
function keep(s,a,today){var x=site(s,a);if(x&&x.checkedOn)x.checkedOn=date(today)}
function stale(x,today){return x.checkedOn&&x.checkedOn<today?x.checkedOn:null}
function sorted(s,today){function g(x){return !x.date?1:x.date>=today?0:2}return s.sites.map(function(x,i){return[x,i]}).sort(function(p,q){var a=p[0],b=q[0];return g(a)-g(b)||(g(a)===2?(a.date<b.date?1:a.date>b.date?-1:0):(a.date<b.date?-1:a.date>b.date?1:0))||p[1]-q[1]}).map(function(p){return p[0]})}
function eve(x){return shift(x.date,-1).replace(/-/g,'')}
function gcal(x){return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('持ち物の確認: '+x.name)+'&dates='+eve(x)+'T200000/'+eve(x)+'T201500&ctz=Asia/Tokyo&details='+encodeURIComponent('「あつしの脳」を開いて、明日の持ち物を確認')}
/* 毎日の合図。1回入れれば、ずっと続く */
function dailyUrl(t,h,txt){var d=t.replace(/-/g,'');return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(txt)+'&dates='+d+'T'+h+'0000/'+d+'T'+h+'1500&recur='+encodeURIComponent('RRULE:FREQ=DAILY')+'&ctz=Asia/Tokyo'}
function dailyIcs(t,l){var d=t.replace(/-/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//atsushi-no-nou//JA'];l.forEach(function(e){L.push('BEGIN:VEVENT','UID:daily'+e[0]+'@atsushi-no-nou','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+d+'T'+e[0]+'0000','DTEND:'+d+'T'+e[0]+'1500','RRULE:FREQ=DAILY','SUMMARY:'+e[1],'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e[1],'TRIGGER:PT0M','END:VALARM','END:VEVENT')});return L.concat('END:VCALENDAR','').join('\r\n')}
function bytes(c){var n=c.codePointAt(0);return n<128?1:n<2048?2:n<65536?3:4}
function ics(x){function e(t){return t.replace(/([\\,;])/g,'\\$1')}
 var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//atsushi-no-nou//JA','BEGIN:VEVENT','UID:'+x.id+'@atsushi-no-nou','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+eve(x)+'T200000','DTEND:'+eve(x)+'T201500','SUMMARY:'+e('持ち物の確認: '+x.name),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e('明日の持ち物を確認'),'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''];
 return L.map(function(l){var o='',n=0;Array.from(l).forEach(function(c){var b=bytes(c);if(n+b>74){o+='\r\n ';n=1}o+=c;n+=b});return o}).join('\r\n')}
function mapUrl(q,o){q=q+(o.park?' 駐車場あり':'');if(o.place)return'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q+' '+o.place);
 if(o.pos)return'https://www.google.com/maps/search/'+encodeURIComponent(q)+'/@'+o.pos.la.toFixed(5)+','+o.pos.lo.toFixed(5)+',14z';
 return'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)}
return{bases:bases,trades:trades,PICK:PICK,TR:TR,KEYS:KEYS,id:id,str:str,date:date,price:price,same:same,has:has,shift:shift,fresh:fresh,clean:clean,parse:parse,dump:dump,site:site,item:item,addSite:addSite,copySite:copySite,recent:recent,autoName:autoName,unback:unback,allBack:allBack,own:own,often:often,heard:heard,known:known,dailyUrl:dailyUrl,dailyIcs:dailyIcs,editSite:editSite,toggle:toggle,toggleMissed:toggleMissed,addItem:addItem,clearPick:clearPick,removeItem:removeItem,move:move,progress:progress,reset:reset,again:again,keep:keep,stale:stale,sorted:sorted,gcal:gcal,ics:ics,mapUrl:mapUrl}
});
