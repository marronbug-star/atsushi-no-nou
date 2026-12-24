/* あつしの脳: 画面と保存 */
(function(){
'use strict';
var C=window.Core,K='atsushi_v1',$=function(i){return document.getElementById(i)};
var S,dirty=false,V={tab:'home',site:'',leg:'out',edit:false,near:'here',town:'',pos:null,posMsg:'',form:null},undo=null,tt=0,lastTap=0,seenDay='';
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function dstr(v){if(!v)return'日付なし';var t=today(),p=v.split('-'),w='日月火水木金土'[new Date(v+'T00:00:00Z').getUTCDay()],s=(p[0]===t.slice(0,4)?'':p[0]+'年')+(+p[1])+'月'+(+p[2])+'日('+w+')';return v===t?'今日 '+s:v===C.shift(t,1)?'明日 '+s:v===C.shift(t,-1)?'昨日 '+s:s}
function yen(n){return n.toLocaleString('ja-JP')+'円'}
/* 保存 */
function warn(t){$('warn').textContent=t;$('warn').hidden=!t}
function load(){var t;try{t=localStorage.getItem(K)}catch(e){warn('このブラウザでは記録を残せません。閉じると消えます。');dirty=true;return S||C.fresh()}
 if(!t)return C.fresh();
 try{return C.parse(t)}catch(e){try{localStorage.setItem(K+'_broken',t)}catch(x){}toast('記録が読めませんでした。元の中身は別に残してあります。');return C.fresh()}}
function save(){try{localStorage.setItem(K,C.dump(S));dirty=false;warn('')}catch(e){dirty=true;warn('保存できていません。アプリを閉じる前に、設定の「書き出す」で控えを取ってください。')}}
/* ほかの画面で変えた分を消さないよう、毎回、最新を読んでから変える */
function change(f){if(!dirty)S=load();var r=f(S);save();return r}
function toast(t,back){clearTimeout(tt);undo=back||null;$('toast').innerHTML='<div><span>'+esc(t)+'</span>'+(back?'<button data-a="undo">元に戻す</button>':'')+'</div>';tt=setTimeout(function(){$('toast').innerHTML='';undo=null},back?9000:4500)}
/* 部品 */
function btn(a,t,c,x){return'<button type="button" class="b '+(c||'')+'" data-a="'+a+'" '+(x||'')+'>'+t+'</button>'}
function sid(i){return'data-s="'+i+'"'}
function pick(){var l=C.sorted(S,today()),x=C.site(S,V.site)||l[0];V.site=x?x.id:'';return x}
function board(x,act){var p=C.progress(x,'out');return'<section class="board"><dl><dt>現場</dt><dd>'+esc(x.name)+'</dd><dt>日付</dt><dd>'+dstr(x.date)+'</dd><dt>工種</dt><dd>'+(x.trades.map(function(t){return C.TR[t]}).join('・')||'選んでいません')+'</dd><dt>場所</dt><dd>'+(esc(x.place)||'入れていません')+'</dd></dl>'+
 (p.total?p.done?'<div class="count ok">全部積みました</div>':'<div class="count">まだ積んでいない物<b>'+p.left+'</b>個</div>':'<div class="count">持ち物がありません</div>')+(act?'<div class="act row">'+btn('open','持ち物を確認する','',sid(x.id))+(x.items.some(function(i){return i.out&&i.kind==='tool'})?btn('openback','帰りの確認をする','',sid(x.id)):'')+'</div>':'')+'</section>'}
function staleNote(x){var o=C.stale(x,today());return o?'<div class="note"><strong>この印は '+dstr(o)+' に付けたものです。</strong><p>別の日の分なら、はずしてから確認してください。</p>'+'<div class="row">'+btn('reset','印を全部はずす','',sid(x.id))+btn('keep','このままでよい','',sid(x.id))+'</div></div>':''}
/* 画面 */
var P={
home:function(){var l=C.sorted(S,today()),h='<div class="top"><h1>あつしの脳</h1>'+btn('go','設定','','data-v="set"')+'</div>';
 if(!l.length)return h+'<section class="board"><div class="count ok">最初の現場を入れましょう</div><div class="act"><p>工事の種類を選ぶと、持ち物のリストが自動で入ります。</p>'+btn('new','現場を入れる','wide')+'</div></section>';
 h+=board(l[0],true)+staleNote(l[0])+btn('new','現場を入れる','main wide');
 function card(x){var p=C.progress(x,'out'),past=x.date&&x.date<today();return'<button type="button" class="small '+(past?'past':'')+'" data-a="open" '+sid(x.id)+'><span><strong>'+esc(x.name)+'</strong><br><span class="sub">'+dstr(x.date)+'</span></span><span class="n">'+(!p.total?'物なし':p.done?'積込み済み':'残り'+p.left+'個')+'</span></button>'}
 var r=l.slice(1),old=r.filter(function(x){return x.date&&x.date<today()});r=r.filter(function(x){return old.indexOf(x)<0});
 if(r.length)h+='<h2>ほかの現場</h2>'+r.map(card).join('');if(old.length)h+='<details class="old"><summary class="b wide">終わった現場('+old.length+'件)</summary>'+old.map(card).join('')+'</details>';
 return h},
form:function(){var x=V.form;return'<h1>'+(x.id?'現場を直す':'現場を入れる')+'</h1><form data-f="site"><label class="f">現場の名前<input id="f-name" value="'+esc(x.name)+'" maxlength="60" autocomplete="off" placeholder="例: 山田マンション"></label><label class="f">日付<input id="f-date" type="date" value="'+x.date+'"></label><label class="f">場所<input id="f-place" value="'+esc(x.place)+'" maxlength="80" autocomplete="off" placeholder="例: 札幌市中央区"></label><p class="sub">場所を入れると、近くのホテルとご飯を探せます。</p><fieldset><legend>工事の種類(いくつでも)</legend>'+Object.keys(C.TR).map(function(k){return'<label class="chk"><input type="checkbox" id="f-'+k+'"'+(x.trades.indexOf(k)>=0?' checked':'')+'>'+C.TR[k]+'</label>'}).join('')+'</fieldset><div class="row"><button class="b main">'+(x.id?'保存する':'リストを作る')+'</button>'+btn('cancel','やめる')+'</div></form>'+(x.id?'<h2>この現場を消す</h2>'+btn('delsite','現場を消す','red wide',sid(x.id)):'')},
items:function(){var x=pick();if(!x)return'<h1>持ち物</h1><p>先に現場を入れてください。</p>'+btn('new','現場を入れる','main wide');
 var w=V.leg,p=C.progress(x,w),l=w==='out'?x.items:x.items.filter(function(i){return i.kind==='tool'&&i.out}),rest=w==='back'?x.items.filter(function(i){return i.kind==='tool'&&!i.out}):[];
 var h='<div class="top"><div><h1>'+esc(x.name)+'</h1><span class="sub">'+dstr(x.date)+'</span></div>'+btn('editsite','直す','',sid(x.id))+'</div>'+staleNote(x)+
 '<div class="seg"><button data-a="leg" data-v="out" aria-pressed="'+(w==='out')+'">行き(積む)</button><button data-a="leg" data-v="back" aria-pressed="'+(w==='back')+'">帰り(持ち帰る)</button></div>';
 h+='<div class="bar"><strong>'+(!p.total?(w==='out'?'持ち物がありません':'積んだ道具がありません'):p.done?(w==='out'?'全部積みました':'置き忘れなし'):'残り '+p.left+' / '+p.total+'個')+'</strong>'+(p.left&&!V.edit?btn('next','次の残りへ'):'')+'</div>';
 if(w==='back')h+='<p class="sub">帰りは、行きで印を付けた道具だけを確認します。</p>';
 h+='<ul>'+l.map(function(i){var m=C.has(S.missed,i.name),on=i[w],d='data-i="'+i.id+'" '+sid(x.id);
  if(V.edit&&w==='out')return'<li class="it"><span class="edn">'+esc(i.name)+'</span><span class="ed"><button data-a="up" '+d+' aria-label="'+esc(i.name)+'を上へ">上へ</button><button data-a="down" '+d+' aria-label="'+esc(i.name)+'を下へ">下へ</button><button class="x" data-a="del" '+d+' aria-label="'+esc(i.name)+'を消す">消す</button></span></li>';
  return'<li class="it '+(m?'miss':'')+'"><button class="ck" id="c-'+i.id+'" role="checkbox" aria-checked="'+on+'" data-a="tog" '+d+'><i aria-hidden="true">✓</i><span><span class="nm">'+esc(i.name)+'</span>'+(i.missed?'<span class="tag m">忘れた物に記録しました</span>':m?'<span class="tag m">前に忘れた物</span>':'<span class="tag">'+(i.kind==='tool'?'道具':'材料')+'</span>')+'</span></button>'+(w==='out'?'<button class="mb" data-a="miss" '+d+' aria-pressed="'+i.missed+'" aria-label="'+esc(i.name)+'を忘れた">忘れた</button>':'')+'</li>'}).join('')+'</ul>';
 if(rest.length)h+='<div class="note"><strong>行きで印がない道具</strong><p>'+rest.map(function(i){return esc(i.name)}).join('、')+'</p><p>持って来ていたら、「行き」で印を付けてください。</p></div>';
 if(w==='out'){h+='<form class="add" data-f="item" data-s="'+x.id+'"><h2>持ち物を足す</h2><input type="text" id="n-name" maxlength="60" autocomplete="off" aria-label="足す物の名前" placeholder="例: 投光器"><label class="chk"><input type="checkbox" id="n-mat">使い切る材料(帰りは確認しない)</label><label class="chk"><input type="checkbox" id="n-base">次の現場からも入れる</label><button class="b main wide">足す</button></form>'+
 '<div class="row gap">'+btn('edit',V.edit?'並べ替えを終わる':'並べ替え・消す')+btn('reset','印を全部はずす','',sid(x.id))+btn('again','明日も同じ現場','',sid(x.id))+'</div>';
 h+='<h2>前の日の夜8時に思い出す</h2>'+(x.date?'<div class="row"><a class="b" target="_blank" rel="noopener" href="'+esc(C.gcal(x))+'">Googleカレンダーに入れる</a>'+btn('ics','iPhoneのカレンダー用','',sid(x.id))+'</div>':'<p class="sub">現場に日付を入れると、カレンダーに予定を入れられます。</p>')}
 return h},
hotel:function(){return'<h1>ホテルを探す</h1>'+where()+links([['ビジネスホテル','ビジネスホテル'],['素泊まり','素泊まり 宿'],['旅館','旅館'],['民宿','民宿'],['カプセルホテル','カプセルホテル'],['ホテル全部','ホテル']])+'<p class="sub">空室と料金は、開いた地図で日付を入れて確かめてください。予約と支払いは、開いた先で行います。</p><h2>予約サイトを開く</h2><div class="links"><a class="b" target="_blank" rel="noopener" href="https://travel.rakuten.co.jp/">楽天トラベル</a><a class="b" target="_blank" rel="noopener" href="https://www.jalan.net/">じゃらん</a></div><h2>泊まった記録</h2>'+
 (S.stays.length?S.stays.slice().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0}).map(function(t){return'<div class="stay"><span><strong>'+esc(t.name)+'</strong><br><span class="sub">'+dstr(t.date)+' / '+(t.price?yen(t.price):'金額なし')+'</span></span>'+btn('delstay','消す','red',sid(t.id))+'</div>'}).join('')+'<p><strong>合計 '+yen(S.stays.reduce(function(a,t){return a+t.price},0))+'</strong></p>':'<p class="sub">泊まったホテルと金額を残しておくと、精算のときに見返せます。</p>')+
 '<form data-f="stay"><label class="f">ホテルの名前<input id="t-name" maxlength="60" autocomplete="off"></label><label class="f">泊まった日<input id="t-date" type="date" value="'+today()+'"></label><label class="f">金額(円)<input id="t-price" inputmode="numeric" maxlength="12" autocomplete="off"></label><button class="b main wide">記録する</button></form>'},
food:function(){return'<h1>ご飯を探す</h1>'+where()+links([['ラーメン','ラーメン'],['定食','定食'],['そば・うどん','そば うどん'],['カレー','カレー'],['海鮮・寿司','海鮮 寿司'],['焼肉','焼肉'],['弁当','弁当'],['コンビニ','コンビニ'],['居酒屋','居酒屋'],['カフェ','カフェ']])+'<p class="sub">営業時間は、開いた地図で確かめてください。</p>'},
set:function(){return'<div class="top"><h1>設定</h1>'+btn('go','戻る','','data-v="home"')+'</div><h2>記録の控え</h2><p>記録は、このスマホの中だけにあります。機種を変える前や、月に1回は控えを取ってください。</p><div class="row">'+btn('export','書き出す','main')+'<label class="b">読み込む<input id="file" type="file" accept=".json,application/json" style="position:absolute;width:1px;height:1px;opacity:0"></label></div><h2>忘れた物の記録</h2>'+
 (S.missed.length?'<ul>'+S.missed.slice().sort(function(a,b){return b.n-a.n}).map(function(m){return'<li class="it"><span class="edn">'+esc(m.name)+' '+m.n+'回</span><span class="ed"><button class="x" data-a="unmiss" data-n="'+esc(m.name)+'" aria-label="'+esc(m.name)+'の記録を消す">消す</button></span></li>'}).join('')+'</ul>':'<p class="sub">まだありません。</p>')+
 '<h2>基本リスト</h2><p class="sub">次に入れる現場から使われます。</p>'+C.KEYS.map(function(k){return'<details data-k="'+k+'"'+(V.open===k?' open':'')+'><summary class="b wide">'+(C.TR[k]||'共通')+'('+S.base[k].length+'個)</summary><ul>'+S.base[k].map(function(b){return'<li class="it"><span class="edn">'+esc(b.name)+'<span class="tag">'+(b.kind==='tool'?'道具':'材料')+'</span></span><span class="ed"><button class="x" data-a="delbase" data-k="'+k+'" data-n="'+esc(b.name)+'" aria-label="'+esc(b.name)+'を消す">消す</button></span></li>'}).join('')+'</ul><form class="add" data-f="base" data-k="'+k+'"><input type="text" id="b-'+k+'" maxlength="60" autocomplete="off" aria-label="足す物の名前" placeholder="足す物の名前"><label class="chk"><input type="checkbox" id="bm-'+k+'">使い切る材料</label><button class="b main wide">足す</button></form></details>'}).join('')}
};
function where(){var o=C.sorted(S,today()).filter(function(x){return x.place});if(V.near!=='here'&&V.near!=='town'&&!o.some(function(x){return x.id===V.near}))V.near='here';
 return'<label class="f">どこの近く?<select id="near"><option value="here">いまの場所</option>'+o.map(function(x){return'<option value="'+x.id+'"'+(V.near===x.id?' selected':'')+'>'+esc(x.name+'('+x.place+')')+'</option>'}).join('')+'<option value="town"'+(V.near==='town'?' selected':'')+'>町の名前を入れる</option></select></label>'+
 (V.near==='town'?'<label class="f">町や駅の名前<input id="town" value="'+esc(V.town)+'" maxlength="80" autocomplete="off" placeholder="例: 旭川駅"></label>':'')+
 (V.near==='here'?'<p class="sub" id="posmsg">'+esc(V.posMsg)+'</p>'+(freshPos()?'':btn('pos','いまの場所を調べる','wide')):'')+'<label class="chk"><input type="checkbox" id="park"'+(S.park?' checked':'')+'>駐車場ありで探す</label>'}
function freshPos(){return V.pos&&Date.now()-V.pos.t<7*60000?V.pos:null}
function links(a){return'<div class="links">'+a.map(function(x){return'<a class="b" target="_blank" rel="noopener" data-q="'+x[1]+'" href="'+esc(link(x[1]))+'">'+x[0]+'</a>'}).join('')+'</div>'}
function link(q){var o={park:S.park&&q!=='コンビニ'};if(V.near==='town')o.place=C.str(V.town,80);else if(V.near!=='here'){var x=C.site(S,V.near);o.place=x?x.place:''}else o.pos=freshPos();return C.mapUrl(q,o)}
function relink(){document.querySelectorAll('a[data-q]').forEach(function(a){a.href=link(a.getAttribute('data-q'))})}
function getPos(){if(!navigator.geolocation){V.posMsg='場所を調べられません。町の名前で探してください。';return draw()}V.posMsg='調べています…';draw();
 navigator.geolocation.getCurrentPosition(function(p){V.pos={la:p.coords.latitude,lo:p.coords.longitude,t:Date.now()};V.posMsg='いまの場所が分かりました。';after()},function(e){V.posMsg=e.code===1?'場所の利用が許可されていません。町の名前でも探せます。':'場所が分かりませんでした。町の名前でも探せます。';after()},{timeout:10000,maximumAge:60000});
 function after(){if((V.tab==='hotel'||V.tab==='food')&&V.near==='here'&&!typing())draw()}}
function typing(){var e=document.activeElement;return!!(e&&/^(INPUT|SELECT)$/.test(e.tagName)&&e.type!=='checkbox'&&e.type!=='file')}
var NAV=[['home','現場'],['items','持ち物'],['hotel','ホテル'],['food','ご飯']];
function draw(top){if(seenDay&&seenDay!==today())V.site='';seenDay=today();var a=document.activeElement,f=a&&a.id&&a.id!=='main'?a.id:'';$('main').innerHTML=P[V.tab]();
 $('nav').innerHTML=NAV.map(function(n){var on=n[0]===V.tab||(n[0]==='home'&&(V.tab==='form'||V.tab==='set'));return'<button type="button" data-a="go" data-v="'+n[0]+'"'+(on?' aria-current="page"':'')+'>'+n[1]+'</button>'}).join('');
 if(top){window.scrollTo(0,0);$('main').focus({preventScroll:true})}else if(f&&$(f))$(f).focus({preventScroll:true})}
function go(t){if(V.tab==='form'&&V.form&&!V.form.id&&$('f-name'))V.draft=read();if(!undo)$('toast').innerHTML='';V.tab=t;V.edit=false;draw(true)}
function read(){return{name:$('f-name').value,date:$('f-date').value,place:$('f-place').value,trades:Object.keys(C.TR).filter(function(k){return $('f-'+k).checked})}}
function openForm(x){var f=V.draft||{name:'',date:C.shift(today(),1),place:'',trades:[]};V.form=x?{id:x.id,name:x.name,date:x.date,place:x.place,trades:x.trades.slice(),from:V.tab}:{id:'',name:f.name,date:f.date,place:f.place,trades:f.trades,from:V.tab};go('form')}
function snap(t,f){var b;change(function(s){b=C.dump(s);f(s)});var mark=C.dump(S);toast(t,function(){if(!dirty)S=load();if(C.dump(S)!==mark){toast('そのあとに別の変更があったので、戻せませんでした。');return}S=C.parse(b);save()})}
var A={
go:function(d){go(d.v)},new:function(){openForm()},cancel:function(){var t=V.form&&V.form.from!=='form'?V.form.from:'home';V.form=V.draft=null;go(t)},
openback:function(d){V.site=d.s;V.leg='back';go('items')},keep:function(d){change(function(s){C.keep(s,d.s,today())});draw()},again:function(d){snap('明日の分にしました。印は全部はずれています。',function(s){C.again(s,d.s,C.shift(today(),1))});V.leg='out';draw(true)},
open:function(d){V.site=d.s;V.leg='out';go('items')},editsite:function(d){var x=C.site(S,d.s);if(x)openForm(x)},
delsite:function(d){snap('現場を消しました。',function(s){s.sites=s.sites.filter(function(x){return x.id!==d.s})});go('home')},
leg:function(d){V.leg=d.v;V.edit=false;draw()},edit:function(){V.edit=!V.edit;draw()},
tog:function(d,e){var n=Date.now();if(n-lastTap<350&&A.last===d.i)return;lastTap=n;A.last=d.i;change(function(s){C.toggle(s,d.s,d.i,V.leg,today())});draw()},
miss:function(d){var n=Date.now();if(n-lastTap<350&&A.last===d.i)return;lastTap=n;A.last=d.i;var i=change(function(s){return C.toggleMissed(s,d.s,d.i)});draw();if(i)toast(i.missed?'記録しました。次の現場で一番上に出します。':'忘れた物の記録を取り消しました。')},
up:function(d){change(function(s){C.move(s,d.s,d.i,-1)});draw()},down:function(d){change(function(s){C.move(s,d.s,d.i,1)});draw()},
del:function(d){var i=C.item(S,d.s,d.i);if(!i)return draw();snap('「'+i.name+'」を消しました。',function(s){C.removeItem(s,d.s,d.i)});draw()},
reset:function(d){snap('印を全部はずしました。',function(s){C.reset(s,d.s)});draw()},
next:function(){var e=document.querySelector('.ck[aria-checked=false]');if(e){e.scrollIntoView({block:'center'});e.focus({preventScroll:true})}},
undo:function(){var u=undo;undo=null;$('toast').innerHTML='';if(u){u();draw()}},
pos:getPos,
ics:function(d){var x=C.site(S,d.s);if(x&&x.date)file('持ち物の確認.ics','text/calendar',C.ics(x))},
export:function(){file('あつしの脳_'+today()+'.json','application/json',C.dump(S));toast('控えを書き出しました。ファイルがあるか確かめてください。')},
unmiss:function(d){snap('記録を消しました。',function(s){s.missed=s.missed.filter(function(m){return m.name!==d.n})});draw()},
delbase:function(d){V.open=d.k;snap('「'+d.n+'」を消しました。',function(s){s.base[d.k]=s.base[d.k].filter(function(b){return b.name!==d.n})});draw()},
delstay:function(d){snap('泊まった記録を消しました。',function(s){s.stays=s.stays.filter(function(t){return t.id!==d.s})});draw()}
};
function file(n,t,c){var a=document.createElement('a'),u=URL.createObjectURL(new Blob([c],{type:t+';charset=utf-8'}));a.href=u;a.download=n;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000)}
var F={
site:function(){var x=V.form,d;if(!x||!$('f-name'))return;d=read();
 if(!C.str(d.name,60)){toast('現場の名前を入れてください。');$('f-name').focus();return}
 V.form=V.draft=null;var r=change(function(s){return x.id?C.editSite(s,x.id,d):C.addSite(s,d)});if(!r){go('home');return toast('この現場は、もう消されています。')}V.site=r.id;V.leg='out';go('items')},
item:function(d){var n=$('n-name').value,k=$('n-mat').checked?'material':'tool',b=$('n-base').checked,r=change(function(s){return C.addItem(s,d.s,n,k,b)});
 if(r==='ok'){$('n-name').value='';draw();$('n-name').focus({preventScroll:true})}toast({ok:'「'+C.str(n,60)+'」を足しました。',dup:'もうリストに入っています。',empty:'物の名前を入れてください。',full:'1つの現場に入れられるのは500個までです。',gone:'この現場は、もう消されています。'}[r])},
base:function(d){var k=d.k,n=C.str($('b-'+k).value,60),m=$('bm-'+k).checked;if(!n)return toast('物の名前を入れてください。');if(C.has(S.base[k],n))return toast('もうリストに入っています。');V.open=k;change(function(s){if(s.base[k].length<500&&!C.has(s.base[k],n))s.base[k].push({name:n,kind:m?'material':'tool'})});$('b-'+k).value='';draw();toast('「'+n+'」を足しました。')},
stay:function(){var n=C.str($('t-name').value,60),raw=$('t-price').value.trim(),p=C.price(raw);if(!n)return toast('ホテルの名前を入れてください。');if(raw&&!p)return toast('金額は数字で入れてください。');var t={id:C.id(),name:n,date:C.date($('t-date').value),price:p};change(function(s){s.stays.push(t)});draw();toast('泊まった記録を残しました。')}
};
document.addEventListener('click',function(e){var l=e.target.closest('a[data-q]');if(l){l.href=link(l.getAttribute('data-q'));return}var b=e.target.closest('[data-a]');if(b&&!b.disabled&&A[b.dataset.a])A[b.dataset.a](b.dataset,e)});
document.addEventListener('submit',function(e){e.preventDefault();var f=e.target.dataset.f;if(F[f])F[f](e.target.dataset)});
document.addEventListener('input',function(e){if(e.target.id==='town'){V.town=e.target.value;relink()}});
document.addEventListener('change',function(e){var t=e.target;if(t.id==='near'){V.near=t.value;draw()}else if(t.id==='park'){var v=t.checked;change(function(s){s.park=v});relink()}else if(t.id==='file'&&t.files[0]){var r=new FileReader();r.onload=function(){var n;try{n=C.parse(String(r.result))}catch(x){toast('このファイルは読み込めません。今の記録はそのままです。');t.value='';return}snap('読み込みました(現場'+n.sites.length+'件)。',function(){S=n});draw()};r.onerror=function(){toast('ファイルを開けませんでした。')};r.readAsText(t.files[0])}});
document.addEventListener('toggle',function(e){var k=e.target.dataset&&e.target.dataset.k;if(k){if(e.target.open)V.open=k;else if(V.open===k)V.open=''}},true);
window.addEventListener('storage',function(e){if((e.key===K||e.key===null)&&!dirty){S=load();if(V.tab!=='form'&&!typing())draw()}});
function wake(){if(document.visibilityState!=='visible')return;if(!dirty)S=load();if(V.tab!=='form'&&!typing())draw()}
document.addEventListener('visibilitychange',wake);setInterval(function(){if(seenDay!==today())wake()},20000);
S=load();draw();
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})}catch(e){}
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(function(){});
})();
