/* あつしの脳: 画面と保存 */
(function(){
'use strict';
var C=window.Core,K='atsushi_v1',$=function(i){return document.getElementById(i)};
var S,dirty=false,V={tab:'home',site:'',leg:'out',edit:false,near:'here',town:'',pos:null,posMsg:'',form:null},undo=null,tt=0,lastTap=0,seenDay='',shown=0,tapXY=null,drawn=null;
/* 時計が戻っても押せなくならないよう、差がマイナスなら「素早い」と見なさない */
function quick(t){var d=Date.now()-t;return d>=0&&d<350}
function own(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function obj(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}
/* 保存できないスマホでは、開いている間だけ覚える */
var mem={};
function getS(k){if(own(mem,k))return mem[k];try{return localStorage.getItem(k)}catch(e){return null}}
function putS(k,v){try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);delete mem[k]}catch(e){mem[k]=v}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function dstr(v){if(!v)return'日付なし';var t=today(),p=v.split('-'),w='日月火水木金土'[new Date(v+'T00:00:00Z').getUTCDay()],s=(p[0]===t.slice(0,4)?'':p[0]+'年')+(+p[1])+'月'+(+p[2])+'日('+w+')';return v===t?'今日 '+s:v===C.shift(t,1)?'明日 '+s:v===C.shift(t,-1)?'昨日 '+s:s}
function yen(n){return n.toLocaleString('ja-JP')+'円'}
/* 保存 */
function warn(t){$('warn').textContent=t;$('warn').hidden=!t}
function load(){var t;try{t=localStorage.getItem(K)}catch(e){warn('このブラウザでは記録を残せません。閉じると消えます。');dirty=true;return S||C.fresh()}
 if(!t)return C.fresh();
 try{return C.parse(t)}catch(e){try{localStorage.setItem(K+'_broken',t)}catch(x){}toast('記録が読めませんでした。元の中身は別に残してあります。');return C.fresh()}}
function broken(){try{return localStorage.getItem(K+'_broken')}catch(e){return null}}
function save(){try{localStorage.setItem(K,C.dump(S));dirty=false;warn('')}catch(e){dirty=true;warn('保存できていません。アプリを閉じる前に、設定の「書き出す」で控えを取ってください。')}}
/* ほかの画面で変えた分を消さないよう、毎回、最新を読んでから変える */
function change(f){if(!dirty)S=load();var r=f(S);save();return r}
function toast(t,back){clearTimeout(tt);undo=back||null;$('toast').innerHTML='<div><span>'+esc(t)+'</span>'+(back?'<button data-a="undo">元に戻す</button>':'')+'</div>';away();tt=setTimeout(function(){$('toast').innerHTML='';undo=null},back?9000:4500)}
/* 知らせが、下のボタン(できた・これでよし)に重なる時は、その上に出す */
function away(){var e=$('toast'),b=document.querySelector('.stick'),t,q;e.style.bottom='';if(!b||!e.firstChild)return;t=e.getBoundingClientRect();q=b.getBoundingClientRect();if(t.bottom>q.top&&t.top<q.bottom)e.style.bottom=(innerHeight-q.top+4)+'px'}
/* 部品 */
function btn(a,t,c,x){return'<button type="button" class="b '+(c||'')+'" data-a="'+a+'" '+(x||'')+'>'+t+'</button>'}
function sid(i){return'data-s="'+i+'"'}
/* 同じ日に何か所もあれば、まだ積んでいない所、帰りの確認がまだの所の順。その日が終われば、次の日の分 */
function order(){var l=C.sorted(S,today()),a=l[0],t=today();if(!a||!a.date||a.date<t)return l;
 function out(x){return C.progress(x,'out')}function bk(x){return C.progress(x,'back')}
 var g=l.filter(function(x){return x.date===a.date}),x=g.find(function(q){return out(q).total&&!out(q).done})||g.find(function(q){return bk(q).left})||(a.date===t&&g.every(function(q){return bk(q).done})&&l.find(function(q){return q.date>t}))||a;
 return[x].concat(l.filter(function(q){return q!==x}))}
/* 同じ日の、まだ積んでいないほかの現場 */
function still(x){return S.sites.filter(function(q){var p=C.progress(q,'out');return q!==x&&x.date&&q.date===x.date&&p.total&&!p.done})}
function pick(){var l=order(),x=C.site(S,V.site)||l[0];V.site=x?x.id:'';return x}
function board(x,act){var p=C.progress(x,'out'),now=boardNow(x,act,p),sub=boardSub(x),more=act?boardMore(x,p):'';return'<section class="board"><dl><dt>現場</dt><dd>'+esc(x.name)+'</dd><dt>日付</dt><dd'+(act?' class="chg"><span>'+dstr(x.date).replace(/^(.. )?(.+)$/,'$1<i>$2</i>')+'</span>'+btn('editsite','変える','','aria-label="日付や名前を変える" '+sid(x.id)):'>'+dstr(x.date))+'</dd></dl>'+now+(sub?'<dl class="sub2">'+sub+'</dl>':'')+more+'</section>'}
/* 初めての人は、仕事の絵を押すところから */
var IC={plaster:'🧱',paint:'🖌️',proof:'💧',course:'📝',other:'🔧',trip:'🧳'};
function startView(){return'<section class="start"><h2 class="ask">どの仕事に行く？</h2><p>押して、持って行く物を選びます。</p>'+tiles()+btn('new','2つ以上えらぶ','wide')+'</section>'}
function tiles(){return'<div class="tiles">'+Object.keys(C.TR).map(function(k){return btn('start',C.TR[k],'tile','data-k="'+k+'" data-ic="'+IC[k]+'"')}).join('')+'</div>'}
/* 名前が同じでも、いつの、何を持って行った分か分かるように */
function sameBtn(r){var n=r.items.length;return btn('copysite','<span><strong>'+esc(r.name)+'</strong><br><span class="sub">'+(r.date?(+r.date.slice(5,7))+'/'+(+r.date.slice(8))+' ':'')+(n?r.items.slice(0,3).map(function(i){return esc(i.name)}).join('、')+(n>3?' など':' ')+n+'個':'持ち物なし')+'</span></span>','wide same',sid(r.id))}
function nextBox(){var rc=C.recent(S,3).filter(function(r){return r.items.length});return'<details class="wx" data-o="next"><summary>＋ 次の現場を入れる</summary><h2>どの仕事？</h2>'+tiles()+(rc.length?'<h2>前と同じ物を持って行く</h2>'+rc.map(sameBtn).join(''):'')+'<div class="quit">'+btn('new','2つ以上・日付・名前を入れる','wide')+'</div></details>'}
function dayBtns(a,v,x){return'<div class="pick days">'+[['今日',0],['明日',1],['あさって',2]].map(function(d){var t=C.shift(today(),d[1]);return'<button type="button" class="b" data-a="'+a+'" data-v="'+t+'" data-day="'+(+t.slice(5,7))+'/'+(+t.slice(8))+'" aria-pressed="'+(t===v)+'" '+(x||'')+'>'+d[0]+'</button>'}).join('')+'</div>'}
function boardSub(x){return(x.trades.join()==='trip'?'':'<dt>工種</dt><dd>'+(x.trades.filter(function(t){return t!=='trip'}).map(function(t){return C.TR[t]}).join('・')||'選んでいません')+'</dd>')+(x.trades.indexOf('trip')>=0?'<dt>出張</dt><dd>あり</dd>':'')+(x.place||x.geo?'<dt>場所</dt><dd>'+(esc(x.place)||'GPSで入れた場所')+'</dd>':'')}
function boardNow(x,act,p){var bk=C.progress(x,'back');return(p.total?p.done?'<div class="count ok">全部積みました</div>':'<div class="count">まだ積んでいない物<b>'+p.left+'</b>個</div>':'<div class="count">持って行く物を、まだ選んでいません</div>')+(act?'<div class="act">'+(p.done?bk.left?btn('guideback',bk.left<bk.total?'帰りの確認の続き(残り'+bk.left+'個)':'帰りの確認を始める','wide big',sid(x.id)):btn('again','明日も同じ現場','wide big',sid(x.id)):p.total&&x.date&&x.date<today()&&p.left===p.total?btn('totoday','今日の分にする','wide big',sid(x.id)):p.total?btn('open','車に積む','wide big',sid(x.id)+' data-ic="🚚"'):btn('addmore','言われた物を選ぶ','wide big',sid(x.id)))+'</div>':'')}
function boardMore(x,p){return(x.trades.length?'':'<div class="act">'+btn('editsite','工種を選ぶ(道具が入ります)','wide',sid(x.id))+'</div>')+(p.total?'<div class="act row">'+btn('addmore','言われた物を足す','',sid(x.id))+(p.done?btn('open','リストで見る','',sid(x.id)):x.items.some(function(i){return i.out&&i.kind==='tool'})?btn('openback','帰りの確認','',sid(x.id)):'')+'</div>':'')}
function staleNote(x){var o=C.stale(x,today());return o?'<div class="note"><strong>この印は '+dstr(o)+' に付けたものです。</strong><p>別の日の分なら、はずしてから確認してください。</p>'+'<div class="row">'+btn('reset','印を全部はずす','',sid(x.id))+btn('keep','このままでよい','',sid(x.id))+'</div></div>':''}
/* 1つずつ大きく出して、押すだけで確認する */
function guideView(x){var g=V.guide,w=g.l,p=C.progress(x,w),out=w==='out',l=x.items.filter(function(i){return !i[w]&&(out||i.kind==='tool'&&i.out)}),i=l.find(function(q){return q.id===g.top&&!g.skip[q.id]})||l.find(function(q){return !g.skip[q.id]}),d=i?'data-i="'+i.id+'" '+sid(x.id):'',end='<div class="row quit">'+(g.h.length?btn('gprev','1つ戻る'):'')+btn('gend','リストで見る')+'</div>';
 if(out&&C.stale(x,today()))return'<h1>'+esc(x.name)+'</h1>'+staleNote(x)+end;
 if(p.done||!p.total)return'<h1>'+esc(x.name)+'</h1><section class="board"><div class="count ok">'+(!p.total?'確認する物がありません':out?'全部積みました':'置き忘れなし')+'</div></section>'+(out?'':'<p>余った材料とゴミも、忘れずに。</p>'+(function(){var n=C.sorted(S,today()).find(function(q){return q!==x&&q.date>=today()&&!(q.date===today()&&C.progress(q,'back').done)});return n?'<p><strong>次は、'+dstr(n.date)+'「'+esc(n.name)+'」</strong></p>':btn('again','明日も同じ現場','main wide',sid(x.id))})())+'<div class="quit">'+btn('go','最初の画面へ','wide','data-v="home"')+'</div>';
 if(!i)return'<h1>'+(out?'まだ積んでいない物':'まだ見ていない物')+'</h1><div class="note"><p class="left">'+l.map(function(q){return esc(q.name)}).join('<br>')+'</p></div>'+btn('gagain','この'+l.length+'個をもう一度','main wide')+end;
 var m=C.has(S.missed,i.name);return'<div class="top"><h1>'+(out?'積んだ？':'持った？')+'</h1><strong class="qn">残り '+p.left+'</strong></div>'+bar(p.total-p.left,p.total)+'<div class="card one'+(m?' miss':'')+'"><p>'+esc(i.name)+'</p>'+(m?'<span>前に忘れた物</span>':'')+'</div>'+'<p class="tip">'+(out?'車に積んだら':'持ったら')+'、下を押す 👇</p>'+btn('gyes',out?'積んだ':'持った','main wide yes',d+' data-ic="✓"')+'<div class="row quit">'+btn('gskip','あとで','',d)+(out?btn('gno','いらない','',d):'')+'</div>'+end}
function pickStart(s,v){V.site=s;V.leg='out';go('items');V.pick=v;draw(true)}
function gStart(s,l){V.site=s;V.leg=l;go('items');V.guide={s:s,l:l,skip:{},h:[]};draw(true)}
/* 帰りの確認を忘れたまま次の日になったら知らせる */
function backNote(){var x=C.unback(S,today());return x?'<div class="note"><strong>「'+esc(x.name)+'」の帰りの確認がまだです</strong><p>'+dstr(x.date)+' 道具'+C.progress(x,'back').left+'個</p><div class="row">'+btn('guideback','確認する','',sid(x.id))+btn('allback','全部持って帰った','',sid(x.id))+'</div></div>':''}
/* 毎日の合図。1回入れれば続く */
var EK=K+'_rem';
function remBox(){return'<p>毎日、夕方5時に「帰りの確認」、夜8時に「明日の準備」をカレンダーが知らせます。入れるのは1回だけです。</p><div class="row"><a class="b" data-rem target="_blank" rel="noopener" href="'+esc(C.dailyUrl(today(),17,'帰りの確認(あつしの脳)'))+'">夕方5時(Google)</a><a class="b" data-rem target="_blank" rel="noopener" href="'+esc(C.dailyUrl(today(),20,'明日の持ち物(あつしの脳)'))+'">夜8時(Google)</a></div><div class="quit">'+btn('remics','iPhoneのカレンダー用(両方)','wide')+'</div>'}
/* 物を足す。声でも入れられる */
function canSay(){return !!(window.SpeechRecognition||window.webkitSpeechRecognition)}
/* 知っている物が並んでいたら、分けて足す */
function addAll(s,l,form){var a=[];snap('',function(t){l.forEach(function(q){if(C.addItem(t,s,q.name,q.kind,false)==='ok')a.push(q.name)})});var u=undo;if(form)form.reset();draw();if(a.length)toast('「'+a.join('、')+'」を足しました。',u);else toast('もうリストに入っています。')}
function addForm(x,fold){return(fold?'<details class="more" data-o="add"><summary>＋ 物を足す(声・文字)</summary>':'')+'<form class="add" data-f="item" data-s="'+x.id+'"><h2>持ち物を足す</h2>'+(canSay()?(fold?btn('voice','🎤 声で足す','wide',sid(x.id)):'')+'<p class="sub">🎤 声は、スマホの会社のサービスで文字になります。</p>':'')+'<input type="text" id="n-name" maxlength="60" autocomplete="off" aria-label="足す物の名前" placeholder="例: 投光器"><label class="chk"><input type="checkbox" id="n-mat">使い切る材料(帰りは確認しない)</label><label class="chk"><input type="checkbox" id="n-base">次から、選ぶボタンに出す</label><button class="b main wide">足す</button></form>'+(fold?'</details>':'')}
/* 社長と話しながら、言われた物を押して選ぶ */
function pkName(k){return k==='common'?'いつもの':C.TR[k]}
function dayBar(x){var o=![0,1,2].some(function(n){return C.shift(today(),n)===x.date}),p=x.date.split('-');if(!x.date)o=false;return'<div class="mini">'+dayBtns('sday',x.date,sid(x.id)).replace(/<\/div>$/,'<label class="b oth'+(o?' on':'')+'">'+(o?(+p[1])+'/'+(+p[2])+'<br>('+'日月火水木金土'[new Date(x.date+'T00:00:00Z').getUTCDay()]+')':'ほかの日')+'<input type="date" id="s-date" aria-label="ほかの日" value="'+x.date+'" '+sid(x.id)+'></label></div>')+'</div>'}
function picker(x){if(V.pick==='see')return told(x);var ks=x.trades.length?C.bases(x.trades):['common'].concat(Object.keys(C.TR)),seen=[],n=x.items.length;if(ks.indexOf('common')<0)ks.push('common');
 function tiles(l){return l.map(function(p){if(C.has(seen,p.name))return'';seen.push(p);var on=C.has(x.items,p.name);return'<button type="button" class="b" data-a="pickit" '+sid(x.id)+' data-n="'+esc(p.name)+'" data-k="'+p.kind+'" aria-pressed="'+on+'">'+(on?'✓ ':'')+esc(p.name)+'</button>'}).join('')}
 function box(t,l,k){var h=tiles(l);return h?'<h2'+(k?' id="pk-'+k+'"':'')+'>'+t+'</h2><div class="pick">'+h+'</div>':''}
 function sec(k){return box(k==='trip'||k==='course'?C.TR[k]+'の持ち物':k==='other'?'その他の仕事でよく使う':k==='common'?'いつもの物':C.TR[k]+'の物',C.PICK[k].map(function(p){return Array.isArray(p)?{name:p[0],kind:'material'}:{name:p,kind:'tool'}}).concat(S.base[k]),k)}
 var h=box('前に忘れた物',S.missed.slice().sort(function(a,b){return b.n-a.n}).slice(0,12))+box('よく持って行く物',C.often(S,x,8))+ks.map(sec).join('')+box('前に足した物',C.own(S,12)),rest=Object.keys(C.TR).filter(function(k){return ks.indexOf(k)<0&&k!=='course'&&k!=='trip'}).map(sec).join('');
 return(V.fresh===x.id?'<div class="frh"><div class="top"><h1>'+x.trades.map(function(k){return C.TR[k]}).join('・')+'の物を押す</h1>'+btn('go','戻る','','data-v="home"')+'</div>'+dayBar(x)+'</div>':'<h1>'+(C.bases(x.trades)[0]==='common'?'社長に言われた物を押す':'持って行く物を押す')+'</h1>')+(V.fresh===x.id?'':'<p class="tip pk1"><span class="who">'+dstr(x.date)+' '+esc(x.name)+'</span><span class="no">もう一度押すと、外れます。</span></p>')+(ks.length>1?'<div class="jump">'+ks.map(function(k){return btn('jump',pkName(k),'','data-k="'+k+'"')}).join('')+'</div>':'')+h+(rest?'<details class="more" data-o="rest"><summary>ほかの仕事の道具も見る</summary>'+rest+'</details>':'')+addForm(x)+(x.items.some(function(i){return !i.out&&!i.missed})?'<div class="quit">'+btn('pickclear','選んだ物を全部外す','wide',sid(x.id))+'</div>':'')+'<div class="row stick sv">'+btn('picksee',n?'できた('+n+'個)':'できた','main')+(canSay()?btn('voice','🎤 声','',sid(x.id)+' aria-label="声で足す"'):'')+'</div>'}
/* 選んだ物だけを並べて、社長に読み上げる */
function told(x){var n=x.items.length;return'<h1>持って行く物 '+n+'個</h1><p class="tip"><span class="who">'+dstr(x.date)+' '+esc(x.name)+'</span></p>'+dayBar(x)+'<p class="tip">社長に読み上げて、確かめる 👇</p>'+(n?'<ol class="told">'+x.items.map(function(i){return'<li><span>'+esc(i.name)+'</span><button type="button" data-a="del" data-i="'+i.id+'" '+sid(x.id)+' aria-label="'+esc(i.name)+'を外す">外す</button></li>'}).join('')+'</ol>':'<p>まだ何も選んでいません。</p>')+'<div class="row stick sv">'+(n?btn('pickok','これでよし','main'):'')+btn('pickopen','まだ足す',n?'':'main')+'</div>'}
/* 天気 */
var WK=K+'_town',wx={},wxTown={};
try{wxTown=obj(JSON.parse(localStorage.getItem(WK)))}catch(e){}
var GN='現場の場所(GPS)';
function wxName(x){var n=wxTown[x.id];return typeof n==='string'&&own(Wx.TOWNS,n)||n===GN&&x.geo?n:x.geo?GN:Wx.town(x.place)}
function wxForget(id){delete wxTown[id];try{localStorage.setItem(WK,JSON.stringify(wxTown))}catch(e){}}
function wxKey(x){var n=wxName(x);return n===GN?GN+x.geo.la.toFixed(2)+','+x.geo.lo.toFixed(2):n}
function wxDay(x){return x.date&&x.date>=today()?x.date:today()}
function wxGet(x,force){var n=wxName(x);if(!n)return;var k=wxKey(x),ll=n===GN?[x.geo.la,x.geo.lo]:Wx.TOWNS[n];var c=wx[k];if(c&&c.busy&&Date.now()-c.at>=0&&Date.now()-c.at<15000)return;
 if(c&&!force&&Date.now()-c.at<(c.err?600000:3600000))return;c=wx[k]={at:Date.now(),data:c&&c.data,busy:true};
 fetch(Wx.url(ll[0],ll[1])).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){c.data=j;c.err=false},function(){c.err=true;c.data=null}).then(function(){c.busy=false;var nn=$('n-name');if(!(nn&&nn.value)&&(V.tab==='home'||V.tab==='items')&&(!typing()||document.activeElement.id==='wxtown'))draw()})}
function wxInfo(x){var c=wx[wxKey(x)];if(!c||!c.data)return null;var r=Wx.summary(c.data,wxDay(x));return r&&{r:r,a:Wx.advice(r,x.trades)}}
function wxNote(x,fold){if(x.date&&x.date<today())return'';var i=wxInfo(x);if(!i||!i.a.length)return'';var d=wxDay(x)===today()?'今日':'この日';var b=i.a.map(function(t){return'<p>'+t+'</p>'}).join('');return fold?'<details class="note cold" data-o="cold"><summary><strong>⚠ '+d+'は天気に注意</strong></summary>'+b+'</details>':'<div class="note cold" role="alert"><strong>⚠ '+d+'の現場は注意が必要です</strong>'+b+'</div>'}
function wxBox(x){var n=wxName(x),c=wx[wxKey(x)],i=wxInfo(x),h='<details class="wx" data-o="wxh"><summary>🌤 '+(i?'天気 '+Math.round(i.r.min)+'〜'+Math.round(i.r.max)+'度 '+(Wx.NAMES[i.r.code]||''):'天気を見る')+'</summary><p>'+dstr(wxDay(x))+'</p>';
 var sel='<label class="f">天気を見る町<select id="wxtown" '+sid(x.id)+'><option value="">町を選んでください</option>'+(x.geo?[GN]:[]).concat(Object.keys(Wx.TOWNS)).map(function(t){return'<option'+(t===n?' selected':'')+'>'+t+'</option>'}).join('')+'</select></label>'+(!n?btn('geohere','📍 ここを現場にする(GPS)','wide',sid(x.id)):'');
 if(!n)h+=sel;if(i){var r=i.r;h+='<p class="temp"><b>'+Math.round(r.min)+'〜'+Math.round(r.max)+'度</b> '+(Wx.NAMES[r.code]||'')+(r.worst>=51&&Wx.NAMES[r.worst]!==Wx.NAMES[r.code]?'('+Wx.NAMES[r.worst]+'の時間あり)':'')+'</p><p>雨・雪 '+r.rain+'% / 湿度 最高'+r.hum+'%</p><p class="sub">朝7時〜夕方5時(Open-Meteo)</p>'}
 else if(c&&c.busy)h+='<p>天気を調べています。</p>';else if(c&&c.err)h+='<p>天気を取れませんでした。電波のある所で「天気を更新」を押してください。</p>';else if(c&&c.data)h+='<p>この日の予報は、まだありません。</p>';
 return h+(n?'<details class="more" data-o="wx"'+(c&&c.err?' open':'')+'><summary>'+n+'の天気。町を変える・更新</summary>'+sel+btn('wxget','天気を更新','wide',sid(x.id))+'</details>':'')+'</details>'}
/* 資格の勉強。できた=1、まちがえた=0 を問題ごとに残す */
var QK=K+'_miss',RK=K+'_study',ZK=K+'_quiz',YK=K+'_past',LK=K+'_lap',MZ=K+'_memquiz',ML=K+'_memlap',SK=K+'_size',STEP=10;
function getJ(k){try{var v=JSON.parse(getS(k));return v&&typeof v==='object'?v:null}catch(e){return null}}
function putJ(k,v){putS(k,v?JSON.stringify(v):null)}
function rec(){var r=getJ(RK);if(r&&!Array.isArray(r))return r;r={};var m=getJ(QK);if(Array.isArray(m))m.forEach(function(t){r[t]=0});return r}
function allQ(){return Object.keys(Study.Q).reduce(function(a,k){return a.concat(Study.Q[k])},[])}
function missQ(){var r=rec();return allQ().filter(function(q){return r[q[0]]===0})}
function qFind(t){return allQ().find(function(q){return q[0]===t})}
function qName(k){return k==='miss'?'まちがえた問題':k}
/* 暗記(m)は、答えを先に見せる。進み具合はテストと別に残す */
function isM(){return (V.st||'q')==='mem'}
function qNg(z){return z.l.filter(function(q,i){return z.a[i]!==q[1]})}
function qSave(){var z=V.quiz;if(z&&!z.side)putJ(z.m?MZ:ZK,z&&z.n<z.l.length?{k:z.k,t:z.l.map(function(q){return q[0]}),n:z.n,a:z.a}:null)}
function qBack(m){var z=getJ(m?MZ:ZK);if(!z||!Array.isArray(z.t))return null;var l=z.t.map(qFind);if(!l.length||l.some(function(q){return !q})||typeof z.n!=='number'||z.n%1||z.n<0||z.n>=l.length)return null;var n=z.n,a=[];if(!m){if(Array.isArray(z.a))a=z.a.slice(0,l.length);else{/* 前の版の「続き」を引きつぐ */if(typeof z.done==='boolean')n++;var g=Array.isArray(z.ng)?z.ng:[];a=l.slice(0,n).map(function(q){return g.indexOf(q[0])<0?q[1]:!q[1]})}for(var i=0;i<n;i++)if(typeof a[i]!=='boolean')return null;if(n>=l.length)return null}return{m:!!m,k:z.k,l:l,n:n,a:a}}
/* side=ほかの問題が途中のとき。その「続き」を消さないよう、残さない */
/* 同じ問題は、その仕事を全部やり終わるまで出さない */
function qLeft(k,m){var p=getJ(m?ML:LK)||{};return Study.Q[k].filter(function(q){return !p[q[0]]}).length}
function qStart(k,only){var m=isM(),lk=m?ML:LK,b=!only&&qBack(m),p={},l=only||(k==='miss'?missQ():Study.Q[k]);if(b&&b.k===k){V.quiz=b;return draw(true)}if(!l||!l.length)return toast('まちがえた問題は、まだありません。');
 if(!only&&k!=='miss'){p=getJ(lk)||{};if(!qLeft(k,m)){l.forEach(function(q){delete p[q[0]]});putJ(lk,p)}}
 V.quiz={m:m,k:k,l:Study.pick(l,p,m&&k==='miss'?l.length:STEP),n:0,a:[],side:!!only&&!!qBack(m)};qSave();draw(true)}
function bar(n,t){return'<span class="prog" aria-hidden="true"><i style="width:'+Math.round(n/t*100)+'%"></i></span>'}
function memView(z,t){var h,q,end;if(z.n>=t){end=z.k==='miss'||!qLeft(z.k,true);return'<h1>'+qName(z.k)+'</h1><section class="board"><div class="count ok">'+t+'問 見ました</div></section>'+(end&&z.k!=='miss'?'<p><strong>全部の問題を見ました。</strong></p>':'')+btn('quiz',end?'もう一度はじめから':'次の問題へ','main wide','data-v="'+z.k+'"')+'<div class="quit">'+btn('qtest','今の'+t+'問をテストする','wide')+'</div><div class="quit">'+btn('qend','戻る','wide')+'</div>'}
 q=z.l[z.n];return'<div class="top"><h1>'+qName(z.k)+'</h1><strong class="qn">'+(z.n+1)+' / '+t+'</strong></div>'+bar(z.n+1,t)+'<div class="card q"><p>'+q[0]+'</p></div><div class="card res '+(q[1]?'good':'bad')+'"><strong>答え '+(q[1]?'○ 正しい':'× まちがい')+'</strong><p>'+q[2]+'</p></div>'+btn('qnext',z.n+1<t?'次へ':'終わり','main wide')+'<div class="row quit">'+(z.n?btn('qprev','前へ'):'')+btn('qend','やめる')+'</div>'}
/* テストは、最後にまとめて答え合わせする。途中では正解を見せない */
function quizView(){var z=V.quiz,t=z.l.length,mark=function(b){return b?'○':'×'};if(z.m)return memView(z,t);
 if(z.n>=t){var ng=qNg(z),n=ng.length,ok=t-n,pt=Math.round(ok/t*100),end=z.k==='miss'?!missQ().length:!qLeft(z.k);
  return'<h1>'+qName(z.k)+' 結果</h1><section class="board score" role="status"><p class="pt"><b>'+pt+'</b>点</p><p>'+t+'問中 '+ok+'問 正解</p><p class="say">'+(n?pt>=80?'すごい！':pt>=60?'あと少し！':'もう一回いこう！':'全問正解！')+'</p></section>'+(end?'<p><strong>'+(z.k==='miss'?'まちがえた問題は、なくなりました。':'全部の問題が終わりました。')+'</strong></p>':'')+
  (n?'<h2>まちがえた所('+n+'問)</h2>'+ng.map(function(q){return'<div class="card res bad ng"><p class="qt">'+q[0]+'</p><p><strong>答えは '+mark(q[1])+'</strong> <span class="sub">(あなたは '+mark(!q[1])+')</span></p><p>'+q[2]+'</p></div>'}).join(''):'')+
  '<div class="row stick">'+(n?btn('qagain','まちがえた'+n+'問をもう一度'):'')+(end&&z.k==='miss'?'':btn('quiz',end?'もう一度はじめから':'次の問題へ','main','data-v="'+z.k+'"'))+'</div>'+btn('qend','戻る','wide')}
 var q=z.l[z.n],a=z.a[z.n],on=function(v){return a===undefined?'':' aria-pressed="'+(a===v)+'"'};
 return'<div class="top"><h1>'+qName(z.k)+'</h1><strong class="qn">'+(z.n+1)+' / '+t+'</strong></div>'+bar(z.n,t)+'<div class="card q"><p>'+q[0]+'</p></div><div class="ox">'+btn('ans','○','','data-v="1" aria-label="まる(正しい)"'+on(true))+btn('ans','×','','data-v="0" aria-label="ばつ(まちがい)"'+on(false))+'</div><div class="row quit">'+(z.n?btn('qprev','前の問題へ'):'')+btn('qend','やめる')+'</div>'}
function stSeg(){return'<div class="seg">'+[['q','テスト'],['mem','暗記'],['past','過去問'],['plan','予定']].map(function(x){return'<button type="button" data-a="sttab" data-v="'+x[0]+'" aria-pressed="'+((V.st||'q')===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'}
function stQ(){var mm=isM(),b=qBack(mm),m=missQ().length;return'<p class="tip">'+(mm?'押すと、問題と答えが出ます。':'○か×で答えて、最後に点数が出ます。')+'アプリで作った練習問題です。</p>'+Object.keys(Study.Q).map(function(k){var t=Study.Q[k].length,d=t-qLeft(k,mm),on=b&&b.k===k;return'<button type="button" class="small kind" data-a="quiz" data-v="'+k+'"><span><strong>'+k+'</strong>'+bar(d,t)+'</span><span class="n">'+(on?'続きから':d===t?'全部終わり':d+'/'+t)+'</span></button>'}).join('')+(m?btn('quiz','まちがえた問題('+m+')','wide','data-v="miss"'):'')}
/* 公式の過去問(学科)。仕事と級を選ぶと、まだの年度を1つずつ出す */
function pastNow(){var y=obj(getJ(YK)),d=obj(y.done),yw=obj(y.w),yg=obj(y.g),p=typeof y.p==='string'&&own(Study.PQ,y.p)?y.p:'左官',ws=Study.works(p),w=ws.find(function(x){return x.name===yw[p]})||ws[0],g=own(w.g,String(yg[p]))?+yg[p]:w.g[2]?2:+Object.keys(w.g)[0],l=w.g[g].map(function(e){return{e:e,url:Study.pastUrl(e[4],e),id:[p,w.name,g,e[0]].join('/')}});return{yw:yw,yg:yg,d:d,p:p,ws:ws,w:w,g:g,l:l,next:l.find(function(x){return !d[x.id]})}}
function pastSet(f){var c=pastNow(),y={p:c.p,w:c.yw,g:c.yg,done:c.d};f(y,c);putJ(YK,y);shown=Date.now();draw()}
function stPast(){var c=pastNow(),x=c.next,n=c.l.filter(function(i){return c.d[i.id]}).length;return'<div class="seg">'+Object.keys(Study.PQ).map(function(k){return'<button type="button" data-a="pttab" data-v="'+k+'" aria-pressed="'+(k===c.p)+'">'+k+'</button>'}).join('')+'</div>'+
 (c.ws.length>1?'<label class="f">仕事<select id="pwork">'+c.ws.map(function(w){return'<option'+(w===c.w?' selected':'')+'>'+w.name+'</option>'}).join('')+'</select></label>':'')+
 '<div class="seg">'+Object.keys(c.w.g).map(function(g){return'<button type="button" data-a="pgrade" data-v="'+g+'" aria-pressed="'+(+g===c.g)+'">'+g+'級</button>'}).join('')+'</div>'+
 (x?'':'<section class="board"><div class="count ok">3年分 全部終わりました</div></section>')+
 (x?'<a class="b main wide" target="_blank" rel="noopener" href="'+esc(x.url)+'">'+x.e[0]+' '+x.e[1]+'を開く</a><p>開いたら「【'+c.g+'級】学科試験問題」を押します。答えは「正解表」です。</p>'+btn('ydone','終わった(次の年度へ)','wide','data-v="'+x.id+'"'):btn('yagain','もう一度はじめから','main wide'))+'<p class="sub">'+n+' / '+c.l.length+'年分 終わり</p>'}
function stPlan(){return Study.PLAN.map(function(p){return'<div class="card"><strong>'+p[0]+'</strong>'+(p[4]&&today()>p[4]?'<p><strong>⚠ この日程は終わりました。新しい日程は、下のボタンから見てください。</strong></p>':'<p>'+p[1]+'</p>')+'<a class="b wide" target="_blank" rel="noopener" href="'+p[2]+'">'+p[3]+'</a></div>'}).join('')+'<p class="sub">'+Study.CHECKED+'に調べました。申し込む前に公式ページで確かめてください。</p>'}
function sizeNow(){try{return localStorage.getItem(SK)||'m'}catch(e){return'm'}}
/* ガソリンの声かけ(アプリを開いている間だけ) */
var GK=K+'_gas',gas={id:null,list:[],at:null,try:0,seen:{},msg:''};
function gasOn(){return getS(GK)==='1'}
function gasMsg(t){if(gas.msg===t)return;gas.msg=t;var e=$('gas-msg');if(e)e.textContent=t}
function gasStart(){if(gas.id!==null)return;if(!navigator.geolocation||!navigator.geolocation.watchPosition)return gasMsg('このスマホでは場所が分かりません。');gasMsg('場所を確かめています。');
 gas.id=navigator.geolocation.watchPosition(gasPos,function(){gasMsg('場所が分かりません。スマホの位置情報を許可してください。')},{enableHighAccuracy:true,maximumAge:15000})}
function gasStop(){if(gas.id!==null)navigator.geolocation.clearWatch(gas.id);gas.id=null;gas.msg='';$('gas').hidden=true}
function gasPos(p){var la=p.coords.latitude,lo=p.coords.longitude,now=Date.now();gas.now=[la,lo];if(p.coords.accuracy>500)return gasMsg('場所がはっきりしないので、待っています。');
 if((!gas.at||Gas.dist(la,lo,gas.at.la,gas.at.lo)>3000)&&now-gas.try>60000){gas.try=now;fetch(Gas.url(la,lo)).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){gas.list=Gas.parse(j);gas.at={la:la,lo:lo};if(gas.id===null)return;gasMsg('見張っています。');gasCheck(gas.now[0],gas.now[1])},function(){if(gas.id!==null)gasMsg('スタンドの場所を取れませんでした。あとでもう一度調べます。')})}
 gasCheck(la,lo)}
function gasCheck(la,lo){if(gas.id===null)return;var s=Gas.near(gas.list,la,lo,gas.seen,Date.now());if(!s)return;gas.seen[s.id]=Date.now();
 $('gas').innerHTML='<div role="alertdialog" aria-label="ガソリンの確認"><p class="big">⛽ ガソリンは大丈夫ですか？</p><p>'+esc(s.name)+'の近くです</p>'+btn('gasok','大丈夫(閉じる)','wide')+'</div>';$('gas').hidden=false;try{if(navigator.vibrate)navigator.vibrate([300,150,300])}catch(e){}}
function gasBox(){var on=gasOn();return(on?'<section class="wx"><h2>⛽ ガソリンの声かけ</h2>':'<details class="wx" data-o="gas"><summary>⛽ ガソリンの声かけ</summary>')+'<p>ENEOS・出光の近くで知らせます。アプリを開いている間だけです。</p>'+btn('gas',on?'声かけ中(押すと止める)':'声かけを始める','wide '+(on?'main':''),'aria-pressed="'+on+'"')+'<p id="gas-msg" class="sub">'+esc(gas.msg)+'</p>'+(on?'':'<p class="sub">店を調べるため、おおよその場所を外のサービス(OpenStreetMap)に送ります。</p>')+(on?'</section>':'</details>')}
/* 要望と改善策。送り先は、送る人がLINEやメールで選ぶ */
var FK=K+'_fb',fb={kind:'要望',text:''};
function fbList(){try{var v=JSON.parse(localStorage.getItem(FK));return Array.isArray(v)?v.filter(function(x){return x&&typeof x.t==='string'&&typeof x.k==='string'}):[]}catch(e){return[]}}
function fbLink(){return'<h2>ご意見</h2>'+btn('go','要望・改善策を書く','wide','data-v="fb"')}
function fbSend(){var t=fb.text.trim();if(!t)return toast('文字を入れてください。');var msg='【あつしの脳 '+fb.kind+'】'+today()+'\n'+t;
 function keep(say){var l=fbList();l.unshift({d:today(),k:fb.kind,t:t});try{localStorage.setItem(FK,JSON.stringify(l.slice(0,20)))}catch(e){}fb.text='';draw();toast(say)}
 function copy(){if(!navigator.clipboard)return toast('このスマホでは送れません。文字を長押しでコピーしてください。');navigator.clipboard.writeText(msg).then(function(){keep('コピーしました。LINEに貼って送ってください。')},function(){toast('コピーできませんでした。文字を長押しでコピーしてください。')})}
 if(fb.busy)return;if(navigator.share){fb.busy=true;navigator.share({text:msg}).then(function(){fb.busy=false;keep('送る画面に渡しました。')},function(e){fb.busy=false;if(!e||e.name!=='AbortError')copy()})}else copy()}
/* 画面 */
var P={
fb:function(){var l=fbList();return'<div class="top"><h1>要望と改善策</h1>'+btn('go','戻る','','data-v="set"')+'</div><div class="seg">'+['要望','使い方の改善策'].map(function(k){return'<button type="button" data-a="fbkind" data-v="'+k+'" aria-pressed="'+(fb.kind===k)+'">'+k+'</button>'}).join('')+'</div><label class="f">'+fb.kind+'を書いてください<textarea id="fb-text" rows="6" maxlength="1000">'+esc(fb.text)+'</textarea></label>'+btn('fbsend','送る','main wide')+'<p class="sub">押すと、LINEやメールを選ぶ画面が出ます。管理している人を選んで送ってください。自動では届きません。名前や電話番号は書かないでください。</p>'+(l.length?'<h2>前に書いたもの</h2>'+l.map(function(x){return'<div class="card"><strong>'+esc(x.k)+'</strong> <span class="sub">'+esc(x.d)+'</span><p>'+esc(x.t)+'</p></div>'}).join(''):'')},
study:function(){if(V.quiz)return quizView();return'<h1>資格の勉強</h1>'+stSeg()+(V.st==='past'?stPast():V.st==='plan'?stPlan():stQ())},
home:function(){var l=order(),h='<div class="top"><h1>あつしの脳</h1>'+btn('go','設定','','data-v="set" data-ic="⚙️"')+'</div>';
 if(!l.length)return h+startView()+gasBox();
 h+=backNote()+board(l[0],true)+staleNote(l[0])+wxNote(l[0],true)+nextBox()+wxBox(l[0])+(getS(EK)?'':'<details class="wx" data-o="rem"><summary>🔔 毎日、忘れないように知らせる</summary>'+remBox()+'</details>');
 function card(x){var p=C.progress(x,'out'),past=x.date&&x.date<today();return'<button type="button" class="small '+(past?'past':'')+'" data-a="open" '+sid(x.id)+'><span><strong>'+esc(x.name)+'</strong><br><span class="sub">'+dstr(x.date)+'</span></span><span class="n">'+(!p.total?'物なし':p.done?'積込み済み':'残り'+p.left+'個')+'</span></button>'}
 var r=l.slice(1),old=r.filter(function(x){return x.date&&x.date<today()});r=r.filter(function(x){return old.indexOf(x)<0});
 if(r.length)h+='<h2>ほかの現場</h2>'+r.map(card).join('');if(old.length)h+='<details class="old" data-o="old"><summary class="b wide">終わった現場('+old.length+'件)</summary>'+old.slice(0,V.old||10).map(card).join('')+(old.length>(V.old||10)?btn('oldmore','もっと前を見る','wide'):'')+'</details>';
 return h+gasBox()},
form:function(){var x=V.form,rc=x.id?[]:C.recent(S,6),op=x.id||x.name||x.place||x.geo;return'<h1>'+(x.id?'現場を直す':'現場を入れる')+'</h1><form data-f="site"><h2 class="ask">いつ行く？</h2>'+dayBtns('dset',x.date)+'<details class="more" data-o="day"'+([0,1,2].some(function(n){return C.shift(today(),n)===x.date})?'':' open')+'><summary>ほかの日</summary><label class="f">日付<input id="f-date" type="date" value="'+x.date+'"></label></details>'+'<fieldset class="two"><legend>どの仕事？(いくつでも)</legend>'+Object.keys(C.TR).filter(function(k){return k!=='trip'}).map(function(k){return trBox(x,k,C.TR[k])}).join('')+'</fieldset><fieldset class="two one1"><legend>泊まり？</legend>'+trBox(x,'trip','出張(泊まりの物も出す)')+'</fieldset>'+(rc.length?'<details class="opt" data-o="same"><summary class="b wide">前と同じ現場から入れる</summary><p class="sub">押すだけで、同じ持ち物で入ります。</p>'+rc.map(sameBtn).join('')+'</details>':'')+'<details class="opt" data-o="opt"'+(op?' open':'')+'><summary class="b wide">名前と場所(入れなくてもよい)</summary><label class="f">現場の名前<input id="f-name" value="'+esc(x.name)+'" maxlength="60" autocomplete="off" placeholder="例: 山田マンション"></label><h2>場所</h2><div id="geobox">'+geoBox()+'</div><details'+(x.place?' open':'')+'><summary class="b wide">町の名前で入れる</summary><label class="f">町の名前<input id="f-place" value="'+esc(x.place)+'" maxlength="80" autocomplete="off" placeholder="例: 札幌市中央区"></label></details><p class="sub">ホテル・ご飯・天気に使います。天気のサービスには、おおよその場所を送ります。</p></details><div class="row stick sv"><button class="b main">'+(x.id?'保存する':'持ち物を選ぶ')+'</button>'+btn('cancel','やめる')+'</div></form>'+(x.id?'<h2>この現場を消す</h2>'+btn('delsite','現場を消す','red wide',sid(x.id)):'')},
items:function(){var x=pick();if(!x)return'<h1>持ち物</h1>'+startView();
 if(V.guide&&V.guide.s!==x.id)V.guide=null;if(V.pick)return picker(x);if(V.guide)return guideView(x);
 var w=V.leg,p=C.progress(x,w),l=w==='out'?x.items:x.items.filter(function(i){return i.kind==='tool'&&i.out}),rest=w==='back'?x.items.filter(function(i){return i.kind==='tool'&&!i.out}):[];
 var h='<div class="top"><div><h1>'+esc(x.name)+'</h1><span class="sub">'+dstr(x.date)+'</span></div>'+btn('editsite','直す','',sid(x.id))+'</div>'+staleNote(x)+
 '<div class="seg"><button data-a="leg" data-v="out" aria-pressed="'+(w==='out')+'">行き(積む)</button><button data-a="leg" data-v="back" aria-pressed="'+(w==='back')+'">帰り(持ち帰る)</button></div>';
 h+=wxNote(x,true);if(p.left)h+=btn(w==='out'?'guide':'guideback','1つずつ確認する','main wide',sid(x.id));if(w==='out')h+='<div class="quit">'+btn('pickopen','＋ 道具を選んで足す',p.left?'wide':'main wide')+'</div>';
 h+='<div class="bar"><strong>'+(!p.total?(w==='out'?'持ち物がありません':'積んだ道具がありません'):p.done?(w==='out'?'全部積みました':'置き忘れなし'):'残り '+p.left+' / '+p.total+'個')+'</strong>'+(p.left&&!V.edit?btn('next','次の残りへ'):'')+'</div>';
 if(V.ok===x.id&&w==='out'&&p.done&&!V.edit&&!C.stale(x,today()))h+='<div class="go" role="alertdialog" aria-label="全部積みました">'+(function(){var o=still(x);return o.length?'<p>「'+esc(x.name)+'」は積みました</p><p class="mid nxt">まだあります</p><p class="nx2">'+esc(o[0].name)+' 残り'+C.progress(o[0],'out').left+'個</p>'+btn('open','続けて積む','wide nxb',sid(o[0].id)+' data-ic="🚚"'):'<p class="big">OK！</p><p class="mid">現場に出発</p><p>全部積みました</p>'})()+(function(){var f=x.items.filter(function(i){return C.has(S.missed,i.name)});return f.length?'<p class="again">前に忘れた物を、もう一度見て<br><b>'+f.slice(0,5).map(function(i){return esc(i.name)}).join('、')+'</b></p>':''})()+wxNote(x)+btn('okclose','持ち物を見直す','wide')+'</div>';
 if(w==='back')h+='<p class="sub">帰りは、行きで印を付けた道具だけを確認します。余った材料の持ち帰りも忘れずに。</p>';
 h+='<ul'+(x.date>today()?' class="pre"':'')+'>'+l.map(function(i){var m=C.has(S.missed,i.name),on=i[w],d='data-i="'+i.id+'" '+sid(x.id);
  if(V.edit&&w==='out')return'<li class="it"><span class="edn">'+esc(i.name)+'</span><span class="ed"><button data-a="up" '+d+' aria-label="'+esc(i.name)+'を上へ">上へ</button><button data-a="down" '+d+' aria-label="'+esc(i.name)+'を下へ">下へ</button><button class="x" data-a="del" '+d+' aria-label="'+esc(i.name)+'を消す">消す</button></span></li>';
  return'<li class="it '+(m?'miss':'')+'"><button class="ck" id="c-'+i.id+'" role="checkbox" aria-checked="'+on+'" data-a="tog" '+d+'><i aria-hidden="true">✓</i><span><span class="nm">'+esc(i.name)+'</span>'+(i.missed?'<span class="tag m">忘れた物に記録しました</span>':m?'<span class="tag m">前に忘れた物</span>':'')+'</span></button>'+(w==='out'?'<button class="mb" data-a="miss" '+d+' aria-pressed="'+i.missed+'" aria-label="'+esc(i.name)+'を忘れた">忘れた</button>':'')+'</li>'}).join('')+'</ul>';
 if(rest.length)h+='<div class="note"><strong>行きで印がない道具</strong><p>'+rest.map(function(i){return esc(i.name)}).join('、')+'</p><p>持って来ていたら、「行き」で印を付けてください。</p></div>';
 if(w==='out'){h+=addForm(x,true)+
 '<details class="more" data-o="etc"><summary>そのほか</summary><div class="row gap">'+btn('edit',V.edit?'並べ替えを終わる':'並べ替え・消す')+btn('reset','印を全部はずす','',sid(x.id))+btn('again','明日も同じ現場','',sid(x.id))+'</div></details>';
 h+='<details class="more" data-o="eve"><summary>前の日の夜8時に思い出す</summary>'+(x.date&&Date.now()>new Date(C.shift(x.date,-1)+'T20:00:00').getTime()?'<p class="sub">前の日の夜8時は、もう過ぎています。</p>':x.date?'<div class="row"><a class="b" target="_blank" rel="noopener" href="'+esc(C.gcal(x))+'">Googleカレンダーに入れる</a>'+btn('ics','iPhoneのカレンダー用','',sid(x.id))+'</div>':'<p class="sub">現場に日付を入れると、カレンダーに予定を入れられます。</p>')+'</details>'}
 return h},
hotel:function(){return'<h1>ホテルを探す</h1><p class="tip">押すと、近くが地図に出ます。</p>'+links([['ビジネスホテル','ビジネスホテル'],['素泊まり','素泊まり 宿'],['旅館','旅館'],['民宿','民宿'],['カプセルホテル','カプセルホテル'],['ホテル全部','ホテル']])+where()+'<p class="sub">空室と料金は、開いた先で確かめてください。</p><h2>予約サイトを開く</h2><div class="links"><a class="b" target="_blank" rel="noopener" href="https://travel.rakuten.co.jp/">楽天トラベル</a><a class="b" target="_blank" rel="noopener" href="https://www.jalan.net/">じゃらん</a></div><h2>泊まった記録</h2>'+
 sameStay()+'<details class="more" data-t="stay"'+(V.stay?' open':'')+'><summary>泊まった記録を付ける</summary><form data-f="stay"><label class="f">ホテルの名前<input id="t-name" maxlength="60" autocomplete="off"></label><label class="f">泊まった日<input id="t-date" type="date" value="'+today()+'"></label><label class="f">金額(円)<input id="t-price" inputmode="numeric" maxlength="12" autocomplete="off"></label><button class="b main wide">記録する</button></form></details>'+stayList()},
food:function(){return'<h1>ご飯を探す</h1><p class="tip">押すと、近くが地図に出ます。</p>'+links([['ラーメン','ラーメン'],['定食','定食'],['そば・うどん','そば うどん'],['カレー','カレー'],['海鮮・寿司','海鮮 寿司'],['焼肉','焼肉'],['弁当','弁当'],['コンビニ','コンビニ'],['居酒屋','居酒屋'],['カフェ','カフェ']])+where()+'<p class="sub">営業時間は、開いた地図で確かめてください。</p>'},
set:function(){return setView()+fbLink()}
};
function setView(){return'<div class="top"><h1>設定</h1>'+btn('go','戻る','','data-v="home"')+'</div>'+'<h2>文字の大きさ</h2><div class="row">'+[['m','ふつう'],['l','大きい'],['xl','特大']].map(function(z){return btn('size',z[1],sizeNow()===z[0]?'main':'','data-v="'+z[0]+'" aria-pressed="'+(sizeNow()===z[0])+'"')}).join('')+'</div>'+'<h2>毎日の合図</h2>'+remBox()+'<h2>記録の控え</h2><p>記録は、このスマホの中だけにあります。機種を変える前や、月に1回は控えを取ってください。</p><details class="more" data-o="bk"><summary>控えに入る物と、場所の使い方</summary><p class="sub">控えに入るのは、現場・持ち物・忘れた物・泊まった記録です。天気で選んだ町、勉強の記録、書いた要望、文字の大きさは入りません。</p><p class="sub">天気とガソリンを調べるときだけ、おおよその場所を外のサービスに送ります。ホテルとご飯は、押すとGoogleマップに場所を渡します。</p></details><div class="row">'+btn('export','書き出す','main')+'<label class="b">読み込む<input id="file" type="file" accept=".json,application/json" style="position:absolute;width:1px;height:1px;opacity:0"></label></div>'+(broken()?'<p>前に読めなくなった記録が残っています。</p>'+btn('exbroken','読めなかった記録を書き出す','wide'):'')+'<h2>忘れた物の記録</h2>'+
 (S.missed.length?'<ul>'+S.missed.slice().sort(function(a,b){return b.n-a.n}).map(function(m){return'<li class="it"><span class="edn">'+esc(m.name)+' '+m.n+'回</span><span class="ed"><button class="x" data-a="unmiss" data-n="'+esc(m.name)+'" aria-label="'+esc(m.name)+'の記録を消す">消す</button></span></li>'}).join('')+'</ul>':'<p class="sub">まだありません。</p>')+
 '<h2>基本リスト</h2><p class="sub">持って行く物を選ぶ画面に、ボタンで出ます。講習と出張の物は、最初から選ばれます。</p>'+C.KEYS.map(function(k){return'<details data-k="'+k+'"'+(V.open===k?' open':'')+'><summary class="b wide">'+(C.TR[k]||'共通')+'('+S.base[k].length+'個)</summary><ul>'+S.base[k].map(function(b){return'<li class="it"><span class="edn">'+esc(b.name)+'<span class="tag">'+(b.kind==='tool'?'道具':'材料')+'</span></span><span class="ed"><button class="x" data-a="delbase" data-k="'+k+'" data-n="'+esc(b.name)+'" aria-label="'+esc(b.name)+'を消す">消す</button></span></li>'}).join('')+'</ul><form class="add" data-f="base" data-k="'+k+'"><input type="text" id="b-'+k+'" maxlength="60" autocomplete="off" aria-label="足す物の名前" placeholder="足す物の名前"><label class="chk"><input type="checkbox" id="bm-'+k+'">使い切る材料</label><button class="b main wide">足す</button></form></details>'}).join('')}
/* 精算しやすいよう、月ごとに合計を出す。新しい月だけ開いておく */
function stayList(){var m=[],g={};if(!S.stays.length)return'<p class="sub">泊まったホテルと金額を残しておくと、精算のときに見返せます。</p>';
 S.stays.slice().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0}).forEach(function(t){var k='m'+t.date.slice(0,7);if(!g[k]){g[k]=[];m.push(k)}g[k].push(t)});
 return m.map(function(k,i){var l=g[k],y=k.slice(1,5),t=k==='m'?'日付なし':(y===today().slice(0,4)?'':y+'年')+(+k.slice(6))+'月';return'<details class="wx" data-o="st'+k+'"'+(i?'':' open')+'><summary>'+t+' '+l.length+'泊 合計 '+yen(l.reduce(function(a,t){return a+t.price},0))+'</summary>'+l.map(function(t){return'<div class="stay"><span><strong>'+esc(t.name)+'</strong><br><span class="sub">'+dstr(t.date)+' / '+(t.price?yen(t.price):'金額なし')+'</span></span>'+btn('delstay','消す','red',sid(t.id))+'</div>'}).join('')+'</details>'}).join('')}
function lastStays(){var l=[];S.stays.slice().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0}).forEach(function(t){if(l.length<3&&!C.has(l,t.name))l.push(t)});return l}
function sameStay(){var l=lastStays();return l.length?'<p>今日も同じ所に泊まるとき</p>'+l.map(function(t){return btn('staysame',esc(t.name)+(t.price?' '+yen(t.price):''),'wide same',sid(t.id))}).join(''):''}
function where(){var n=V.near==='here'?'いまの場所':V.near==='town'?(V.town||'町の名前'):'';if(!n){var y=C.site(S,V.near);n=y&&(y.place||y.geo)?y.name:'いまの場所'}return'<details class="wx" data-o="near"'+(V.near==='town'||V.posMsg?' open':'')+'><summary>📍 '+esc(n)+'の近く(変える)</summary>'+whereIn()+'</details>'}
function whereIn(){var o=C.sorted(S,today()).filter(function(x){return x.place||x.geo});if(V.near!=='here'&&V.near!=='town'&&!o.some(function(x){return x.id===V.near}))V.near='here';
 return'<label class="f">どこの近く?<select id="near"><option value="here">いまの場所</option>'+o.map(function(x){return'<option value="'+x.id+'"'+(V.near===x.id?' selected':'')+'>'+esc(x.name+'('+(x.place||'GPS')+')')+'</option>'}).join('')+'<option value="town"'+(V.near==='town'?' selected':'')+'>町の名前を入れる</option></select></label>'+
 (V.near==='town'?'<label class="f">町や駅の名前<input id="town" value="'+esc(V.town)+'" maxlength="80" autocomplete="off" placeholder="例: 旭川駅"></label>':'')+
 (V.near==='here'?'<p class="sub" id="posmsg">'+esc(V.pos&&!freshPos()&&!V.asking&&!V.noPos?'':V.posMsg)+'</p>'+(freshPos()?'':btn('pos','いまの場所を調べる','wide')):'')+'<label class="chk"><input type="checkbox" id="park"'+(S.park?' checked':'')+'>駐車場ありで探す</label>'}
function freshPos(){return V.pos&&Date.now()-V.pos.t<7*60000?V.pos:null}
var LI={'ラーメン':'🍜','定食':'🍚','そば・うどん':'🥢','カレー':'🍛','海鮮・寿司':'🍣','焼肉':'🥩','弁当':'🍱','コンビニ':'🏪','居酒屋':'🏮','カフェ':'☕','ビジネスホテル':'🏢','素泊まり':'🛏️','旅館':'♨️','民宿':'🏡','カプセルホテル':'💤','ホテル全部':'🏨'};
function links(a){return'<div class="links">'+a.map(function(x){return'<a class="b" target="_blank" rel="noopener"'+(LI[x[0]]?' data-ic="'+LI[x[0]]+'"':'')+' data-q="'+x[1]+'" href="'+esc(link(x[1]))+'">'+x[0]+'</a>'}).join('')+'</div>'}
function link(q){var o={park:S.park&&q!=='コンビニ'};if(V.near==='town')o.place=C.str(V.town,80);else if(V.near!=='here'){var x=C.site(S,V.near);if(x&&x.geo)o.pos=x.geo;else o.place=x?x.place:''}else o.pos=freshPos();return C.mapUrl(q,o)}
function relink(){document.querySelectorAll('a[data-q]').forEach(function(a){a.href=link(a.getAttribute('data-q'))})}
/* GPSで場所を入れる */
function askGeo(ok,ng){if(!navigator.geolocation)return ng('このスマホでは場所が分かりません。');
 navigator.geolocation.getCurrentPosition(function(p){gpsUsed(true);ok({la:p.coords.latitude,lo:p.coords.longitude},p.coords.accuracy>1000)},function(e){ng(e&&e.code===1?'場所の利用が許可されていません。スマホの設定で位置情報を許可してください。':'場所が分かりませんでした。空の見える所で、もう一度押してください。')},{enableHighAccuracy:true,timeout:15000,maximumAge:30000})}
function geoBox(){var x=V.form;return(x.geo?'<p role="status"><strong>✓ GPSで場所を入れました</strong>'+(x.rough?'<br>だいたいの場所です。':'')+'</p><div class="row">'+btn('geoform','📍 ここに入れ直す(GPS)')+btn('geooff','場所をはずす')+'</div>':btn('geoform','📍 ここを現場にする(GPS)','main wide'))+(x.geoMsg?'<p role="status">'+esc(x.geoMsg)+'</p>':'')}
function geoShow(f){if(V.tab==='form'&&V.form===f&&$('geobox'))$('geobox').innerHTML=geoBox()}
/* 場所を調べている間に場所を変えていたら、遅れて来た返事は使わない */
function spotKey(x){return x?JSON.stringify([x.place,x.geo]):''}
function geoSave(id,g,rough,was){if(!dirty)S=load();if(spotKey(C.site(S,id))!==was)return;if(V.tab==='form'&&V.form&&V.form.id===id&&!($('f-place')&&$('f-place').value)){V.form.geo=g;V.form.rough=rough;geoShow(V.form)}var r=change(function(s){return C.editSite(s,id,{geo:g})});if(!r)return;wxForget(id);if(V.tab!=='form'&&!typing())draw();toast(rough?'場所を入れました(だいたいの場所です)。':'場所を入れました。')}
/* 最初の1回はボタンで。一度使えたら、次からは自動で調べる */
function gpsUsed(on){try{if(on)localStorage.setItem(K+'_gps','1');return localStorage.getItem(K+'_gps')==='1'}catch(e){return false}}
function autoPos(){if(gpsUsed()&&(V.tab==='hotel'||V.tab==='food')&&V.near==='here'&&!freshPos()&&!V.asking&&!V.noPos&&!typing())getPos()}
function getPos(){if(!navigator.geolocation){V.posMsg='場所を調べられません。町の名前で探してください。';return draw()}V.posMsg='調べています…';V.asking=true;draw();
 navigator.geolocation.getCurrentPosition(function(p){V.pos={la:p.coords.latitude,lo:p.coords.longitude,t:Date.now()};V.posMsg='いまの場所が分かりました。';V.noPos=false;gpsUsed(true);after()},function(e){V.noPos=e.code===1;V.posMsg=e.code===1?'場所の利用が許可されていません。町の名前でも探せます。':'場所が分かりませんでした。町の名前でも探せます。';after()},{timeout:10000,maximumAge:60000});
 function after(){V.asking=false;if((V.tab==='hotel'||V.tab==='food')&&V.near==='here'&&!typing())draw()}}
function typing(){var e=document.activeElement;return!!(e&&/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)&&e.type!=='checkbox'&&e.type!=='file')}
var NAV=[['home','ホーム','🏠'],['items','持ち物','🧰'],['hotel','ホテル','🏨'],['food','ご飯','🍚'],['study','資格','📖']];
function place(){return V.tab==='form'?V.form:V.tab+' '+(V.tab==='items'||V.tab==='home'?V.site:'')}
function hold(){var m=$('main');return{i:Array.from(m.querySelectorAll('form[data-f] input')).filter(function(e){return e.id&&(e.type==='checkbox'?e.checked!==e.defaultChecked:e.value!==e.defaultValue)}).map(function(e){return[e.id,e.value,e.checked]}),o:Array.from(m.querySelectorAll('details[data-o]')).filter(function(e){return e.open}).map(function(e){return e.dataset.o})}}
function unhold(h){h.i.forEach(function(x){var e=$(x[0]);if(!e)return;if(e.type==='checkbox')e.checked=x[2];else e.value=x[1]});$('main').querySelectorAll('details[data-o]').forEach(function(e){if(h.o.indexOf(e.dataset.o)>=0)e.open=true})}
function back(e){if(e.state&&e.state.deep)return;if(V.quiz)A.qend();else if(V.ok)A.okclose();else if(V.pick==='see')A.pickopen();else if(V.pick&&V.fresh&&!pick().items.length)go('home');else if(V.pick)A.pickclose();else if(V.guide)A.gend();else if(V.tab==='form')go(V.form&&V.form.from!=='form'?V.form.from:'home');else if(V.tab!=='home')go('home')}
function draw(top){if(seenDay&&seenDay!==today()){if(!V.pick)V.site='';V.guide=null}seenDay=today();var a=document.activeElement,f=a&&a.id&&a.id!=='main'?a.id:'';if(V.tab==='home'||V.tab==='items'){var wxs=C.site(S,V.tab==='items'?V.site:'')||order()[0];if(wxs&&(!wxs.date||wxs.date>=today()))wxGet(wxs)}
 var old=hold();$('main').innerHTML=P[V.tab]();var key=place();if(old&&drawn===key)unhold(old);drawn=key;if(top)shown=Date.now();
 if(V.tab!=='home'&&!(history.state&&history.state.deep))try{history.pushState({deep:1},'')}catch(e){}
 $('nav').innerHTML=NAV.map(function(n){var on=n[0]===V.tab||(n[0]==='home'&&(V.tab==='form'||V.tab==='set'||V.tab==='fb'));return'<button type="button" data-a="go" data-v="'+n[0]+'"'+(on?' aria-current="page"':'')+'><span class="ic" aria-hidden="true">'+n[2]+'</span>'+n[1]+'</button>'}).join('');
 if(top){window.scrollTo(0,0);$('main').focus({preventScroll:true})}else if(f&&$(f))$(f).focus({preventScroll:true});away()}
/* 絵を押しただけで、何も選ばずに離れた現場は残さない */
function go(t){var fr=V.fresh;if(fr){V.fresh='';var fx=C.site(S,fr);if(fx&&!fx.items.length)change(function(s){s.sites=s.sites.filter(function(q){return q.id!==fr||q.items.length})})}if(V.tab==='form'&&V.form&&!V.form.id&&$('f-name'))V.draft=read();if(!undo)$('toast').innerHTML='';V.tab=t;V.edit=false;V.quiz=null;V.pick=false;V.fresh='';V.old=0;V.guide=null;V.ok='';draw(true);autoPos()}
function trBox(x,k,t){return'<label class="chk"><input type="checkbox" id="f-'+k+'"'+(x.trades.indexOf(k)>=0?' checked':'')+'><span data-ic="'+IC[k]+'">'+t+'</span></label>'}
function days(){var v=$('f-date').value;document.querySelectorAll('[data-a=dset]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===v)})}
function read(){return{geo:V.form.geo||null,name:$('f-name').value,date:$('f-date').value,place:$('f-place').value,trades:Object.keys(C.TR).filter(function(k){return $('f-'+k).checked})}}
function openForm(x){var f=V.draft||{name:'',date:C.shift(today(),1),place:'',geo:null,trades:[]};V.form=x?{id:x.id,name:x.name,date:x.date,place:x.place,geo:x.geo,trades:x.trades.slice(),from:V.tab}:{id:'',name:f.name,date:f.date,place:f.place,geo:f.geo,trades:f.trades,from:V.tab};go('form')}
function snap(t,f){var b;change(function(s){b=C.dump(s);f(s)});var mark=C.dump(S);toast(t,function(){if(!dirty)S=load();if(C.dump(S)!==mark){toast('そのあとに別の変更があったので、戻せませんでした。');return}S=C.parse(b);save()})}
var A={
guide:function(d){gStart(d.s,'out')},guideback:function(d){gStart(d.s,'back')},gend:function(){V.guide=null;draw(true)},gagain:function(){V.guide.skip={};draw(true)},
gyes:function(d){var g=V.guide;if(!g)return;change(function(s){var i=C.item(s,d.s,d.i);if(i&&!i[g.l])C.toggle(s,d.s,d.i,g.l,today())});g.h.push(d.i);var x=C.site(S,d.s);if(g.l==='out'&&x&&C.progress(x,'out').done){V.guide=null;V.ok=d.s}draw(true)},
gskip:function(d){V.guide.skip[d.i]=1;V.guide.h.push(d.i);draw(true)},
gno:function(d){var i=C.item(S,d.s,d.i);if(!i)return draw();snap('「'+i.name+'」を今日のリストから外しました。',function(s){C.removeItem(s,d.s,d.i)});var x=C.site(S,d.s);if(x&&C.progress(x,'out').done){V.guide=null;V.ok=d.s}draw(true)},
gprev:function(){var g=V.guide,i=g.h.pop();delete g.skip[i];change(function(s){var q=C.item(s,V.site,i);if(q&&q[g.l])C.toggle(s,V.site,i,g.l,today());var x=C.site(s,V.site),n=x?x.items.indexOf(q):-1;g.top=n<0?'':i});draw(true)},
allback:function(d){snap('全部持って帰った印を付けました。',function(s){C.allBack(s,d.s)});draw()},
addmore:function(d){pickStart(d.s,true)},
dset:function(d){$('f-date').value=d.v;days()},
copysite:function(d){var x,o=C.site(S,d.s),t=$('f-date')&&$('f-date').value||C.shift(today(),1);if(!o)return draw();V.form=V.draft=null;snap('「'+o.name+'」を '+dstr(t)+' に入れました。',function(s){x=C.copySite(s,d.s,t)});if(wxTown[d.s]){wxTown[x.id]=wxTown[d.s];putS(WK,JSON.stringify(wxTown))}pickStart(x.id,'see')},
staysame:function(d){var t=S.stays.find(function(q){return q.id===d.s});if(!t)return draw();if(S.stays.some(function(q){return q.date===today()&&C.same(q.name,t.name)}))return toast('今日の分は、もう記録してあります。');snap('「'+t.name+'」を今日の分に記録しました。',function(s){s.stays.push({id:C.id(),name:t.name,date:today(),price:t.price})});draw()},
remics:function(){putS(EK,'1');file('毎日の合図.ics','text/calendar',C.dailyIcs(today(),[[17,'帰りの確認(あつしの脳)'],[20,'明日の持ち物(あつしの脳)']]))},
voice:function(d){var R=window.SpeechRecognition||window.webkitSpeechRecognition,r,no='声を聞き取れませんでした。キーボードのマイクでも入れられます。',got=false;if(!R||V.hear)return;try{r=new R();r.lang='ja-JP';r.maxAlternatives=1;r.onresult=function(e){got=true;var l=C.heard(S,e.results[0][0].transcript),a=[],why='';if(!l.length)return toast(no);var x=C.site(S,d.s);if(x&&l.every(function(q){return C.has(x.items,q.name)}))return toast('「'+l.map(function(q){return q.name}).join('、')+'」は、もうリストに入っています。');snap('',function(s){l.forEach(function(q){var z=C.addItem(s,d.s,q.name,q.kind,false);if(z==='ok')a.push(q.name);else why=z})});if(a.length){var u=undo;toast('「'+a.join('、')+'」を足しました。',u)}else toast('足せませんでした。');if(!typing())draw()};r.onerror=function(){got=true;toast(no)};r.onend=function(){V.hear=false;if(!got)toast(no)};V.hear=true;toast('どうぞ。いくつ言ってもよいです。');r.start()}catch(e){V.hear=false;toast(no)}},
go:function(d){go(d.v)},new:function(){openForm()},start:function(d){if(d.k!=='course'&&d.k!=='trip'){var n={name:'',date:C.shift(today(),1),place:'',geo:null,trades:[d.k]},x;n.name=C.autoName(n);x=S.sites.find(function(q){return q.date===n.date&&q.name===n.name&&q.trades.join()===d.k&&q.items.length});if(x){V.draft=null;pickStart(x.id,true);return toast('明日の'+C.TR[d.k]+'に足します。')}change(function(s){x=C.addSite(s,n,true)});V.draft=null;pickStart(x.id,true);V.fresh=x.id;return draw(true)}V.draft={name:'',date:C.shift(today(),1),place:'',geo:null,trades:[d.k]};openForm()},cancel:function(){var t=V.form&&V.form.from!=='form'?V.form.from:'home';V.form=V.draft=null;go(t)},
openback:function(d){V.site=d.s;V.leg='back';go('items')},keep:function(d){change(function(s){C.keep(s,d.s,today())});draw()},again:function(d){snap('明日の分にしました。印は全部はずれています。',function(s){C.again(s,d.s,C.shift(today(),1))});V.leg='out';draw(true)},
open:function(d){V.site=d.s;V.leg='out';go('items')},editsite:function(d){var x=C.site(S,d.s);if(x)openForm(x)},
delsite:function(d){snap('現場を消しました。',function(s){s.sites=s.sites.filter(function(x){return x.id!==d.s})});go('home')},
leg:function(d){V.leg=d.v;V.edit=false;draw()},edit:function(){V.edit=!V.edit;draw()},
tog:function(d,e){var n=Date.now();if(quick(lastTap)&&A.last===d.i)return;lastTap=n;A.last=d.i;change(function(s){C.toggle(s,d.s,d.i,V.leg,today())});var x=C.site(S,d.s);V.ok=V.leg==='out'&&x&&C.progress(x,'out').done?d.s:'';draw()},okclose:function(){V.ok='';draw()},
fbkind:function(d){fb.kind=d.v;draw()},fbsend:fbSend,
gas:function(){var on=!gasOn();putS(GK,on?'1':'0');if(on)gasStart();else gasStop();draw()},gasok:function(){$('gas').hidden=true},
quiz:function(d){qStart(d.v)},qend:function(){qSave();V.quiz=null;draw(true)},qagain:function(){var z=V.quiz;qStart(z.k,qNg(z))},
ans:function(d){var z=V.quiz;if(!z||z.m||z.n>=z.l.length)return;var q=z.l[z.n],r=rec(),v=d.v==='1';z.a[z.n]=v;r[q[0]]=v===q[1]?1:0;putJ(RK,r);var lp=getJ(LK)||{};lp[q[0]]=1;putJ(LK,lp);z.n++;qSave();draw(true)},
qtest:function(){var l=V.quiz.l,k=V.quiz.k;V.st='q';qStart(k,l)},qprev:function(){var z=V.quiz;if(z&&z.n>0&&z.n<z.l.length){z.n--;qSave();draw(true)}},
qnext:function(){var z=V.quiz;if(z&&z.m){if(z.n<z.l.length){var lp=getJ(ML)||{};lp[z.l[z.n][0]]=1;putJ(ML,lp);z.n++;qSave();draw(true)}}},
sttab:function(d){V.st=d.v;draw(true)},pttab:function(d){pastSet(function(y){y.p=d.v})},pgrade:function(d){pastSet(function(y,c){y.g[c.p]=+d.v})},
ydone:function(d){pastSet(function(y){y.done[d.v]=1});toast('終わった印を付けました。',function(){pastSet(function(y){delete y.done[d.v]})})},yagain:function(){pastSet(function(y,c){c.l.forEach(function(x){delete y.done[x.id]})})},
size:function(d){try{localStorage.setItem(SK,d.v)}catch(e){}document.body.dataset.size=d.v;draw()},
totoday:function(d){snap('今日の分にしました。',function(s){C.editSite(s,d.s,{date:today()})});draw(true)},
sday:function(d){if(d.v<today()){draw();return toast('過ぎた日は選べません。')}change(function(s){C.editSite(s,d.s,{date:d.v})});draw()},
oldmore:function(){V.old=(V.old||10)+30;draw()},
pickopen:function(){V.pick=true;V.edit=false;draw(true)},pickclose:function(){V.pick=false;draw(true)},
jump:function(d){var e=$('pk-'+d.k);if(e)e.scrollIntoView({block:'start'})},
picksee:function(){var x=pick();if(!x)return go('home');if(!x.items.length)return toast('持って行く物を押してください。');V.pick='see';draw(true)},
pickok:function(){var x=pick();go('home');toast((x?dstr(x.date).split(' ')[0]+'の「'+x.name+'」に入れました。':'覚えました。')+'積む時に「車に積む」を押してください。')},
pickclear:function(d){snap('選んだ物を外しました。',function(s){C.clearPick(s,d.s)});draw(true)},
pickit:function(d){var n=Date.now();if(quick(lastTap)&&A.last===d.n)return;lastTap=n;A.last=d.n;var r=change(function(s){var x=C.site(s,d.s);if(!x)return'gone';var i=x.items.find(function(q){return C.same(q.name,d.n)});if(!i)return C.addItem(s,d.s,d.n,d.k,false);if(i.out||i.missed)return'keep';C.removeItem(s,d.s,i.id)});draw();if(r==='keep')toast('印が付いた物は外せません。リストで印をはずしてください。');if(r==='full')toast('1つの現場に入れられるのは500個までです。')},
wxget:function(d){var x=C.site(S,d.s);if(!x)return;wxGet(x,true);draw()},
miss:function(d){var n=Date.now();if(quick(lastTap)&&A.last===d.i)return;lastTap=n;A.last=d.i;var i=change(function(s){return C.toggleMissed(s,d.s,d.i)});draw();if(i)toast(i.missed?'記録しました。次の現場で一番上に出します。':'忘れた物の記録を取り消しました。')},
up:function(d){change(function(s){C.move(s,d.s,d.i,-1)});draw()},down:function(d){change(function(s){C.move(s,d.s,d.i,1)});draw()},
del:function(d){var i=C.item(S,d.s,d.i);if(!i)return draw();snap((i.out?'':'まだ積んでいない')+'「'+i.name+'」を消しました。',function(s){C.removeItem(s,d.s,d.i)});draw()},
reset:function(d){snap('印を全部はずしました。',function(s){C.reset(s,d.s)});draw()},
next:function(){var e=document.querySelector('.ck[aria-checked=false]');if(e){e.scrollIntoView({block:'center'});e.focus({preventScroll:true})}},
undo:function(){var u=undo;undo=null;$('toast').innerHTML='';if(u){u();draw()}},
pos:getPos,
geoform:function(){var f=V.form,n=f.ask=(f.ask||0)+1;f.geoMsg='場所を調べています…';geoShow(f);askGeo(function(g,r){if(f.ask!==n)return;if(f.saved)return geoSave(f.saved,g,r,f.savedSpot);if(V.form!==f)return;f.geo=g;if($('f-place'))$('f-place').value='';f.rough=r;f.geoMsg='';geoShow(f)},function(m){if(f.ask!==n)return;if(f.saved)return toast(m);f.geoMsg=m;geoShow(f)})},
geooff:function(){V.form.ask=(V.form.ask||0)+1;V.form.geo=null;V.form.geoMsg='';geoShow(V.form)},
geohere:function(d){var was=spotKey(C.site(S,d.s));toast('場所を調べています…');askGeo(function(g,r){geoSave(d.s,g,r,was)},toast)},
ics:function(d){var x=C.site(S,d.s);if(x&&x.date)file('持ち物の確認.ics','text/calendar',C.ics(x))},
export:function(){file('あつしの脳_'+today()+'.json','application/json',C.dump(S));toast('控えを書き出しました。ファイルがあるか確かめてください。')},
exbroken:function(){var b=broken();if(b)file('読めなかった記録_'+today()+'.txt','text/plain',b)},
unmiss:function(d){snap('記録を消しました。',function(s){s.missed=s.missed.filter(function(m){return m.name!==d.n})});draw()},
delbase:function(d){V.open=d.k;snap('「'+d.n+'」を消しました。',function(s){s.base[d.k]=s.base[d.k].filter(function(b){return b.name!==d.n})});draw()},
delstay:function(d){snap('泊まった記録を消しました。',function(s){s.stays=s.stays.filter(function(t){return t.id!==d.s})});draw()}
};
function file(n,t,c){var a=document.createElement('a'),u=URL.createObjectURL(new Blob([c],{type:t+';charset=utf-8'}));a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}
var F={
site:function(){var x=V.form,d;if(!x||!$('f-name'))return;d=read();
 if(!C.str(d.name,60))d.name=C.autoName(d);
 V.form=V.draft=null;var was=x.id&&C.site(S,x.id),at=was&&JSON.stringify([was.place,was.geo]);var r=change(function(s){return x.id?C.editSite(s,x.id,d):C.addSite(s,d,C.bases(C.trades(d.trades))[0]==='common')});if(!r){go('home');return toast('この現場は、もう消されています。')}if(at&&at!==JSON.stringify([r.place,r.geo]))wxForget(r.id);if(x.geoMsg){x.saved=r.id;x.savedSpot=spotKey(r)}if(!x.id)return r.ask?pickStart(r.id,true):gStart(r.id,'out');V.site=r.id;V.leg='out';go('items')},
item:function(d,form){var l=C.heard(S,$('n-name').value);if(l.length>1&&l.every(function(q){return C.known(S,q.name)}))return addAll(d.s,l,form);var kn=C.known(S,$('n-name').value),n=kn?kn.name:$('n-name').value,k=kn?kn.kind:$('n-mat').checked?'material':'tool',b=$('n-base').checked,r=change(function(s){return C.addItem(s,d.s,n,k,b)});
 if(r==='ok'){form.reset();draw();var nd=$('n-name').closest('details');if(nd)nd.open=true;$('n-name').focus({preventScroll:true})}toast({ok:'「'+C.str(n,60)+'」を足しました。',dup:'もうリストに入っています。',empty:'物の名前を入れてください。',full:'1つの現場に入れられるのは500個までです。',gone:'この現場は、もう消されています。'}[r])},
base:function(d,form){var k=d.k,n=C.str($('b-'+k).value,60),m=$('bm-'+k).checked;if(!n)return toast('物の名前を入れてください。');if(C.has(S.base[k],n))return toast('もうリストに入っています。');if(S.base[k].length>=500)return toast('基本リストに入れられるのは500個までです。');V.open=k;change(function(s){if(s.base[k].length<500&&!C.has(s.base[k],n))s.base[k].push({name:n,kind:m?'material':'tool'})});form.reset();draw();toast('「'+n+'」を足しました。')},
stay:function(d,form){var n=C.str($('t-name').value,60),raw=$('t-price').value.trim(),p=C.price(raw);if(!n)return toast('ホテルの名前を入れてください。');if(raw&&!p)return toast('金額は数字で入れてください。');var t={id:C.id(),name:n,date:C.date($('t-date').value),price:p};change(function(s){s.stays.push(t)});form.reset();draw();toast('泊まった記録を残しました。')}
};
/* 画面が変わった直後の2度押しは、下に来た別のボタンに当てない */
var ONCE={qtest:1,qprev:1,quiz:1,ans:1,qnext:1,qagain:1,ydone:1,yagain:1};
function twice(e,b){var p=tapXY,q=e.detail>0?[e.clientX,e.clientY]:null;tapXY=q;return quick(shown)&&!!(b&&ONCE[b.dataset.a]||p&&q&&Math.abs(p[0]-q[0])<40&&Math.abs(p[1]-q[1])<40)}
window.addEventListener('popstate',back);
document.addEventListener('click',function(e){if(twice(e,e.target.closest('[data-a]'))&&!e.target.closest('nav')){e.preventDefault();return}if(e.target.closest('[data-rem]'))putS(EK,'1');var l=e.target.closest('a[data-q]');if(l){l.href=link(l.getAttribute('data-q'));return}var b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b.dataset,e)});
document.addEventListener('submit',function(e){e.preventDefault();var f=e.target.dataset.f;if(F[f])F[f](e.target.dataset,e.target)});
document.addEventListener('input',function(e){if(e.target.id==='fb-text'){fb.text=e.target.value}else if(e.target.id==='f-place'){var f=V.form;if(e.target.value&&(f.geo||f.geoMsg)){f.ask=(f.ask||0)+1;f.geo=null;f.geoMsg='町の名前のほうを使います。';geoShow(f)}}else if(e.target.id==='town'){V.town=e.target.value;relink()}});
document.addEventListener('change',function(e){var t=e.target;if(t.id==='f-date')days();else if(t.id==='s-date'){if(C.date(t.value))A.sday({s:t.dataset.s,v:t.value});t.blur()}else if(t.id==='wxtown'){var id=t.dataset.s;wxTown[id]=t.value;try{localStorage.setItem(WK,JSON.stringify(wxTown))}catch(x){}draw()}else if(t.id==='pwork'){pastSet(function(y,c){y.w[c.p]=t.value})}else if(t.id==='near'){V.near=t.value;draw();t.blur();if($('near'))$('near').blur();autoPos()}else if(t.id==='park'){var v=t.checked;change(function(s){s.park=v});relink()}else if(t.id==='file'&&t.files[0]){var r=new FileReader();r.onload=function(){var n;try{n=C.parse(String(r.result))}catch(x){toast('このファイルは読み込めません。今の記録はそのままです。');t.value='';return}snap('読み込みました(現場'+n.sites.length+'件)。',function(){S=n});draw()};r.onerror=function(){toast('ファイルを開けませんでした。')};r.readAsText(t.files[0])}});
document.addEventListener('toggle',function(e){if(e.target.dataset&&e.target.dataset.t==='stay')V.stay=e.target.open;var k=e.target.dataset&&e.target.dataset.k;if(k){if(e.target.open)V.open=k;else if(V.open===k)V.open=''}},true);
window.addEventListener('storage',function(e){if((e.key===K||e.key===null)&&!dirty){S=load();if(V.tab!=='form'&&!typing())draw()}});
function wake(){if(document.visibilityState!=='visible')return;if(!dirty)S=load();if(V.tab!=='form'&&!typing())draw();autoPos()}
document.addEventListener('visibilitychange',wake);setInterval(function(){if(seenDay!==today())wake()},20000);
document.body.dataset.size=sizeNow();
S=load();draw();if(gasOn())gasStart();
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})}catch(e){}
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(function(){});
})();
