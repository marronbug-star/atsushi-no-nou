/* あつしの脳: 計算だけ(画面なし) */
(function(root,make){if(typeof module==='object')module.exports=make();else root.Core=make()})(this,function(){
'use strict';
var TR={plaster:'左官',paint:'塗装',proof:'防水',course:'講習',other:'その他'},KEYS=['common','plaster','paint','proof','course','other'];
var DEF={
 common:[['養生テープ',1],['マスカー',1],['ブルーシート'],['バケツ'],['ウエス',1],['脚立'],['延長コード'],['ゴミ袋',1],['図面'],['救急箱'],['ほうき・ちりとり'],['投光器'],['墨つぼ・チョーク'],['スケール(巻尺)'],['カギ(車・現場)']],
 plaster:[['コテ各種'],['コテ板'],['かくはん機'],['フネ'],['ふるい'],['水平器'],['定規'],['ハケ'],['材料(モルタル・しっくいなど)',1],['接着増強剤',1],['下地材(シーラー)',1],['ひしゃく・計量カップ'],['ワイヤーブラシ'],['ゴムハンマー'],['予備のミキサー羽根']],
 paint:[['塗料(中塗り・上塗り)',1],['下塗り材',1],['シンナー',1],['ローラー'],['ローラーの柄'],['ハケ'],['塗料用の容器'],['サンドペーパー',1],['皮スキ'],['色見本'],['こし網',1],['かくはん棒'],['缶開け(マイナスドライバー)']],
 proof:[['防水材',1],['プライマー',1],['トップコート',1],['硬化剤',1],['補強の布',1],['はかり'],['かくはん機'],['ローラー'],['ゴムベラ'],['シーリング材',1],['シーリングガン'],['カッター'],['脱泡ローラー'],['バックアップ材・ボンドブレーカー',1],['掃除機・ブロワー'],['含水率計']],
 course:[['受講票'],['運転免許証'],['筆記用具'],['テキスト'],['証明写真'],['印鑑'],['資格証・修了証'],['電卓'],['会場の地図'],['カギ(車・現場)']],
 other:[]};
/* 出張はv6でやめた。前の記録からも、着替えなどを消す */
var TRIP=['着替え','下着・靴下','作業着の替え','タオル','洗面道具・歯ブラシ','スマホの充電器','常備薬','マイナ保険証(または資格確認書)','運転免許証','資格証・修了証','宿の予約の確認'];
/* ボタンで選ぶ道具。よく使う順。2つ目が1なら使い切る材料 */
var PICK={
 common:['ETCカード','ガソリンカード','脚立',['養生テープ',1],['マスカー',1],'ブルーシート','バケツ',['ウエス',1],'延長コード','ほうき・ちりとり','投光器','スケール(巻尺)','墨つぼ・チョーク','カッター','電動ドライバー','高圧洗浄機','足場板','台車','発電機','掃除機・ブロワー','救急箱',['ゴミ袋',1],'図面','ジェットヒーター','カギ(車・現場)','雨具','防寒着'],
 plaster:['コテ各種','コテ板','かくはん機','フネ','水平器','定規','ハケ','ひしゃく・計量カップ','ふるい','ワイヤーブラシ','ゴムハンマー','タガネ','スコップ','左官クワ','一輪車','散水ホース','霧吹き',['材料(モルタル・しっくいなど)',1],['下地材(シーラー)',1],['接着増強剤',1],'予備のミキサー羽根'],
 paint:['ローラー','ハケ','ローラーの柄','塗料用の容器','皮スキ',['サンドペーパー',1],'かくはん棒',['こし網',1],'色見本','缶開け(マイナスドライバー)','シーリングガン','エアレス・スプレーガン','ケレン棒',['塗料(中塗り・上塗り)',1],['下塗り材',1],['シンナー',1]],
 proof:['ローラー','ゴムベラ','かくはん機','はかり','シーリングガン','カッター','脱泡ローラー','含水率計','掃除機・ブロワー','金ゴテ','トーチバーナー',['防水材',1],['プライマー',1],['トップコート',1],['硬化剤',1],['補強の布',1],['シーリング材',1],['バックアップ材・ボンドブレーカー',1]],
 course:['受講票','運転免許証','筆記用具','テキスト','証明写真','印鑑','資格証・修了証','電卓','会場の地図','カギ(車・現場)','受講料'],
 other:['インパクトドライバー','丸ノコ','ハンマー','バール','ペンチ・ニッパー','ドライバーセット','水平器','スコップ','一輪車',['ビス・釘',1],['結束バンド',1],['ガムテープ',1]]};
/* v1のときの基本リストの数。これより後ろが、増えた物 */
var V1N={common:9,plaster:10,paint:10,proof:12};
/* v2のあとに増えた物 */
var V3={common:['カギ(車・現場)']};
/* 仕事に関係ないので、v4でやめた物。自分で足した分は消さない */
var DROP={common:['塩あめ・経口補水液','飲み物','弁当','財布'],course:['塩あめ・経口補水液','飲み物','弁当','財布','スマホの充電器']};
/* いつも自分が身につけている物。v5でやめた */
var WEAR={common:['ヘルメット','安全靴','手袋','保護メガネ','マスク','フルハーネス(安全帯)'],paint:['有機溶剤用の防毒マスク','耐溶剤手袋'],proof:['有機溶剤用の防毒マスク','耐溶剤手袋']};
function drop(s,D){function dropped(k,x){return !!D[k]&&D[k].some(function(n){return same(n,x.name)})}
 Object.keys(D).forEach(function(k){s.base[k]=s.base[k].filter(function(x){return !dropped(k,x)})});s.sites.forEach(function(x){x.items=x.items.filter(function(i){return !dropped(i.src,i)||x.trades.some(function(k){return has(s.base[k],i.name)})})});s.missed=s.missed.filter(function(m){return !KEYS.some(function(k){return dropped(k,m)})||KEYS.some(function(k){return has(s.base[k],m.name)})})}
var seq=0;
function id(){return Date.now().toString(36)+(seq++).toString(36)+Math.random().toString(36).slice(2,8)}
function str(v,n){return typeof v==='string'?Array.from(v.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g,' ').trim()).slice(0,n).join(''):''}
function norm(s){return s.normalize('NFKC').replace(/\s+/g,'').toLowerCase()}
/* 「脚立 2本」は、脚立と同じ物。数は名前の後ろに残す */
var UNIT='本|個|枚|台|丁|缶|袋|つ|箱|巻き|巻|束|組|ケース|ロール|セット|メートル|リットル|キロ|kg|m',QTY=new RegExp('\\s+[0-9]{1,4}('+UNIT+')$','i');
function bare(n){return n.replace(QTY,'')}
function same(a,b){return norm(bare(a))===norm(bare(b))}
function date(v){if(typeof v!=='string'||!/^\d{4}-\d\d-\d\d$/.test(v))return'';var d=new Date(v+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===v?v:''}
function shift(v,n){var d=new Date(v+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function geo(v){return v&&typeof v.la==='number'&&typeof v.lo==='number'&&Math.abs(v.la)<=90&&Math.abs(v.lo)<=180?{la:v.la,lo:v.lo}:null}
/* 場所は1つだけ。GPSがあれば町の名前は持たない */
function spot(x){if(x.geo)x.place='';return x}
function kind(v){return v==='material'?'material':'tool'}
function fresh(){var b={};KEYS.forEach(function(k){b[k]=DEF[k].map(function(x){return{name:x[0],kind:x[1]?'material':'tool'}})});return{app:'atsushi-no-nou',v:6,sites:[],base:b,missed:[],stays:[],park:true}}
function trades(a){return Array.isArray(a)?Object.keys(TR).filter(function(k){return a.indexOf(k)>=0}):[]}
function arr(v,n){return Array.isArray(v)?v.slice(0,n).filter(function(x){return x&&typeof x==='object'}):[]}
function clean(v){
 var s=fresh();if(!v||typeof v!=='object')return s;var ids={};
 function uid(x){var r=typeof x==='string'&&/^[\w-]{1,40}$/.test(x)&&!ids['_'+x]?x:id();ids['_'+r]=1;return r}
 KEYS.forEach(function(k){if(v.base&&Array.isArray(v.base[k]))s.base[k]=arr(v.base[k],500).map(function(x){return{name:str(x.name,60),kind:kind(x.kind)}}).filter(function(x){return x.name})});
 /* 最初の公開版(v1)の記録には、あとで増えた道具を足す。自分で消した物は戻さない */
 if(!(v.v>=2))Object.keys(V1N).forEach(function(k){DEF[k].slice(V1N[k]).forEach(function(d){if(s.base[k].length<500&&!has(s.base[k],d[0]))s.base[k].push({name:d[0],kind:d[1]?'material':'tool'})})});
 if(v.v===2)Object.keys(V3).forEach(function(k){DEF[k].forEach(function(d){if(V3[k].indexOf(d[0])>=0&&s.base[k].length<500&&!has(s.base[k],d[0]))s.base[k].push({name:d[0],kind:d[1]?'material':'tool'})})});
 function away(n){return TRIP.some(function(t){return same(t,n)})}
 s.sites=arr(v.sites,1e5).map(function(x){var tr=trades(x.trades),far=Array.isArray(x.trades)&&x.trades.indexOf('trip')>=0;return spot({id:uid(x.id),name:str(x.name,60)||'名前なしの現場',date:date(x.date),place:str(x.place,80),geo:geo(x.geo),trades:tr,ask:x.ask===true,checkedOn:date(x.checkedOn),
  items:arr(x.items,500).filter(function(i){return i.src!=='trip'&&!(far&&tr.indexOf('course')<0&&away(str(i.name,60)))}).map(function(i){var o=i.out===true;return{id:uid(i.id),name:str(i.name,60),kind:kind(i.kind),src:KEYS.indexOf(i.src)>=0?i.src:'',out:o,back:o&&i.back===true,missed:i.missed===true}}).filter(function(i){return i.name})})});
 s.missed=arr(v.missed,1e5).map(function(m){return{name:str(m.name,60),kind:kind(m.kind),n:Math.max(1,Math.min(9999,Math.floor(+m.n)||1))}}).filter(function(m){return m.name&&(v.v>=6||!away(m.name)||KEYS.some(function(k){return has(s.base[k],m.name)}))});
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
function bases(t){return(t.length&&t.every(function(k){return k==='course'})?[]:['common']).concat(t)}
/* ask=社長に言われた物だけを入れる現場。講習の物だけ、先に入れておく */
function pre(x,ks){return x.ask?ks.filter(function(k){return k==='course'}):ks}
function addSite(s,d,ask){
 var x={id:id(),name:str(d.name,60)||'名前なしの現場',date:date(d.date),place:str(d.place,80),geo:geo(d.geo),trades:trades(d.trades),ask:ask===true,checkedOn:'',items:[]};
 spot(x);fill(s,x,pre(x,bases(x.trades)));
 if(!x.ask)s.missed.forEach(function(m){if(!has(x.items,m.name)&&!KEYS.some(function(k){return has(s.base[k],m.name)}))x.items.push({id:id(),name:m.name,kind:kind(m.kind),src:'',out:false,back:false,missed:false})});
 x.items=x.items.filter(function(i){return has(s.missed,i.name)}).concat(x.items.filter(function(i){return !has(s.missed,i.name)})).slice(0,500);
 s.sites.push(x);return x}
/* 前の現場と同じ中身で、新しい現場を作る。忘れた物は一番上 */
function copySite(s,a,d){var o=site(s,a);if(!o)return;var x={id:id(),name:o.name,date:date(d),place:o.place,geo:geo(o.geo),trades:o.trades.slice(),ask:o.ask===true,checkedOn:'',items:o.items.map(function(i){return{id:id(),name:i.name,kind:i.kind,src:i.src,out:false,back:false,missed:false}})};redo(s,x);
 x.items=x.items.filter(function(i){return has(s.missed,i.name)}).concat(x.items.filter(function(i){return !has(s.missed,i.name)}));s.sites.push(x);return x}
/* 名前がちがう現場を、新しい順に */
function recent(s,n){var l=[];s.sites.map(function(x,i){return[x,i]}).sort(function(p,q){return p[0].date<q[0].date?1:p[0].date>q[0].date?-1:q[1]-p[1]}).forEach(function(p){if(l.length<n&&!has(l,p[0].name))l.push(p[0])});return l}
/* 名前を打たなくてもよいように、工事と場所から付ける */
/* 同じ日に同じ名前があれば、見分けられるように番号を付ける */
function newName(s,d,i){var n=autoName(d),k=1,m=n;function hit(){return s.sites.some(function(x){return x.id!==i&&x.date===d.date&&x.name===m})}while(d.date&&hit())m=n+' '+(++k)+'か所目';return m}
function redo(s,x){if(isAuto(x))x.name=newName(s,x,x.id)}
function isAuto(x){return x.name.replace(/ \d+か所目$/,'')===autoName(x)}
function autoName(d){var t=trades(d.trades),c=t.join()==='course',n=t.map(function(k){return TR[k]}),w=(n.length>3?n.slice(0,2).join('・')+'など':n.join('・')),p=str(d.place,30);return(p?p+' ':'')+(c?'講習':w?w+'の現場':'現場')}
/* 帰りの確認がまだの、7日以内の現場 */
function unback(s,t){var l=s.sites.filter(function(x){var p=progress(x,'back');return x.date&&x.date<t&&x.date>=shift(t,-7)&&p.total&&p.left});return l.sort(function(a,b){return a.date<b.date?1:-1})[0]}
function allBack(s,a){var x=site(s,a);if(x)x.items.forEach(function(i){if(i.out)i.back=true})}
/* 自分で足した物。もう一度打たなくて済むように */
function own(s,n){var l=[],p=KEYS.reduce(function(a,k){return a.concat(PICK[k].map(function(q){return{name:Array.isArray(q)?q[0]:q}}),DEF[k].map(function(q){return{name:q[0]}}))},[]);function add(i){if(l.length<n&&!has(l,i.name)&&!has(p,i.name))l.push({name:bare(i.name),kind:i.kind})}s.missed.forEach(add);s.sites.slice(-60).reverse().forEach(function(x){x.items.forEach(add)});return l}
/* ここから、声と字で言った物の聞き分け。書き方のちがい(はけ・刷毛・ハケ)と、よくある呼び名をそろえる */
function hkey(t){return norm(t).replace(/刷毛/g,'ハケ').replace(/鏝/g,'コテ').replace(/[ぁ-ゖ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)+96)}).replace(/[・ト]/g,'')}
var CALL={'かくはん機':'撹拌機 攪拌機 かくはんき ハンドミキサー','金ゴテ':'かなごて','インパクトドライバー':'インパクト インパクトドライバ','ETCカード':'ETC','ガソリンカード':'ガソカード 給油カード','養生テープ':'養生 ようじょうテープ','スケール(巻尺)':'巻き尺 まきじゃく メジャー','材料(モルタル・しっくいなど)':'漆喰 しっくい','脚立':'きゃたつ','台車':'だいしゃ','発電機':'はつでんき','投光器':'とうこうき 投光機','図面':'ずめん','延長コード':'延長 えんちょうコード','高圧洗浄機':'高圧洗浄 こうあつせんじょうき','ほうき・ちりとり':'箒 塵取り','墨つぼ・チョーク':'墨壺 すみつぼ','ブルーシート':'ブルシート','マスカー':'マスカ','ウエス':'ウェス 雑巾 ぞうきん','霧吹き':'霧ふき きりふき','丸ノコ':'丸鋸 丸のこ','ハンマー':'金槌 かなづち トンカチ','一輪車':'ネコ 猫車 いちりんしゃ','シーリングガン':'コーキングガン','シーリング材':'コーキング コーキング材','ケレン棒':'ケレン','サンドペーパー':'紙やすり ペーパー','カギ(車・現場)':'鍵 車の鍵','ジェットヒーター':'ヒーター','雨具':'カッパ 合羽','コテ各種':'コテ','フネ':'トロ舟 舟','水平器':'すいへいき 水平機','はかり':'秤','掃除機・ブロワー':'ブロアー ブロワ','結束バンド':'インシュロック','トーチバーナー':'バーナー','含水率計':'含水計'};
function names(s,my){var l=[];KEYS.forEach(function(k){PICK[k].forEach(function(p){l.push(Array.isArray(p)?{name:p[0],kind:'material'}:{name:p,kind:'tool'})});s.base[k].forEach(function(b){l.push(b)})});if(my!==false)own(s,200).forEach(function(b){l.push(b)});return l}
/* 呼び名 → 物 */
function dict(l){var d={};function put(w,b){var h=hkey(w);if(h.length>1&&!/^(現場|車)$/.test(h)&&!d['_'+h])d['_'+h]=b}
 l.forEach(function(b){put(b.name,b)});l.forEach(function(b){if(CALL[b.name])CALL[b.name].split(' ').forEach(function(w){put(w,b)});b.name.split(/[(・)]/).forEach(function(w){put(w.replace(/など$/,''),b)})});return d}
var KAN={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9},HITO={ヒツ:1,フタツ:2,ミッツ:3,ヨッツ:4,イツツ:5},UNI={ツ:'つ',巻キ:'巻き',セッ:'セット',メール:'メートル',リッル:'リットル',コ:'個'};
function num(t){if(/^\d+$/.test(t))return +t;if(!/^[一二三四五六七八九十百千]+$/.test(t)||/[一二三四五六七八九]{2}/.test(t))return 0;var r=0,k=0;t.split('').forEach(function(c){var u={'十':10,'百':100,'千':1000}[c];if(u){r+=(k||1)*u;k=0}else k=KAN[c]});return r+k}
/* 知っている物だけでできた言葉なら、1つずつに分ける。間に「と・に・や・あと」が入ってもよい */
function cut(d,t){var h=hkey(t),n=h.length,no={},q=/^ヲ?(ヒツ|フタツ|ミッツ|ヨッツ|イツツ|(\d{1,4}|[一二三四五六七八九十百千]{1,5})(本|個|枚|台|丁|缶|袋|ツ|箱|巻キ|巻|セッ|メール|リッル|キロ|kg|m|コ))/,j=/^(ソレカラ|ソレ|アア|ア|ヤ|ニ|モ|ヲ|ハ|ネ|ヨ|デス|デ|、|。)/;
 function go(i,has){if(i>=n)return[];if(no[i])return null;var k,r,m,e,b;for(k=Math.min(n,i+30);k>i+1;k--)if(b=own2(d,'_'+h.slice(i,k))){m=q.exec(h.slice(k));if(m&&(r=go(k+m[0].length,true))){e=HITO[m[1]]?HITO[m[1]]+'つ':num(m[2])?num(m[2])+(UNI[m[3]]||m[3]):'';if(e)return[{name:bare(b.name)+' '+e,kind:b.kind}].concat(r)}if(r=go(k,true))return[{name:b.name,kind:b.kind}].concat(r)}
  if(has&&(m=j.exec(h.slice(i)))&&(r=go(i+m[0].length,true)))return r;no[i]=1;return null}
 var r=go(0,false);return r&&r.length?r:null}
function own2(d,k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null}
/* 書き方や呼び名だけがちがう、同じ物 */
function known(s,t){t=str(t,60);var l=t&&cut(dict(names(s)),t);return l&&l.length===1?l[0]:null}
/* 話し言葉のうち、物ではない所。HEAD=前、TAIL=後ろ、CHAT=返事やひとり言 */
var HEAD=/^((今日|明日|あした)?は?(いらない|要らない|使わない)けど|(雨|雪|晴れ|くもり)(が?(降っ|ふっ)たら|だったら|なら)|(寒|暑|風が強)(かったら|いなら|ければ|いから)|(車|軽?トラ(ック)?)に(?=.)|[^、]{0,8}現場にあるから(?=.{2})|(朝|昼|午後|夕方)から(?=.{2})|ああ|いや(?=.{2})|一応|もっと|朝イチで?|朝一で?|[^、]{2,10}(だ|いい|する)から(?=.{2})|(要る|いる|必要な|持って(く|いく|行く))(物|もの)は|[^、]{2,10}(無い|ない)から(?=.{2})|[^、]{1,6}に?寄って|えーと|えっと|ええと|あのー?|うーん|んー|まあ|まず|次に|最後に?|じゃあ|それと|それから|あと(?!かた|片)は?|やっぱり?)、?/,DAY=/^(今日|明日|あした|あさって|明後日|来週|次|昨日)/,DAY2=/^(は|も|の|に|から)/,DAY3=/^(左官|塗装|防水|講習|出張|現場|仕事|分)(だから|なんで|なので|で|は|の|に)?/,
TAIL=/(を|も|は|が)?((車|トラック)に)?((持って|積んで|入れて|載せて|用意して|頼んで)?(持って)?(行って|いって|行け|いけ|きて|来て|こい|おいて|って)(ください|くれ)?|持ってけ?|持ってく|積んで(くれ)?|入れて(くれ)?|載せて(くれ)?|(積ん|運ん|入れ|載せ|用意し|用意|出し|し)((と|ど)いて(くれ|ください)?|とけ|どけ)|用意(して(くれ|ください)?)?|(忘|わす)れ(ないで(くれ)?|るな|んな|んで|ちゃだめだ?|ずに)|お願い(します)?|足り(ない|ん)(から)?|(借りて|買って|取って)|(積む|持ってく|持っていく|入れる)の(を|も)?|多めに?|(ちゃんと)?(積め|持て)|(ちゃんと)?(積|持)(んだ|った)か?|ちゃんと|に(して(くれ|ください)?|しといて|しよう|する)|よろしく|頼(むわ?|んだ|みます)|ください|(いる|要る|使う)(から|んで|んだ|わ|よ|ね|な)*|いります|必要(です|だ)?(から|し)?|あ(る|ったか|るか)|です(か|ね)?|だ[ねよな]|(で|は)?いい(です)?か?|以上(です)?|だけ|(も)?足して(くれ|おいて)?|どっちも|両方|全部|ぜんぶ|追加(で)?|くらい|ぐらい|かな)[ねよなぞや]?[?？]?$/,
CHAT=/^(ああ|あ(?=$)|あれだ(よ|な)?|えっと?|いやいや|いや|これ|それ|あれ|社長|うん|はい|ええ|おう|うーん|んー|えー+と?|あー+|あの|で|あと|と|じゃあ|やっぱり?|了解|りょうかい|分かった|分かりました|わかった|わかりました|もしもし|ありがとう(ございます)?|すみません|お疲れ(さま|様)?(でした|です)?|オッケー|ok|それだけ|以上|もう|いつもの?|(あと)?は?大丈夫|(さっき|今|いま)の|(明日|今日|明後日|あさって|昨日)|(左官|塗装|防水)(だ|です)?|全部|ぜんぶ|みんな|取り消し|キャンセル|です|ね)+$/i;
/* 物の名前が入っていない、ひとこと */
var TALK=/(.は現場(にある)?(から)?|以外|(集合|出発|解散|開始)(で|だ)?[ねよな]?|だから|なので|するな|なよ|っけ|をつけて|ました|ます|でしょう?|だろう?|(と|の)同じ(やつ|もの|物|の)?(で|を)?|んだ|してね?|(来|こ)いよ?|現地で|待って)$/;
function plain(w,is){var b,d;is=is||function(){};w=w.trim();
 do{b=w;if(CHAT.test(w))return'';if(is(w))return w;w=w.replace(TAIL,'').replace(/(.[^び])と$/,'$1').trim()}while(w!==b);
 do{b=w;if(CHAT.test(w))return'';if(is(w))return w;w=w.replace(HEAD,'').trim();if(w===b){d=w.replace(DAY,'');if(d!==w){w=d;if(!is(w))w=w.replace(DAY2,'');if(!is(w))w=w.replace(DAY3,'')}}}while(w!==b);return w}
var OFF=/(は|を|も|が)?(もう|やっぱり?)?(持って(い|行)?[かこ]なくて(も)?|積まなくて(も)?|いらない|要らない|いりません|要りません|いらん|いらなくなった|いらなくて|使わない|使いません|なし|無し|やめて|やめる|やめた|やめ|外して|はずして|取り消し|取り消して|抜いて|キャンセル)(です|ね|よ|わ|な|で|いい|ぞ|から|って)*$/,NQ='([0-9]{1,4}|[一二三四五六七八九十百千]{1,5})('+UNIT+')';
/* 「脚立じゃなくてハシゴ」は、すぐ前の1つだけを外す */
var NOT='\u0001',MORE='\u0002',LESS='\u0003';
/* 話の前おき、わけ、「増やして・減らして」を、先に片づける */
/* ひらがなの道具どうしの「と」を分ける */
var KANA='のこぎり|やすり|はさみ|ひも|ねじ|くぎ|いた|てみ|じょれん|かんな|ちょうな|みずいと|おもり|さしがね|はしご|ほうき|へら|はけ|こて|たわし|おけ|なわ|くさび|すみつぼ|ばけつ|きゃたつ|かなづち|とんかち|ばーる|ぞうきん|ちりとり|すこっぷ';
function tidy(t){return t.normalize('NFKC').replace(new RegExp('(^|、)('+KANA+')も(?=$|、)','g'),'$1$2').replace(new RegExp('([^、と]+)と([^、と]+)、?(?:それぞれ|各)('+NQ+')(?:ずつ)?(?=$|、)','g'),'$1$3、$2$3').replace(/(^|、)(社長|俺|おれ|向こう|あいつ|こっち)が[^、]{1,12}(持ってく|買ってく|持っていく|用意す|買っと|持って行く)(る|く)?から、?(?=[^、]{2})/g,'$1').replace(/だけ(替え|変え|換え)(て|と)(おいて|いて|いといて|け|くれ|ね|な|よ)*(?=$|、)/g,'').replace(/、(どこに|どこ|いつ)[^、]*(あった|ある|置いた|しまった)[^、]*(?=$|、)/g,'').replace(/(^|、)(誰|だれ|社長|俺|おれ|向こう|あいつ)が([^、]{2,12})(持って(い|行)?く(の|か)|持ってくる(の|か)?|買ってくる)(から|んだ|かな|な)*[?？]?(?=$|、)/g,'$1').replace(/(^|、)([^、は]{2,10})は(長い|短い|細い|太い|大きい|小さい|軽い|重い)(ほう|方)(で|ね|な|がいい)*(?=$|、)/g,'$1$3$2').replace(/(^|、)([^、は]{1,10})は([0-9一二三四五六七八九十]+(?:寸|尺|番|ミリ|センチ|インチ))のを/g,'$1$3の$2を').replace(/だけ(替え|変え|換え)て(おいて|といて|くれ|ね|な|よ)*(?=$|、)/g,'').replace(new RegExp('([一-龠ァ-ヶー])と('+KANA+')(?=$|、)','g'),'$1、$2').replace(new RegExp('(^|[、と])('+KANA+')と、?(?=[^、])','g'),'$1$2、').replace(new RegExp('(^|[、と])('+KANA+')と、?(?=[^、])','g'),'$1$2、').replace(/(^|、)(もちろん|だけど|でも|当然)、?(?=[^、]{2})/g,'$1').replace(/(^|、)([^、]*(何時|いつ|どこ|誰|だれ)[^、]{0,8}[?？])/g,'$1').replace(/(^|、)[^、]{0,6}使うのは(?=[^、]{2})/g,'$1').replace(/^(左官|塗装|防水)と(左官|塗装|防水)の(道具|材料)(一式)?/,'$1の$3$4、$2の$3$4').replace(/、(全部|ぜんぶ|それぞれ)(?=(各)?[0-9一二三四五六七八九十ひふみよ])/g,'').replace(/(^|、)([^、は]{2,10})は(大きい|小さい|長い|短い|細い|太い|広い|狭い)(ほう|方)(を|で)?(?=[^、])/g,'$1$3$2').replace(/([^、])、([0-9一二三四五六七八九十]+(尺|寸|インチ|ミリ|センチ|番)の)(やつ|もの|方|ほう)(を|で|ね|な)*(?=$|、)/g,'$1').replace(/(^|、)[^、]{1,14}は(そのまま|そのまんま)(で|にして|に)?(いい|おいて|といて|しといて|置いといて)?(よ|ね|な)*(?=$|、)/g,'$1').replace(/の[^、の]{1,4}種類(?=$|、)/g,'').replace(/(^|、)[^、は]{1,8}は(俺|おれ|私|こっち|社長)が(持って|買って|用意)[^、]*から、?(?=[^、]{2})/g,'$1').replace(/(^|、)それに、?(?=[^、]{2})/g,'$1').replace(new RegExp('^((?:[^、]{2,14}、)+)([^、と]+?)を?('+NQ+')ずつ[^、]*$'),function(x,a,b,q){return new RegExp(NQ).test(a)?x:a.replace(/、/g,q+'、')+b+q}).replace(new RegExp('('+NQ+')と(?=[^、と]*'+NQ+'(減らし|増やし|追加))([^、]*(減らし|増やし|追加)[^、]*)','g'),function(x,a){var k=/減らし/.test(x)?'減らして':'増やして';return a+k+'、'+x.slice(a.length+1)}).replace(new RegExp('(もう'+NQ+')と(?=[^、])','g'),'$1増やして、').replace(new RegExp('(?:'+NQ+'(?:を|から))?('+NQ+')に(?=$|、)','g'),'$3').replace(/は(もう)?やめて(?=[^、])/g,'をやめて').replace(/と(もうちょっと|もう少し)(?=[^、])/g,'と').replace(new RegExp('([^、も]{2,})も([^、も]{2,})も('+NQ+')(ずつ)?(?=$|、)','g'),'$1$3、$2$3').replace(/([一-龠ァ-ヶー])で(?=$|、)/g,function(x,a,i,z){return z.slice(i-2,i+1)==='セット'?x:a}).replace(/は(いらない|要らない)から、?(?=[^、]{2})/g,'はいらない、').replace(/([一-龠ァ-ヶー]{2})か(?=[一-龠ァ-ヶー])(?!何|所|月)/g,'$1、').replace(/(^|、)([^、も]+)も([^、も]+)も(いらない|要らない)(から|よ|ぞ|ね|な)*(?=$|、)/g,'$1$2はいらない、$3はいらない').replace(/と(もう|あと)(一つ|ひとつ|1つ)、/g,'、').replace(new RegExp(NQ+'(を|じゃなくて|から)、?(?='+NQ+'に(変|増|減|し|直|$|、))','g'),'').replace(/([一-龠ァ-ヶー])も[なねよ](?=$|、)/g,'$1も').replace(/、[^、]{1,8}て(い)?たら[^、]*(替えて|直して|買って|見て)[^、]*(?=$|、)/g,'').replace(/のうち(?!に)[^、]*/g,'').replace(new RegExp('('+NQ+')、'+NQ+'の(方|やつ|もの)(で|な|ね|を)*(?=$|、)','g'),'$1').replace(/を[^、を]{1,6}の(に|と)(替|変|換|取り替)え[^、]*/g,'').replace(/(^|、)(もうちょっと|もう少し)(?=[^、]{2})/g,'$1').replace(/(^|、)(さっき|昨日|この前|前に?)(頼んだ|話した|言ってた)(?=[^、]{2})/g,'$1').replace(/(^|、)[^、]{1,6}のやつに、/g,'$1').replace(/([^、])、[^、]{2,14}用に(ね|な|使う)?$/,'$1').replace(new RegExp('(^|、)([^、はと]{2,10})は([^、とは]{1,5})と([^、とは]{1,5})、?(?:を)?('+NQ+')ずつ(?=$|、)','g'),'$1$3の$2$5、$4の$2$5').replace(/は(現場|向こう|あっち)にあるから(いい|大丈夫|平気)(や|よ|わ|です|ぞ|な)*(?=$|、)/g,'はいらない').replace(new RegExp('([^、と]+)と([^、と]+)、(?:どっちも|両方(?:とも)?|どちらも)('+NQ+')(?:ずつ)?(?=$|、)','g'),'$1$3、$2$3').replace(new RegExp('は([^、は]{1,3})を('+NQ+')(?=$|、)','g'),function(x,a,b){return/^(白|黒|赤|青|黄|緑|茶|灰|グレー|クリーム)色?$/.test(a)?b:x}).replace(/が(切れそう|なくなりそう|少なそう|切れた|なくなった)(だ)?(から|ので|し)?、?(買い?足して|補充して|買って|持ってきて)?(おいて|きて|くれ|ね|な|よ)*(?=$|、)/g,'').replace(new RegExp('('+NQ+')が?(ほしい|欲しい)(です|から|な|ね|よ|んだ|けど)*(?=$|、)','g'),'$1').replace(/は(俺|おれ|こっち)の(車|トラック|軽トラ)に[^、]*/g,'').replace(/は[^、は]{1,12}[てで]ある(やつ|の)(で(いい)?)?(よ|から|ぞ)*(?=$|、)/g,'').replace(/([^、ばはたかがきなゃ])ね(?=、)/g,'$1').replace(/([^、])、(?![^、]*(いら|要ら|ない|大丈夫|いる|要る|使う|[0-9]))[^、]{2,8}[いただ]から(ね|な|さ)?$/,'$1').replace(/、?(借りられ|買え|見つかっ|手に入っ)たら(頼む|お願い|持ってきて)?(ね|な|よ)*(?=$|、)/g,'').replace(/(だけ)?別(々)?に?し(て|といて|とけ)(ね|な|よ|くれ)*(?=$|、)/g,'').replace(/にフタを?し(て|といて|とけ)(ね|な|よ|くれ)*(?=$|、)/g,'').replace(/それを[^、]{1,3}[るう](?=.)/g,'').replace(/(^|、)[^、]{2,10}を(塗る|拭く|洗う)(?=刷毛|ハケ|ローラー|布|スポンジ|ブラシ)/g,'$1').replace(/を?(持ってきた|持ってった|持っていった|積んだ|入れた|あった)っけ(な|か)?(?=$|[、?？])/g,'').replace(/を?貸して(くれ|ください|もらえるか|ね|な|よ)*(?=$|、)/g,'').replace(/(^|、)([^、は]{2,10})は([^、は]{1,4}い)の(がいい|でいい|を|で)?(な|ね|よ)*(?=$|、)/g,'$1$3$2').replace(/(^|、)[^、は]{1,10}[にで]ある(?!から|ので|けど|の|よ|か|な)(?=[^、]{2})/g,'$1').replace(/、[^、]{2,12}てから(?=積|持|$|、)/g,'').replace(new RegExp('('+NQ+')ばかり','g'),'$1').replace(/を?セットで(?=$|、)/g,'').replace(/がいるから、?(?=.{2})/g,'、').replace(/持ってる(やつ|人|奴|ひと)(が|は)?(いない|いねえ)から、?/g,'').replace(/(^|、)[^、は]+は(昨日|前|残り|この前)の(やつ)?でいい(から|よ|ぞ)*(?=$|、)/g,'$1').replace(/[をは]?新しいの(に|と)(替|変|換|取り替)え[^、]*/g,'').replace(/[をはも]?充電し(といて|とけ|て|ておいて)(よ|ね|な|くれ)*(?=$|、)/g,'').replace(/(くらい|ぐらい)?(あった|ある)(ほう|方)がいい(な|ね|よ|から)*(?=$|、)/g,'').replace(new RegExp('('+NQ+')[一-龠]{1,2}[ぁ-ん]{0,2}[とど](いて|け)(よ|ね|な|くれ|ください)*(?=$|、)','g'),'$1').replace(new RegExp('('+NQ+')の(方|やつ|もの)(で|な|ね|を|だ|が|いい)*(?=$|、)','g'),'$1').replace(/(^|、)((今日|明日|あした|明後日|あさって|次|今度|来週)の)?(現場|仕事)(は|で|に|だから|なんだけど|だけど)?、/g,'$1').replace(/の(二つ|三つ|四つ|五つ|[2-5]つ|[2-5三四五二]点)(とも)?(?=$|、)/g,'').replace(new RegExp('は?(?:'+NQ+'も)+(いらない|要らない)(から|よ)?、?(?='+NQ+')','g'),'').replace(new RegExp('[がは](もう|あと)?[^、]{0,6}しか(ない|無い|残ってない)(から|ので)?、?(?='+NQ+')','g'),'を').replace(/は?[^、は]{0,4}のと一緒に(?=積|持|入|載|$|、)/g,'').replace(/(^|、)(いや|あ)?(待て|待って|ちょっと待って)(よ|ね)?(?=$|、)/g,'$1').replace(/を?(畳んで|たたんで|巻いて|洗って|拭いて|研いで|まとめて|束ねて)(から)?(?=持|積|入|載|$|、)/g,'').replace(/^(何|なに|なん)に?も(いらない|要らない|なし|ない)(よ|から|です)*$/,'').replace(/ひと(?=束|箱|袋|巻|組|缶)/g,'1').replace(/ふた(?=束|箱|袋|巻|組|缶)/g,'2').replace(/(^|、)(どっちも|両方(とも)?)、?/g,'$1').replace(new RegExp('、[^、0-9]{2,10}から(?='+NQ+')','g'),'、').replace(new RegExp('は[^、は]{2,12}(使う|ある)から(?='+NQ+')','g'),'').replace(/(^|、)[^、は]{1,8}は[^、は]{1,8}[てで]あるから、?(?=[^、]+は?(いらない|要らない))/g,'$1').replace(/(^|、)[^、]*(早めに|遅れ|遅刻)[^、]*(ろ|来い|こい|な|よ|から)(?=$|、)/g,'$1').replace(/を?(全部)?(きれい|新しく|ピカピカ)にし(て|といて)(から)?/g,'を').replace(/を?(積んだ|載せた|乗せた|入れた)まま(に(して|しといて|しとけ))?(で(いい)?)?(ね|な|よ)*(?=$|、)/g,'').replace(/[はを]?(少し|ちょっと)(だけ)?(で(いい)?)?(よ|わ|から)*(?=$|、)/g,'').replace(/(^|、)あれば、?/g,'$1').replace(new RegExp('('+NQ+')に(増や|減ら)(して|しといて|しとけ|せ)(くれ|ください|おいて|ね|な|よ)*(?=$|、)','g'),'$1').replace(new RegExp('[がは](足りない|足りん|少ない)から、?(?='+NQ+')','g'),'を').replace(/は[^、は]{0,8}(置いて(きた|ある)|残ってる|残してきた)から、?(いらない|要らない|大丈夫|いい)?(よ|ぞ|わ|な|です|だ)*(?=$|、)/g,'はいらない').replace(/(^|、)([^、]*から)?同じ(道具|物|もの|やつ)(な|で|だ|ね|よ|いい)*(?=$|、)/g,'$1').replace(/(^|、)[^、]{2,12}より(も)?(?=[^、]{2,12}がいい)/g,'$1').replace(/は自分の(やつ|もの)?を?(?=持|使)/g,'を').replace(/で[^、でと]{1,6}(する|拭く|塗る|洗う|練る|切る|押さえる|止める|留める|隠す|縛る)から(?=$|、)/g,'').replace(/[はを](濡らす|倒す|こぼす|なくす|落とす|ぶつける)な(よ|ね)?(?=$|、)/g,'').replace(/、空(で|の)(いい|まま)(よ|から)*(?=$|、)/g,'').replace(/(^|、)(それでな?|でな|悪い(んだ|ん)?けど|すまんけど|すまん|申し訳ないけど|できれば|できたら|なるべく|ついでに|なあ|ほら|頼むから|悪い(ね|な)?|それとな|それからな|あとな|あとね|んで|ちょっと|とにかく|絶対|(今夜|今日|今)のうちに)、?(?=.{2})/g,'$1').replace(/は(現場|向こう|あっち)の(やつ|もの|物)?を?(使う|借りる)から(いい|大丈夫)(よ|ぞ|わ|な|です)*(?=$|、)/g,'はいらない').replace(/は(そっちで|自分で|好きに)?(選んで|任せる|見繕って)[^、]*/g,'').replace(/(^|、)[^、]{0,8}早く(出|行|来|着)[^、]{0,3}(から|ので)、/g,'$1').replace(new RegExp('、'+NQ+'[はも]?(いらない|要らない)(から|よ|ぞ|ね|な)*(?=$|、)','g'),'').replace(/([一-龠ァ-ヶー])だ(?=$|、)/g,'$1').replace(/は?先に(?=積|持|入)/g,'を').replace(/(^|、)[^、]{2,10}か(見て|確かめて|確認して)(から)?/g,'$1').replace(new RegExp('が?あれば、?(?='+NQ+')','g'),'を').replace(/が?(あれば|あると)(助かる|うれしい|嬉しい|いい)(んだ)?(けど|な|よ|わ|ね)*(?=$|、)/g,'').replace(/[をは]?忘れてない(だろう?|よ|か|な|ね)*(?=$|[、?？])/g,'').replace(/[はが]?何(個|本|枚|台|缶|袋|つ|箱)(ある|いる|要る|積んだ)?(んだ)?(か|っけ|かな)?(?=$|[、?？])/g,'').replace(/は?もういい(や|よ|わ|から|です)*(?=$|、)/g,'はいらない').replace(/[をはも]?満タン(で|に)?(し(て|といて|とけ))?(くれ|ください|ね|な|よ)*(?=$|、)/g,'').replace(new RegExp('[はの]?(?:[0-9]{1,3}|[一二三四五六七八九十]{1,3})(?:キロ|kg|リットル)(?:入り)?[をの]?(?='+NQ+')','g'),'').replace(/(^|、)いつもの(道具|物|もの|やつ)(に|と)、?(?=.{2})/g,'$1').replace(/(^|、)((今日|明日|あした|明後日|あさって)(の(こと|事|仕事|現場|分))?|社長|親方|監督|俺|おれ)(なん)?だけど、?/g,'$1').replace(/(^|、)(今日|昨日|前|この前|いつも)と(同じ|一緒)(で)?(いい)?(んだ)?(けど|が)?、/g,'$1').replace(/は(俺|おれ|こっち|私)(が|で)(買っと|買|用意す|用意し|出し)[^、]{0,4}から、?(?=.{2})/g,'、').replace(/[はを][^、はを]{1,6}(さん|君|くん|ちゃん)(に|から)(もらって|借りて|聞いて|預かって)(きて|こい|おいて|くれ)*(?=$|、)/g,'').replace(/(^|、)[^、]{0,4}時(半)?(まで)?に(着|出|行|来|集|間に合)[^、]{0,8}、/g,'$1').replace(/(^|、)(下ろさ|降ろさ|片付け|触ら)ないで[^、]*/g,'').replace(/(^|、)なければ/g,'$1').replace(new RegExp(NQ+'から(?='+NQ+')','g'),'').replace(new RegExp('('+NQ+')に(変更|変えて|直して)(して)?(くれ|ください|ね|な)*(?=$|、)','g'),'$1').replace(new RegExp('[をはが]?(もう|あと)?('+NQ+')(ほど|だけ|くらい)?(減らして|減らしといて|少なくして)(くれ|ください|おいて|いい|ね|な|よ)*(?=$|、)','g'),'$2'+LESS).replace(new RegExp('[をはが]?(もう|あと)('+NQ+')(ほど|だけ|くらい)?(増やして|追加(して|で|な|ね)?|足して|頼む|お願い|いる|要る|持ってきて)?(くれ|ください|おいて|ね|な|よ)*(?=$|、)|[をはが]?('+NQ+')(ほど|だけ|くらい)?(増やして|追加(して|で|な|ね)?|足して)(くれ|ください|おいて|ね|な|よ)*(?=$|、)','g'),function(x,a,b){return(b||arguments[9])+MORE})}
function heard(s,t){t=tidy(str(t,200).replace(/[。、,\s]+$/,''));if(!t)return[];var pd=dict(names(s,false)),d=dict(names(s)),l=[];
 function some(w){return cut(pd,w)||cut(d,w)||cut(d,w.replace(/^(えーと|えっと|じゃあ|あと|あの|で|やっぱり?)/,''))}
 /* 知っている物を、前と後ろから取り出す。残りは、言ったまま1つ */
 function part(w){w=w.trim();if(!w)return[];var r=some(w),p=plain(w,some),i,a,b,x,m;if(r)return r;if((m=/^(.+?[ぁ-んァ-ヶー一-龠])(\d{1,2})$/.exec(p))&&(x=some(m[1])))return x.map(function(b,n){return n===x.length-1?{name:bare(b.name)+' '+m[2]+'個',kind:b.kind}:b});if(p!==w){if(!p)return[];if(r=some(p))return r}
  if(m=new RegExp('^(.+?)を?'+NQ+'ずつ[なねよ]?$').exec(p))return part(m[1]).map(function(b){return{name:bare(b.name)+' '+num(m[2])+m[3],kind:b.kind}});
  /* 「脚立って言ってた」「脚立も頼んだよ」 */
  for(i=2;i<w.length;i++)if(/^(って|[をはもが])[^のァ-ヴ]{0,12}$/.test(w.slice(i))&&(x=some(w.slice(0,i))||some(plain(w.slice(0,i),some))))return x;
  for(i=1;i<p.length-1;i++)if(/[と\s]/.test(p[i])){a=p.slice(0,i);b=p.slice(i+1);if(x=some(a))return x.concat(part(b));if(x=some(b))return part(a).concat(x)}
  if((m=new RegExp('^(.+?)[をはが]?'+NQ+'(で|だけ|くらい|ぐらい|ほど|は|(ある|いる)(から)?)?[ねなよ]?$').exec(p))&&num(m[2]))p=m[1].trim()+' '+num(m[2])+m[3];
  /* 知っている物の後ろの、ひらがなだけの言葉は聞き流す。「脚立の…」は別の物 */
  for(i=p.length-1;i>1;i--)if(/^[ぁ-んー\s]+$/.test(p.slice(i))){if(p[i]!=='の'&&(x=cut(pd,p.slice(0,i))))return x}else break;
  if(TALK.test(p)||!/(持って|積んで|入れて|載せて|用意|出し|お願い|頼[みんむ]|忘れ|わすれ|に(して|しと))[^、]{0,8}$/.test(w)&&TALK.test(w))return[];
  /* 「トンボとレーキ」のように、知らない物どうしの「と」でも分ける */
  m=/^(.*[ァ-ヶー一-龠々0-9a-z]|(?!.*(ちゃん|もっ|きっ|ずっ|ほん|やっ)と).*.{2}[ぁ-ん])と([ァ-ヶー一-龠a-z0-9].*)$/i.exec(p);if(m&&!/(^|と)[白黒赤青黄緑茶灰]と/.test(p))return part(m[1]).concat(part(m[3]));return[{name:str(p.replace(/([ァ-ヶー一-龠])[なねも]$/,'$1').replace(/^(.{2,}[^ひ])も$/,'$1').replace(/ひ(?=$|\s)/,'ひも'),60),kind:'tool'}]}
 /* 「明日じゃなくて明後日」は日の話。物は外さない */
 if(!some(t))t=t.normalize('NFKC').replace(/(^|[、。])(さっき|今|先|前に?言った)の(?=[^、。]*(いらない|要らない|なし|やめ))/g,'$1').replace(new RegExp('、?'+NQ+'も'+NQ+'も(いらない|要らない)(から|よ)?、?(?='+NQ+')','g'),'、').replace(new RegExp('(^|[、。])(?![^、。]*'+NQ+'[^、。]*から)[^、。]{2,12}(塗る|やる|借りる|っぽい|引く|作る|立てる|組む|敷く|運ぶ|直す|付ける|つける|押さえる|切る|貼る|張る|練る|削る|外す|洗う|拭く|掃く|磨く|壊す|剥がす|はがす|掘る|吊る|干す)から、?(?!いら|要ら|いい|大丈夫)(?=.{2})','g'),'$1').replace(new RegExp('('+NQ+'|を)(使う|積む|いる|要る)(から|ので)、?(?=.{2})','g'),function(x,a){return(a==='を'?'':a)+'、'}).replace(/は[^、。はも]{2,14}(から|ので)、?(?=いらない|要らない)/g,'は').replace(/(^|[、。])(さっき|前に?)言ってた?た?の?(?=.{2})|(^|[、。])(さっき|前に?)言った(?=.{2})/g,'$1$3').replace(/ひとつ|ふたつ(?!き)|みっつ|よっつ|いつつ/g,function(x){return{'ひ':1,'ふ':2,'み':3,'よ':4,'い':5}[x[0]]+'つ'}).replace(/(借り|買っ|取っ)(といて|とけ|てきといて)(?=$|[、。よね])/g,'$1て').replace(/(^|[、。])(充電|点検|掃除|準備|満タンに)(して|しといて|しとけ)(くれ|ください|よ|ね|な)*(?=$|[、。])/g,'').replace(new RegExp(NQ+'(じゃ|では)(足りない|足りん|足らん|少ない)(から|ので|な|ね)?、?(?='+NQ+')','g'),'').replace(new RegExp(NQ+'(で|あれば|も?あれば)(足りる|十分|充分|じゅうぶん)(から|です|だ|わ|よ|な|ね)*','g'),'$1$2').replace(/、?((頼|たの)め|もらえ)(る|ます|ない)(か|かな)?(?=$|[、。?？])/g,'').replace(/くれ(る|ます|ない)(か|かな)?(?=$|[、。?？])/g,'くれ').replace(/は(現場|向こう|あっち)にある(から|ので)、?(?=いら|要ら|持って(い|こ)?か?な)/g,'は').replace(/、?(去年|前|古い|いつも)の?(やつ)?(じゃ|では)なくて、?(新しい|今年)の?(やつ)?/g,'').replace(/[がも]?(あったら|あれば|余ってたら)、?(?=持|積|入|借|頼|お願|$)/g,'を').replace(/を$/,'').replace(/(^|[、。])とりあえず、?/g,'$1').replace(/を?(持ってる|持ってるか|持ってるよな|持ってた|あるか|あるかな|あったか)(?=$|[。?？])/g,'').replace(/[はを](缶|カン|箱|袋|ケース)ごと(?=持|積|運|入|$|[、。])/g,'を').replace(/(^|[^し])ごと(?=持|積|運|入|$|[、。])/g,'$1').replace(new RegExp('を'+NQ+'(?!と(?![いけ]))(?![^、]*(いら|要ら|やめ|なし|無し|じゃ|外|キャンセル|ずつ|くらい|ぐらい))(?:[^、とにもの0-9]|も(?=ら)|と(?=[いけ])){0,10}(?:[てけるくよねなぞいうむすつぶぐれ](?=$|、)|[るくうむすつぶぐ](?:から|ので)、?)','g'),'を$1$2、').replace(new RegExp('、'+NQ+'[一-龠]{1,2}[ぁ-ん]{1,6}(?=$|、)','g'),function(x,a,b){return /いら|要ら|の$/.test(x)?x:'、'+a+b}).replace(/運んで(?=$|[、。])/g,'運んどいて').replace(/は(もう)?(ある|足りてる|間に合ってる)から、?(大丈夫|いい|平気)(だ|です|よ|ぞ|わ|な)*(?=$|[、。])/g,'はいらない').replace(new RegExp('('+NQ+')(積む|持ってく|持っていく|持って行く|入れる|使う)(から|ぞ|よ|な|わ|ね)*(?=$|[、。])','g'),'$1').replace(/は俺の(やつ|の)?を?使っ(て(いい|くれ)?)?(から|よ|ぞ)*/g,'').replace(/([^、。はの]+)は([0-9一二三四五六七八九十]{1,3}[尺寸])と([0-9一二三四五六七八九十]{1,3}[尺寸])/g,'$2の$1、$3の$1').replace(/[はを]?(今日|明日|あした|明後日|あさって)(の?分)?(じゃ|では?)なくて?、?(今日|明日|あした|明後日|あさって)[のはに]?/g,'').replace(new RegExp(NQ+'(じゃなくて|ではなくて|(です|だっけ)?か|、?(いや|やっぱり?|全部で))、?(?='+NQ+')','g'),'').replace(new RegExp('[はが、]*(やっぱり?|全部で|合わせて)(?='+NQ+')','g'),'は').replace(new RegExp('[はが](?='+NQ+')','g'),'').replace(/(^|[、。と])([^、。はの]+)[はの]([0-9一二三四五六七八九十]{1,3}尺)(の(やつ|もの|物))?/g,'$1$3の$2').replace(/[はもが]?(要る|いる|使う|ある)(けど|けれど|が)、?(?=.{2})/g,'、').replace(/(忘|わす)れたら[^、]*/g,'').replace(/(今日|明日|あした|明後日|あさって)は[^、]{1,12}(だから|なので|だし)/g,'、').replace(/(^|[、。])(?:いらない|要らない)(?:の|物|もの)は([^、。]+)/g,'$1$2はいらない').replace(/(じゃ|では)ない(よ|です|ぞ|って)?、|(じゃ|では?)なくて?|をやめて(?=.)|やめて(?=[^、,\s])|の(代|か)わりに/g,NOT+'、').replace(/([^あ])とか(?![くきけご])|(?:アンド|プラス)(?![ァ-ヶー])/g,'$1と').replace(new RegExp(NQ+'の((?:ひも|(?!ひも)[^やも、。\\s])+?)(?=と(?!り)|[やも、。\\s]|$)','g'),'$3$1$2').replace(new RegExp(NQ+'(と|に(?![しすなふ増減変])(?=.))','g'),'$1$2、').replace(/(全部|ぜんぶ)(と|も)/g,'、').replace(/も(?=(?!いるか)[^、も]+も((いる|要る|必要|頼|お願い|持って|積|用意|忘れ|入れ)[^、も]*)?$)/g,'、').replace(new RegExp('([^ひ])も'+NQ,'g'),'$1$2$3');
 t=t.replace(/(いらない|要らない|いりません|なし|無し|やめて|外して)(です|ね|よ|わ|で)?\s+/g,'$1、');
 t.split(/[、,。?？!！]+/).forEach(function(w){w=w.trim();var o,x,i,e=l[l.length-1],dd=w.slice(-1)===MORE?1:w.slice(-1)===LESS?-1:0;if(dd){w=w.slice(0,-1);if(e&&(x=new RegExp('^'+NQ+'$').exec(w))){i=num(x[1]);var c=+(/ (\d+)\D+$/.exec(e.name)||[])[1];if(c&&!e.d)e.name=bare(e.name)+' '+Math.max(1,c+dd*i)+x[2];else{e.name=bare(e.name)+' '+i+x[2];e.d=dd}return}return part(w).forEach(function(b){b.d=dd;add(b)})}
  /* 「脚立、2本」「脚立はいらない、やっぱりいる」は、すぐ前の物のこと */
  if(e&&(x=new RegExp('^(やっぱり?|いや|違う|ちがう|じゃなくて|あ)?'+NQ+'(くらい|ぐらい|ほど|だけ|は)?(で?お願い(します)?|頼む|頼んだ|いる|要る|必要|でいい|で頼む|(積|持|入れ|用意|出し|運|借り|買|ください|下さい|にして|にしと|もらう|つけ|敷|使|要|ほし|欲し)[^、もを0-9]{0,8})?(です|だ|ね|な|よ|ぞ|わ|で|か)*$').exec(w))&&num(x[2])){e.name=bare(e.name)+' '+num(x[2])+x[3];return}if(e&&e.off&&/^(やっぱり?)?(いる|要る)/.test(w)){delete e.off;return}if(w.slice(-1)===NOT){x=part(w.slice(0,-1));return x.forEach(function(b,n){add(b,n===x.length-1)})}
  if(o=OFF.exec(w)){w=w.slice(0,o.index);if(!plain(w)){if(l.length&&!w)l[l.length-1].off=true;return}for(i=w.length-1;i>0;i--)if(/[\s]/.test(w[i])&&(x=some(w.slice(i+1)))){part(w.slice(0,i)).forEach(function(b){add(b)});return x.forEach(function(b){add(b,true)})}x=some(w)||some(plain(w))||/い|要/.test(o[0])&&part(w);if(x)return x.forEach(function(b){add(b,true)});w+=o[0]}part(w).forEach(function(b){add(b)})});
 function add(b,off){var o=l.find(function(q){return same(q.name,b.name)}),n={name:b.name,kind:b.kind};if(b.d)n.d=b.d;if(off)n.off=true;if(o){if(QTY.test(n.name)||off||o.off){l[l.indexOf(o)]=n}}else l.push(n)}
 return l}
/* 聞き分けた物を、リストに入れる・外す。何をしたかを返す */
function put(s,a,l){var r={add:[],num:[],off:[],none:[],dup:[],why:''};l.forEach(function(q){var x=site(s,a),i,z;if(!x){r.why='gone';return}i=x.items.find(function(e){return same(e.name,q.name)});if(q.off){if(i){removeItem(s,a,i.id);r.off.push(i.name)}else r.none.push(q.name);return}
 if(q.d){var g=/ (\d+)(\D+)$/;if(i){var a1=g.exec(i.name),b1=g.exec(q.name),t1=(a1?+a1[1]:1)+q.d*(b1?+b1[1]:1);if(t1<1){removeItem(s,a,i.id);r.off.push(i.name);return}q={name:bare(i.name)+' '+t1+(a1?a1[2]:b1[2]),kind:q.kind}}else if(q.d<0){r.none.push(bare(q.name));return}}
 z=addItem(s,a,q.name,q.kind,false);if(z==='ok')r.add.push(q.name);else if(z==='num')r.num.push(q.name);else if(z==='dup')r.dup.push(q.name);else r.why=z});return r}
/* 同じ仕事で3回以上持って行った物を、多い順に。カード2つは、いつも先頭 */
function often(s,x,n){var c={},l=[];s.sites.filter(function(y){return y.id!==x.id&&y.trades.some(function(k){return x.trades.indexOf(k)>=0})}).slice(-40).forEach(function(y){y.items.forEach(function(i){if(!i.out||i.src)return;var k='_'+norm(bare(i.name));if(!c[k]){c[k]={name:bare(i.name),kind:i.kind,n:0};l.push(c[k])}c[k].n++})});
 l=l.filter(function(i){return i.n>=3&&!same(i.name,'ETCカード')&&!same(i.name,'ガソリンカード')}).sort(function(a,b){return b.n-a.n}).slice(0,n);return l.length?[{name:'ETCカード',kind:'tool'},{name:'ガソリンカード',kind:'tool'}].concat(l):[]}
function editSite(s,i,d){var x=site(s,i);if(!x)return;
 if('name'in d)x.name=str(d.name,60)||'名前なしの現場';if('date'in d){x.date=date(d.date);if(!('name'in d))redo(s,x)}if('place'in d)x.place=str(d.place,80);if('geo'in d)x.geo=geo(d.geo);spot(x);
 if(d.trades){var old=bases(x.trades),now;x.trades=trades(d.trades);now=bases(x.trades);var gone=old.filter(function(k){return now.indexOf(k)<0});
  x.items=x.items.filter(function(it){return gone.indexOf(it.src)<0||it.out||it.missed||now.some(function(k){return has(s.base[k],it.name)})});
  fill(s,x,pre(x,now.filter(function(k){return old.indexOf(k)<0})))}
 return x}
function toggle(s,a,b,w,today){var x=site(s,a),i=item(s,a,b);if(!i)return;
 if(w==='back'){if(i.out)i.back=!i.back}else{var first=!x.items.some(function(q){return q.out});i.out=!i.out;if(!i.out)i.back=false;else if(first||!x.checkedOn)x.checkedOn=date(today);if(!x.items.some(function(q){return q.out}))x.checkedOn=''}
 return i}
function toggleMissed(s,a,b){var i=item(s,a,b);if(!i)return;i.missed=!i.missed;var m=s.missed.find(function(q){return same(q.name,i.name)});
 if(i.missed){i.out=i.back=false;if(m)m.n++;else s.missed.push({name:bare(i.name),kind:i.kind,n:1});var x=site(s,a);if(!x.items.some(function(q){return q.out}))x.checkedOn=''}else if(m&&--m.n<1)s.missed.splice(s.missed.indexOf(m),1);
 return i}
function addItem(s,a,n,k,always){var x=site(s,a);n=str(n,60);if(!n)return'empty';if(!x)return'gone';var o=x.items.find(function(i){return same(i.name,n)});if(o){if(!QTY.test(n)||norm(o.name)===norm(n))return'dup';/* 数が変わったら、積み直してもらう */o.name=n;o.out=o.back=false;return'num'}if(x.items.length>=500)return'full';
 x.items.push({id:id(),name:n,kind:kind(k),src:'',out:false,back:false,missed:false});if(always&&s.base.common.length<500&&!has(s.base.common,n))s.base.common.push({name:n,kind:kind(k)});return'ok'}
/* まだ積んでいない物を、全部外す */
function clearPick(s,a){var x=site(s,a);if(x)x.items=x.items.filter(function(i){return i.out||i.missed})}
function removeItem(s,a,b){var x=site(s,a);if(!x)return;var n=x.items.findIndex(function(i){return i.id===b});if(n<0)return;var it=x.items.splice(n,1)[0];if(!x.items.some(function(q){return q.out}))x.checkedOn='';return{at:n,it:it}}
function move(s,a,b,d){var x=site(s,a);if(!x)return;var n=x.items.findIndex(function(i){return i.id===b}),m=n+d;if(n<0||m<0||m>=x.items.length)return;var t=x.items[n];x.items[n]=x.items[m];x.items[m]=t}
function progress(x,w){var a=w==='back'?x.items.filter(function(i){return i.kind==='tool'&&i.out}):x.items,l=a.filter(function(i){return !i[w]}).length;return{total:a.length,left:l,done:a.length>0&&l===0}}
function reset(s,a){var x=site(s,a);if(!x)return;x.items.forEach(function(i){i.out=i.back=i.missed=false});x.checkedOn=''}
function again(s,a,d){var x=site(s,a);if(!x)return;reset(s,a);x.date=date(d);redo(s,x);return x}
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
return{newName:newName,isAuto:isAuto,bases:bases,trades:trades,PICK:PICK,TR:TR,KEYS:KEYS,id:id,str:str,date:date,price:price,same:same,has:has,shift:shift,fresh:fresh,clean:clean,parse:parse,dump:dump,site:site,item:item,addSite:addSite,copySite:copySite,recent:recent,autoName:autoName,unback:unback,allBack:allBack,own:own,often:often,heard:heard,put:put,known:known,dailyUrl:dailyUrl,dailyIcs:dailyIcs,editSite:editSite,toggle:toggle,toggleMissed:toggleMissed,addItem:addItem,clearPick:clearPick,removeItem:removeItem,move:move,progress:progress,reset:reset,again:again,keep:keep,stale:stale,sorted:sorted,gcal:gcal,ics:ics,mapUrl:mapUrl}
});
