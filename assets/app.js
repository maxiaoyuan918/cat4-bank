/* CAT4 分类题库 · 原生 JS 单页应用，file:// 直接打开可用 */
(function(){
'use strict';
var M = window.CAT4_META, IT = window.CAT4_ITEMS, VOC = window.CAT4_VOCAB,
    FL = window.CAT4_FOLDERS || [], FM = window.CAT4_FOLDERS_META || {};
if(!M || !IT || !VOC || !VOC.words){
  document.getElementById('app').innerHTML =
    '<div class="hero"><h1>题库数据未能载入</h1><p>页面已打开，但 <code>data/</code> 目录下的数据脚本没有执行成功。</p></div>'
    + '<div class="panel"><h3>可以这样解决</h3><ul>'
    + '<li>确认 <code>data/</code> 目录与 <code>index.html</code> 在同一层，且包含 folders.js、meta.js、items-AB/CD/EF/G.js、vocab.js 共 7 个文件。</li>'
    + '<li>如果是在线预览，请刷新一次；数据量约 4 MB，首次载入可能需要几秒。</li>'
    + '<li>也可以直接双击本地 <code>index.html</code> 用浏览器打开（完全离线可用）。</li>'
    + '</ul></div>';
  return;
}
var TIERS = ['A-B','C-D','E-F','G'];
var TDESC = {'A-B':'入门阶 · 基础词与直观关系','C-D':'进阶阶 · 学科词与抽象类比','E-F':'中高阶 · 近义辨析与情绪性格','G':'高阶 · 低频学术词与复杂逻辑'};
var MODORDER = ['FC','FM','NA','NS','FA','FR','VA','VC','PART1','PART2','PART3'];
var ALL = [];
TIERS.forEach(function(t){ (IT[t]||[]).forEach(function(x){ ALL.push(x); }); });
ALL.forEach(function(x,i){
  x._gi = i+1;
  x._s = [x.stem,x.cn,x.en,x.setname,x.modname,x.ans,x.id,x.grade,x.tier,
          x.vd?[x.vd.stem_cn,x.vd.vocab,x.vd.opts.map(function(o){return o.en+' '+o.zh;}).join(' ')].join(' '):'']
         .join(' ').toLowerCase();
});
var VALL = VOC.words.slice();
VALL.forEach(function(x){ x._s = (x.w+' '+x.zh+' '+x.cat+' '+x.first).toLowerCase(); });

function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function $(s){ return document.querySelector(s); }
function tag(t){ return '<span class="tag t'+TIERS.indexOf(t)+'">'+esc(t)+'</span>'; }
function app(html){ document.body.classList.remove('vocab-ready'); $('#app').innerHTML = html; }
function nav(r){ document.querySelectorAll('nav a').forEach(function(a){ a.className = a.dataset.route===r?'on':''; }); }

/* ---------------- 首页：按文件夹分类浏览 ---------------- */
var FO = {q:'',grade:'',book:'',open:{'G1':true},closed:{},allOpen:false};
function home(){
  nav('home');
  var st = M.tiers, total = M.total;
  var h = '<div class="hero"><h1>CAT4 题库 · 按文件夹分类浏览</h1>'
   + '<p>完全沿用原始资料目录：<b>年级 G1 → G9 → 级别（Basic / Premium）→ 套题类别 → 具体试题</b>。打印哪一份试题，就在这里按同样的文件夹找到它，点开即可看逐题中文详解与答案速查。</p></div>';
  h += '<div class="stats">'
   + [['原始试题文件',FM.gcount||309],['可打印题目',total],['唯一详解套',M.sets.length],
      ['难度梯度',4],['言语双语题',TIERS.reduce(function(a,t){return a+st[t].verbal;},0)],
      ['词汇词条',VALL.length]].map(function(p){return '<div class="stat"><b>'+p[1].toLocaleString()+'</b><span>'+p[0]+'</span></div>';}).join('')
   + '</div>';
  h += '<div class="fbar">'
   + '<div class="frow"><label>查找试题</label><input type="text" id="fsearch" placeholder="搜年级、文件夹、试题名、套题类别、详解套号或题型，如：G5 Premium 模考 / AB_12…" value="'+esc(FO.q)+'">'
   + '<span class="fbar-cnt" id="fcnt"></span></div>'
   + '<div class="frow"><label>年级</label><div class="chips" id="fgrades">'
   + '<span class="chip'+(FO.grade===''?' on':'')+'" data-g="">全部年级</span>'
   + FM.grades.map(function(g){return '<span class="chip'+(FO.grade===g?' on':'')+'" data-g="'+g+'">'+g+'</span>';}).join('')
   + '</div><button class="btn" id="fexpand">'+(FO.allOpen?'全部收起':'全部展开')+'</button></div>'
   + '<div class="frow"><label>级别 / 册别</label><div class="chips" id="fbooks">'
   + '<span class="chip'+(FO.book===''?' on':'')+'" data-b="">全部级别</span>'
   + FM.books.map(function(b){return '<span class="chip'+(FO.book===b?' on':'')+'" data-b="'+esc(b)+'">'+esc(b)+'</span>';}).join('')
   + '</div></div></div>';
  h += '<div id="ftree"></div>';
  h += '<h2>其他分类入口</h2><div class="shortcuts" id="fshort">'
   + TIERS.map(function(t){return '<div class="scard" data-go="tier" data-v="'+t+'"><b>Level '+esc(t)+' · '+st[t].n+' 题</b><span>'+esc(TDESC[t])+' · '+st[t].sets+' 套</span></div>';}).join('')
   + MODORDER.map(function(m){return '<div class="scard" data-go="mod" data-v="'+m+'"><b>'+esc(M.modname[m])+'</b><span>'+M.mods[m]+' 题 · 点此按题型查看</span></div>';}).join('')
   + '<div class="scard" data-go="vocab"><b>全部英文单词 · 分级词汇表</b><span>'+VALL.length+' 词 · 21 类 × 四阶难度</span></div>'
   + '</div>';
  h += '<h2>使用说明与数据口径</h2><div class="grid2">'
   + '<div class="panel"><h3>怎么找一份试题的解析</h3><ul>'
   + '<li>按打印的试题所在<b>年级（G1–G9）</b>展开，再按<b>级别（如 A-B Basic、C-D Premium、G Basic）</b>与<b>套题类别（全真模考 / 言语推理练习 / 图形推理等）</b>定位。</li>'
   + '<li>每份试题用「<b>年级 · 级别 · 套题类别 · 原始试题名</b>」清楚命名，并标出题量、难度梯度、对应详解套号与原始文件夹路径。</li>'
   + '<li>点「<b>查看逐题详解</b>」直接进入该套全部题目（原题图、官方答案、中文详解、教学提示、言语题题干＋A–E 中英对照、官方英文解析原文）。</li>'
   + '<li>点「<b>答案速查</b>」就地展开全卷答案字母；点「<b>解析 Word</b>」打开按原文件夹一一对应的可打印解析文档。</li>'
   + '<li>全站离线可用，无需联网或账号；题图点击可放大。</li></ul></div>'
   + '<div class="panel"><h3>分类口径</h3><ul>'
   + '<li><b>文件夹层级</b>：严格对应原始资料库的 G1–G9 目录，共 309 份试题文件（另 2 份词汇材料单列，无题目）。</li>'
   + '<li><b>级别（Basic / Premium）</b>：按原资料册别划分，并结合字母难度梯度 A–B / C–D / E–F / G 标注；同一年级可同时含多个级别。</li>'
   + '<li><b>试卷套</b>：题图去重后的 127 套唯一详解（2,922 题）；相同题图在不同年级/级别中复用时，按同卷官方答案版本自动校准，个别答案表有出入者已标注「核对提示」，并提供备选详解版本。</li>'
   + '<li><b>全库 2,922 题均有完整中文详解</b>：2,832 题依据官方英文解析逐题精译或同题复用；90 题官方未提供文字解析，已明确标注并给出分题型解题思路；2,782 题保留官方英文解析原文。</li>'
   + '<li><b>878 道言语题全部配齐中英对照</b>：题干中文翻译、A–E 五选项中英释义、重点词汇对照；词汇表共 2,380 词，按 21 类 × 四阶梯度整理。</li></ul></div></div>';
  app(h);
  $('#fsearch').oninput=function(){ FO.q=this.value.trim(); renderFolderView(); };
  $('#fgrades').onclick=function(e){ var c=e.target.closest('[data-g]'); if(!c)return; FO.grade=c.dataset.g;
    if(FO.grade) FO.open[FO.grade]=true; home(); if(FO.grade) scrollToGrade(FO.grade); };
  $('#fbooks').onclick=function(e){ var c=e.target.closest('[data-b]'); if(!c)return; FO.book=c.dataset.b; home(); };
  $('#fexpand').onclick=function(){ FO.allOpen=!FO.allOpen; FO.closed={};
    if(!FO.allOpen) FM.grades.forEach(function(g){FO.closed[g]=true;}); home(); };
  $('#ftree').onclick=onTreeClick;
  $('#fshort').onclick=onHomeClick;
  renderFolderView();
}
function goSet(sid){
  B={q:'',tiers:new Set(),mods:new Set(),set:sid,verbalOnly:false,page:1,size:80,sort:'default'};
  location.hash='#/bank/set/'+encodeURIComponent(sid);
}
function onHomeClick(e){
  var el = e.target.closest('[data-go]'); if(!el) return;
  if(el.dataset.go==='vocab'){ location.hash='#/vocab'; return; }
  if(el.dataset.go==='tier'){ B.tiers = new Set([el.dataset.v]); B.mods=new Set(); B.set=''; B.page=1; location.hash='#/bank'; }
  if(el.dataset.go==='mod'){ B.mods = new Set([el.dataset.v]); B.tiers=new Set(); B.set=''; B.page=1; location.hash='#/bank'; }
}
function folderFiltered(){
  var words=FO.q.toLowerCase().split(/\s+/).filter(Boolean);
  return FL.filter(function(r){
    if(FO.grade && r.grade!==FO.grade) return false;
    if(FO.book && r.book!==FO.book) return false;
    for(var i=0;i<words.length;i++){ if(r._s.indexOf(words[i])<0) return false; }
    return true;
  });
}
function fpaperHtml(r){
  var h='<div class="fpaper"><div class="fp-top"><span class="fp-title">'+esc(r.name)+'</span>'
   +(r.tier?tag(r.tier):'')
   +'<span class="fp-q">'+(r.q?r.q+' 题':'词汇材料')+'</span>'
   +(r.set?'<span class="fp-set">详解 '+esc(r.set)+'</span>':'')+'</div>';
  h+='<div class="fp-meta">原文件夹：'+esc(r.top)+'/'+esc(r.folder)+'　｜　对应详解：'+esc(r.setname)
   +(r.mods&&r.mods.length?'　｜　题型：'+esc(r.mods.join('、')):'')+'</div>';
  h+='<div class="fp-actions">';
  if(r.set) h+='<button class="btn sm primary" data-act="view" data-set="'+esc(r.set)+'">查看逐题详解</button>';
  if(r.ans) h+='<button class="btn sm" data-act="ans" data-id="'+r.id+'">答案速查</button>';
  if(r.doc) h+='<a class="btn sm" href="'+esc(r.doc.split('/').map(encodeURIComponent).join('/'))+'" target="_blank">解析 Word</a>';
  if(r.alts&&r.alts.length) h+='<button class="btn sm" data-act="alt" data-id="'+r.id+'">备选详解版本 ('+r.alts.length+')</button>';
  if(r.note) h+='<span class="fp-note">※ '+esc(r.note)+'</span>';
  h+='</div>';
  if(r.ans){
    var lines=[];
    for(var i=0;i<r.ans.length;i+=20) lines.push((i+1)+'–'+Math.min(i+20,r.ans.length)+'　'+r.ans.slice(i,i+20).split('').join(' '));
    h+='<div class="fp-ans" id="ans-'+r.id+'" hidden><b>答案速查（共 '+r.ans.length+' 题）：</b><br>'+lines.map(esc).join('<br>')+'</div>';
  }
  if(r.alts&&r.alts.length){
    h+='<div class="fp-alts" id="alt-'+r.id+'" hidden><b>同卷其他答案版本（答案吻合度较高，可对照）：</b><br>'
     +r.alts.map(function(a){return '<a href="#/bank/set/'+encodeURIComponent(a[0])+'" data-act="altgo" data-set="'+esc(a[0])+'">'+esc(a[0])+' · 吻合 '+Math.round(a[1]*100)+'% · '+esc(a[2])+'</a>';}).join('')
     +'</div>';
  }
  return h+'</div>';
}
function scrollToGrade(g){
  var el=document.querySelector('.grade-block[data-g="'+g+'"]');
  if(!el || !el.scrollIntoView) return;
  el.scrollIntoView({behavior:'smooth',block:'start'});
  if(el.classList){
    el.classList.add('flash');
    setTimeout(function(){ el.classList.remove('flash'); },1800);
  }
}
function renderFolderView(){
  var arr=folderFiltered(), h='', forceOpen=!!(FO.q||FO.book||FO.allOpen||FO.grade);
  $('#fcnt').innerHTML='命中 <b>'+arr.length+'</b> 份试题 · '+arr.reduce(function(a,r){return a+r.q;},0)+' 题';
  if(!arr.length){ $('#ftree').innerHTML='<div class="empty">没有找到匹配的试题，换个关键词或清除级别筛选试试。</div>'; return; }
  var byG={};
  arr.forEach(function(r){ (byG[r.grade]=byG[r.grade]||[]).push(r); });
  FM.grades.forEach(function(g){
    if(!byG[g]) return;
    var rs=byG[g], open=!FO.closed[g]&&(forceOpen||!!FO.open[g]);
    var bcount={}; rs.forEach(function(r){ bcount[r.book]=(bcount[r.book]||0)+1; });
    h+='<div class="grade-block'+(open?' open':'')+'" data-g="'+g+'"><div class="grade-head" data-g="'+g+'">'
     +'<span class="g-badge">'+g+'</span><span class="g-top">'+esc(rs[0].top)+'</span>'
     +'<span class="g-stat">'+rs.length+' 份试题 · '+rs.reduce(function(a,r){return a+r.q;},0)+' 题</span>'
     +'<span class="g-books">'+Object.keys(bcount).map(function(b){return esc(b)+' '+bcount[b];}).join(' · ')+'</span>'
     +'<span class="caret">▾</span></div><div class="grade-body">';
    var books=[];
    rs.forEach(function(r){ if(books.indexOf(r.book)<0) books.push(r.book); });
    books.forEach(function(bk){
      var brs=rs.filter(function(r){return r.book===bk;}), groups=[];
      brs.forEach(function(r){ if(groups.indexOf(r.group)<0) groups.push(r.group); });
      h+='<div class="book-sec"><h3>'+esc(bk)+' <small>'+brs.length+' 份试题 · '+brs.reduce(function(a,r){return a+r.q;},0)+' 题</small></h3>';
      groups.forEach(function(gr){
        var grs=brs.filter(function(r){return r.group===gr;});
        h+='<div class="group-sec"><h4>'+esc(gr)+' <span class="gcn">'+esc(grs[0].gcn||'套题')+'</span><small>'+grs.length+' 份</small></h4>';
        grs.forEach(function(r){ h+=fpaperHtml(r); });
        h+='</div>';
      });
      h+='</div>';
    });
    h+='</div></div>';
  });
  $('#ftree').innerHTML=h;
}
function onTreeClick(e){
  var gh=e.target.closest('.grade-head');
  if(gh){ var g=gh.dataset.g; var nowOpen=!!FO.closed[g]; FO.closed[g]=nowOpen; FO.open[g]=!nowOpen;
    gh.parentNode.classList.toggle('open',!nowOpen); return; }
  var a=e.target.closest('[data-act]'); if(!a) return;
  var act=a.dataset.act;
  if(act==='view' || act==='altgo'){ e.preventDefault(); goSet(a.dataset.set); }
  else if(act==='ans'){ var d=document.getElementById('ans-'+a.dataset.id); if(d) d.hidden=!d.hidden; }
  else if(act==='alt'){ var d2=document.getElementById('alt-'+a.dataset.id); if(d2) d2.hidden=!d2.hidden; }
}

/* ---------------- 题库 ---------------- */
var B = {q:'',tiers:new Set(),mods:new Set(),set:'',verbalOnly:false,page:1,size:20,sort:'default'};
function bank(){
  nav('bank');
  var cur = B.set ? FL.filter(function(r){return r.set===B.set;}) : [];
  var h = '<h1>题目库 <a class="btn sm" href="#/home" style="float:right;font-weight:600">← 返回按文件夹目录</a></h1>'
   + '<p class="sub">'+(B.set
      ? '当前试卷：<b>'+esc(cur[0]?cur[0].name:(M.sets.filter(function(s){return s.id===B.set;})[0]||{}).name||B.set)+'</b>'
        +(cur[0]?'　｜　原文件夹：'+esc(cur[0].folder):'')
        +'　｜　共 '+((M.sets.filter(function(s){return s.id===B.set;})[0]||{}).n||0)+' 题（本页全部显示，点击题图可放大）'
      : '按梯度、题型、试卷套或关键词筛选题目；点击题图可放大。')+'</p>';
  h += '<div class="filters">'
   + '<div class="frow"><label>关键词</label><input type="text" id="fq" placeholder="搜英文题干、中文详解、词汇、试卷名或题号…" value="'+esc(B.q)+'">'
   + '<button class="btn primary" id="fgo">搜索</button><button class="btn" id="freset">重置</button></div>'
   + '<div class="frow"><label>难度梯度</label><div class="chips" id="ftiers">'
   + TIERS.map(function(t){return '<span class="chip'+(B.tiers.has(t)?' on':'')+'" data-t="'+t+'">'+esc(t)+'</span>';}).join('')+'</div></div>'
   + '<div class="frow"><label>题型模块</label><div class="chips" id="fmods">'
   + MODORDER.map(function(m){return '<span class="chip'+(B.mods.has(m)?' on':'')+'" data-m="'+m+'">'+esc(M.modname[m])+'</span>';}).join('')+'</div></div>'
   + '<div class="frow"><label>试卷套</label><select id="fset"><option value="">全部试卷（'+M.sets.length+' 套）</option>'
   + M.sets.map(function(s){return '<option value="'+esc(s.id)+'"'+(B.set===s.id?' selected':'')+'>['+s.tier+'] '+esc(s.name.slice(0,70))+'（'+s.n+' 题）</option>';}).join('')
   + '</select><label>排序</label><select id="fsort">'
   + '<option value="default">梯度 → 试卷 → 题号</option><option value="tier">按梯度</option><option value="mod">按题型</option><option value="verbal">言语题优先</option></select>'
   + '<button class="btn'+(B.verbalOnly?' on':'')+'" id="fverbal">只看言语双语题</button></div></div>';
  h += '<div id="results"></div>';
  app(h);
  $('#fgo').onclick=function(){ B.q=$('#fq').value.trim(); B.page=1; renderResults(); };
  $('#fq').onkeydown=function(e){ if(e.key==='Enter'){ B.q=this.value.trim(); B.page=1; renderResults(); } };
  $('#freset').onclick=function(){ B={q:'',tiers:new Set(),mods:new Set(),set:'',verbalOnly:false,page:1,size:20,sort:'default'}; bank(); };
  $('#ftiers').onclick=function(e){ var c=e.target.closest('[data-t]'); if(!c)return; var t=c.dataset.t;
    B.tiers.has(t)?B.tiers.delete(t):B.tiers.add(t); B.set=''; B.page=1; bank(); };
  $('#fmods').onclick=function(e){ var c=e.target.closest('[data-m]'); if(!c)return; var m=c.dataset.m;
    B.mods.has(m)?B.mods.delete(m):B.mods.add(m); B.page=1; bank(); };
  $('#fset').onchange=function(){ B.set=this.value; B.page=1; renderResults(); };
  $('#fsort').onchange=function(){ B.sort=this.value; B.page=1; renderResults(); };
  $('#fverbal').onclick=function(){ B.verbalOnly=!B.verbalOnly; B.page=1; bank(); };
  renderResults();
}
function filtered(){
  var q=B.q.toLowerCase();
  var a=ALL.filter(function(x){
    if(B.tiers.size && !B.tiers.has(x.tier)) return false;
    if(B.mods.size && !B.mods.has(x.mod)) return false;
    if(B.set && x.set!==B.set) return false;
    if(B.verbalOnly && !x.vd) return false;
    if(q && x._s.indexOf(q)<0) return false;
    return true;
  });
  if(B.sort==='tier') a.sort(function(x,y){return TIERS.indexOf(x.tier)-TIERS.indexOf(y.tier)||x._gi-y._gi;});
  else if(B.sort==='mod') a.sort(function(x,y){return MODORDER.indexOf(x.mod)-MODORDER.indexOf(y.mod)||x._gi-y._gi;});
  else if(B.sort==='verbal') a.sort(function(x,y){return (y.vd?1:0)-(x.vd?1:0)||x._gi-y._gi;});
  return a;
}
function renderResults(){
  var a=filtered(), pages=Math.max(1,Math.ceil(a.length/B.size));
  if(B.page>pages)B.page=pages;
  var h='<div class="result-bar"><div class="cnt">共 <b>'+a.length.toLocaleString()+'</b> 道题'
    +(B.q?' · 关键词「'+esc(B.q)+'」':'')+'</div><div class="chips">'
    +[20,40,80].map(function(n){return '<span class="chip'+(B.size===n?' on':'')+'" data-size="'+n+'">每页 '+n+' 题</span>';}).join('')+'</div></div>';
  if(!a.length){ $('#results').innerHTML='<div class="empty">没有符合条件的题目，换个关键词或放宽筛选试试。</div>'; return; }
  var from=(B.page-1)*B.size;
  h += a.slice(from,from+B.size).map(qcard).join('');
  h += pager(B.page,pages,a.length);
  var r=$('#results'); r.innerHTML=h;
  r.onclick=function(e){
    var s=e.target.closest('[data-size]'); if(s){B.size=+s.dataset.size;B.page=1;renderResults();return;}
    var p=e.target.closest('[data-page]'); if(p){B.page=+p.dataset.page;renderResults();window.scrollTo({top:0,behavior:'smooth'});return;}
    var im=e.target.closest('img.qimg');
    if(im){ $('#lightbox-img').src=im.src; $('#lightbox').hidden=false; }
  };
}
function pager(p,pages,total){
  var h='<div class="pager"><span>第 '+p+' / '+pages+' 页 · 共 '+total+' 题</span>';
  h+='<button class="pg" data-page="1"'+(p===1?' disabled':'')+'>首页</button>';
  h+='<button class="pg" data-page="'+Math.max(1,p-1)+'"'+(p===1?' disabled':'')+'>上一页</button>';
  var s=Math.max(1,Math.min(p-3,pages-6)), e=Math.min(pages,s+6);
  for(var i=s;i<=e;i++) h+='<button class="pg'+(i===p?' on':'')+'" data-page="'+i+'">'+i+'</button>';
  h+='<button class="pg" data-page="'+Math.min(pages,p+1)+'"'+(p===pages?' disabled':'')+'>下一页</button>';
  h+='<button class="pg" data-page="'+pages+'"'+(p===pages?' disabled':'')+'>末页</button></div>';
  return h;
}
function qcard(x){
  var h='<div class="qcard"><div class="qhead"><span class="idx">#'+x._gi+'</span>'+tag(x.tier)
   +'<span class="tag m">'+esc(x.modname)+'</span>'
   +(x.vd?'<span class="tag v">言语双语</span>':'')
   +'<span class="set">'+esc(x.setname)+' · 第 '+x.n+' 题'+(x.grade?' · '+esc(x.grade):'')+'</span>'
   +'<span class="ans">答案 '+esc(x.ans)+'</span></div><div class="qbody">';
  if(x.img) h+='<img class="qimg" loading="lazy" src="'+esc(x.img)+'" alt="第 '+x.n+' 题原题图">';
  if(x.stem) h+='<div class="qstem"><b>题干：</b>'+esc(x.stem)+'</div>';
  if(x.vd){
    h+='<div class="sec cn"><b>题干中文翻译：</b>'+esc(x.vd.stem_cn||'—')+'</div>';
    h+='<table class="bi"><thead><tr><th>选项</th><th>English</th><th>中文释义</th></tr></thead><tbody>';
    x.vd.opts.forEach(function(o){
      h+='<tr'+(o.l===x.ans||(o.en||'').toLowerCase()===(x.vd.corr||'').toLowerCase()?' class="hit"':'')+'><td>'+esc(o.l)+'</td><td>'+esc(o.en)+'</td><td>'+esc(o.zh)+'</td></tr>';
    });
    h+='</tbody></table>';
    if(x.vd.vocab) h+='<div class="sec"><b>重点词汇对照：</b>'+esc(x.vd.vocab)+'</div>';
  }
  if(x.cn) h+='<div class="sec cn"><b>中文详解：</b>'+esc(x.cn)+'</div>';
  if(x.tip) h+='<div class="sec tip"><b>教学提示：</b>'+esc(x.tip)+'</div>';
  if(x.en) h+='<details class="en"><summary>官方英文解析原文</summary><pre>'+esc(x.en)+'</pre></details>';
  h+='<div class="sec" style="color:#94a3b8;font-size:11px">来源：'+esc(x.src)+' · '+esc(x.id)+'</div>';
  return h+'</div></div>';
}

/* ---------------- 词汇 ---------------- */
var V = {q:'',cat:'',tier:'',page:1,sort:'freq',view:'group'};
function vFiltered(){
  var q=V.q.toLowerCase();
  return VALL.filter(function(x){
    if(V.cat&&x.cat!==V.cat)return false;
    if(V.tier&&x.first!==V.tier)return false;
    if(q&&x._s.indexOf(q)<0)return false;
    return true;
  });
}
function vSorted(a){
  var b=a.slice();
  if(V.sort==='az') b.sort(function(x,y){return x.w.localeCompare(y.w);});
  else b.sort(function(x,y){return y.freq-x.freq||x.w.localeCompare(y.w);});
  return b;
}
function vTierCounts(list){
  var c={'A-B':0,'C-D':0,'E-F':0,'G':0};
  list.forEach(function(x){ if(c[x.first]!=null)c[x.first]++; });
  return c;
}
function vScopeDesc(){
  var s='话题：'+(V.cat||'全部话题');
  if(V.tier) s+=' · 难度：'+V.tier;
  if(V.q) s+=' · 关键词“'+V.q+'”';
  return s;
}
function vDate(){
  var d=new Date();
  function p(n){return String(n).padStart(2,'0');}
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
}
function vGroupedHTML(list){
  var cats=[]; list.forEach(function(x){if(cats.indexOf(x.cat)<0)cats.push(x.cat);});
  cats.sort();
  var s='';
  cats.forEach(function(c){
    var sub=list.filter(function(x){return x.cat===c;});
    var tc=vTierCounts(sub);
    s+='<section class="vgroup"><h3>'+esc(c)+' <span class="vcount">'+sub.length+' 词</span><span class="vtags">'
      + TIERS.map(function(t){return tc[t]?'<span class="tag t'+TIERS.indexOf(t)+'">'+esc(t)+' '+tc[t]+'</span>':'';}).join(' ')
      + '</span></h3>';
    TIERS.forEach(function(t){
      var ws=sub.filter(function(x){return x.first===t;});
      if(!ws.length) return;
      ws=vSorted(ws);
      s+='<div class="vtier"><h4>'+tag(t)+' <small>'+esc(TDESC[t]||'')+'</small><span class="vcount">'+ws.length+' 词</span></h4>'
       + '<table class="vtab"><thead><tr><th>英文单词</th><th>中文释义</th><th class="vc">出现题次</th><th class="vc">覆盖梯度</th></tr></thead><tbody>';
      ws.forEach(function(x){
        s+='<tr><td class="vw">'+esc(x.w)+'</td><td>'+esc(x.zh)+'</td><td class="vc">'+x.freq+'</td><td class="vc">'+esc(x.tiers.join(' / '))+'</td></tr>';
      });
      s+='</tbody></table></div>';
    });
    s+='</section>';
  });
  return s;
}
function vocab(){
  nav('vocab');
  var cats=[]; VALL.forEach(function(x){if(cats.indexOf(x.cat)<0)cats.push(x.cat);}); cats.sort();
  var h='<h1>言语推理词汇表</h1><p class="sub">'+VALL.length.toLocaleString()+' 个词条 · 取自 878 道言语题的题干与 A–E 选项 · 按 '+cats.length+' 个话题 × 四阶难度分类</p>';
  h+='<div class="filters"><div class="frow"><label>关键词</label><input type="text" id="vq" placeholder="搜英文单词或中文释义…" value="'+esc(V.q)+'">'
   +'<button class="btn primary" id="vgo">搜索</button><button class="btn" id="vreset">重置</button></div>'
   +'<div class="frow"><label>话题分类</label><select id="vcat"><option value="">全部 '+cats.length+' 个话题</option>'
   +cats.map(function(c){return '<option'+(V.cat===c?' selected':'')+'>'+esc(c)+'</option>';}).join('')+'</select>'
   +'<label>难度梯度</label><select id="vtier"><option value="">全部梯度</option>'
   +TIERS.map(function(t){return '<option'+(V.tier===t?' selected':'')+'>'+esc(t)+'</option>';}).join('')+'</select>'
   +'<label>排序</label><select id="vsort"><option value="freq"'+(V.sort==='freq'?' selected':'')+'>按出现频次</option><option value="az"'+(V.sort==='az'?' selected':'')+'>按字母顺序</option></select></div>'
   +'<div class="frow"><label>显示方式</label><div class="chips" id="vview">'
   +'<span class="chip'+(V.view==='group'?' on':'')+'" data-view="group">话题 × 难度分组</span>'
   +'<span class="chip'+(V.view==='list'?' on':'')+'" data-view="list">列表（分页）</span>'
   +'</div></div>'
   +'<div class="frow vacts"><label>打印 / 导出</label>'
   +'<button class="btn primary" id="vprintbtn">打印当前筛选</button>'
   +'<button class="btn" id="vcsvbtn">导出 CSV</button>'
   +'<button class="btn" id="vdocbtn">导出 Word</button>'
   +'<span class="vact-note">按当前搜索、话题、难度筛选结果生成，导出内容按「话题 → 难度梯度」分组</span></div></div>';
  h+='<div id="vresults"></div><div id="vprint" class="vprint"></div>';
  app(h);
  document.body.classList.add('vocab-ready');
  $('#vgo').onclick=function(){V.q=$('#vq').value.trim();V.page=1;renderVocab();};
  $('#vq').onkeydown=function(e){if(e.key==='Enter'){V.q=this.value.trim();V.page=1;renderVocab();}};
  $('#vreset').onclick=function(){var vw=V.view;V={q:'',cat:'',tier:'',page:1,sort:'freq',view:vw};vocab();};
  ['vcat','vtier','vsort'].forEach(function(id){ $('#'+id).onchange=function(){
    V[id==='vcat'?'cat':id==='vtier'?'tier':'sort']=this.value; V.page=1; renderVocab(); }; });
  $('#vview').onclick=function(e){
    var c=e.target.closest('[data-view]'); if(!c)return;
    V.view=c.dataset.view; V.page=1;
    this.querySelectorAll('.chip').forEach(function(x){x.className='chip'+(x.dataset.view===V.view?' on':'');});
    renderVocab();
  };
  $('#vprintbtn').onclick=function(){ renderVocab(); setTimeout(function(){ window.print(); },60); };
  $('#vcsvbtn').onclick=function(){ exportVocabCSV(); };
  $('#vdocbtn').onclick=function(){ exportVocabWord(); };
  renderVocab();
}
function renderVocab(){
  var a=vSorted(vFiltered()); V._list=a;
  var r=$('#vresults'), pv=$('#vprint');
  if(pv) pv.innerHTML=a.length?('<div class="vp-head"><h1>CAT4 言语推理词汇表</h1><p>按话题 × 难度梯度分类 · 共 '+a.length.toLocaleString()+' 词 · '+esc(vScopeDesc())+' · '+vDate()+'</p></div>'+vGroupedHTML(a)):'';
  if(!a.length){ r.innerHTML='<div class="empty">没有匹配的词条。</div>'; return; }
  if(V.view==='group'){
    var c=vTierCounts(a);
    var h='<div class="result-bar"><div class="cnt">共 <b>'+a.length.toLocaleString()+'</b> 个词条 · 按「话题 → 难度梯度（首次出现）」分类</div><div class="vsum">'
      + TIERS.map(function(t){return '<span class="vsumi">'+tag(t)+' '+c[t]+' 词</span>';}).join('')+'</div></div>'+vGroupedHTML(a);
    r.innerHTML=h; return;
  }
  var size=50,pages=Math.max(1,Math.ceil(a.length/size));
  if(V.page>pages)V.page=pages;
  var h='<div class="result-bar"><div class="cnt">共 <b>'+a.length.toLocaleString()+'</b> 个词条</div></div>';
  h+='<div class="tbl-wrap"><table><thead><tr><th>英文单词</th><th>中文释义</th><th>话题分类</th><th>难度梯度</th><th>覆盖梯度</th><th>出现题次</th></tr></thead><tbody>';
  a.slice((V.page-1)*size,V.page*size).forEach(function(x){
    h+='<tr><td><b>'+esc(x.w)+'</b></td><td>'+esc(x.zh)+'</td><td>'+esc(x.cat)+'</td><td>'+tag(x.first)+'</td><td>'+esc(x.tiers.join('、'))+'</td><td>'+x.freq+'</td></tr>';
  });
  h+='</tbody></table></div>'+pager(V.page,pages,a.length);
  r.innerHTML=h;
  r.onclick=function(e){var p=e.target.closest('[data-page]');if(p){V.page=+p.dataset.page;renderVocab();window.scrollTo({top:0,behavior:'smooth'});}};
}
function vDownload(blob,name){
  var u=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=u; a.download=name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(u); a.remove(); },800);
}
function vFileName(ext){
  var d=new Date(), ds=''+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
  var part=(V.cat?'_'+V.cat:'')+(V.tier?'_'+V.tier:'');
  return 'CAT4词汇表_话题难度'+part+'_'+ds+'.'+ext;
}
function vCsvCell(s){
  s=String(s==null?'':s);
  return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
}
function exportVocabCSV(){
  var a=V._list||vSorted(vFiltered());
  var rows=[['英文单词','中文释义','话题分类','难度梯度','覆盖梯度','出现题次','A-B次数','C-D次数','E-F次数','G次数']];
  a.forEach(function(x){
    rows.push([x.w,x.zh,x.cat,x.first,x.tiers.join('/'),x.freq,
      (x.by&&x.by['A-B'])||0,(x.by&&x.by['C-D'])||0,(x.by&&x.by['E-F'])||0,(x.by&&x.by.G)||0]);
  });
  var csv='\ufeff'+rows.map(function(r){return r.map(vCsvCell).join(',');}).join('\r\n');
  vDownload(new Blob([csv],{type:'text/csv;charset=utf-8'}),vFileName('csv'));
}
function vDocTableFor(cat,sub){
  var tc=vTierCounts(sub);
  var meta=sub.length+' 词 · '+TIERS.filter(function(t){return tc[t];}).map(function(t){return t+' '+tc[t];}).join(' · ');
  var s='<table class="vtab" cellspacing="0" cellpadding="0" border="0"><thead>'
   +'<tr><th class="cat" colspan="4" bgcolor="#1d4e89"><span class="catname">'+esc(cat)+'</span><span class="catmeta">'+meta+'</span></th></tr>'
   +'<tr class="hrow"><th class="cw" style="width:27%">英文单词</th><th class="cm" style="width:23%">中文释义</th><th class="cw" style="width:27%">英文单词</th><th class="cm" style="width:23%">中文释义</th></tr>'
   +'</thead><tbody>';
  TIERS.forEach(function(t){
    var ws=sub.filter(function(x){return x.first===t;});
    if(!ws.length) return;
    ws=vSorted(ws);
    s+='<tr class="tierrow"><td class="tier" colspan="4" bgcolor="#e8f1fa">'+esc(t)+' · '+esc(TDESC[t]||'')+'<span class="tcount">共 '+ws.length+' 词</span></td></tr>';
    for(var i=0;i<ws.length;i+=2){
      var a=ws[i], b=ws[i+1], alt=((i/2)%2===1);
      var bg=alt?' bgcolor="#f5f8fc"':'';
      s+='<tr'+(alt?' class="alt"':'')+'>'
       +'<td class="cw"'+bg+'>'+esc(a.w)+'</td><td class="cm"'+bg+'>'+esc(a.zh)+'</td>'
       +'<td class="cw"'+bg+'>'+(b?esc(b.w):'')+'</td><td class="cm"'+bg+'>'+(b?esc(b.zh):'')+'</td></tr>';
    }
  });
  return s+'</tbody></table>';
}
function exportVocabWord(){
  var a=V._list||[];
  if(!a.length){ alert('当前筛选没有词条可导出'); return; }
  var cats=[]; a.forEach(function(x){if(cats.indexOf(x.cat)<0)cats.push(x.cat);}); cats.sort();
  var css='@page{size:A4 portrait;margin:1.3cm 1.35cm}'
   +'body{font-family:"Microsoft YaHei","PingFang SC","Segoe UI",Arial,sans-serif;font-size:12pt;color:#111827;margin:0}'
   +'h1.doc-title{font-family:"Microsoft YaHei","PingFang SC",sans-serif;font-size:21pt;color:#12355b;text-align:center;margin:0 0 4pt;letter-spacing:2pt}'
   +'p.doc-sub{text-align:center;color:#5b6b7c;font-size:9.5pt;margin:0 0 2pt}'
   +'hr.doc-rule{border:0;border-top:1.2pt solid #1d4e89;margin:5pt 0 12pt}'
   +'table.vtab{width:100%;border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;margin:0 0 12pt}'
   +'td,th{border:1px solid #cfdbe8;vertical-align:middle}'
   +'th.cat{background:#1d4e89;color:#ffffff;text-align:left;padding:5pt 8pt;border:1px solid #1d4e89}'
   +'th.cat .catname{font-size:13pt;font-weight:bold;color:#ffffff}'
   +'th.cat .catmeta{font-size:9.5pt;font-weight:normal;color:#cfe0f5;margin-left:8pt}'
   +'tr.hrow th{background:#f1f5fa;color:#5b6b7c;font-size:10pt;font-weight:normal;text-align:left;padding:3pt 7pt}'
   +'td.tier{background:#e8f1fa;color:#12355b;font-size:11pt;font-weight:bold;padding:3pt 8pt;border:1px solid #b9cfe6;text-align:left}'
   +'td.tier .tcount{font-weight:normal;font-size:9.5pt;color:#5b6b7c;margin-left:8pt}'
   +'td.cw,th.cw{font-family:"Segoe UI",Arial,"Microsoft YaHei",sans-serif}'
   +'td.cw{font-size:14pt;font-weight:bold;color:#0f2d52;padding:4pt 7pt;text-align:left}'
   +'td.cm{font-size:12pt;color:#1f2937;padding:4pt 7pt;text-align:left}'
   +'tr{page-break-inside:avoid}';
  var body='';
  cats.forEach(function(c){ body+=vDocTableFor(c,a.filter(function(x){return x.cat===c;})); });
  var html='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>CAT4 言语推理词汇表</title>'
   +'<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->'
   +'<style>'+css+'</style></head><body>'
   +'<h1 class="doc-title">CAT4 言语推理词汇表</h1>'
   +'<p class="doc-sub">英文单词 · 中文释义 · 四栏对照 · 共 '+a.length.toLocaleString()+' 词</p>'
   +'<p class="doc-sub">'+esc(vScopeDesc())+' · 导出日期 '+vDate()+'</p>'
   +'<hr class="doc-rule">'
   +body+'</body></html>';
  vDownload(new Blob(['\ufeff'+html],{type:'application/msword'}),vFileName('doc'));
}

/* ---------------- 讲义索引 ---------------- */
var DOCS = [
 {n:'CAT4_LevelA-B_详细中文答案解析_备课完整版.html',t:'Level A–B 备课完整版',d:'33 套 823 题 · 236 题言语中英对照',s:'32.9 MB'},
 {n:'CAT4_LevelC-D_详细中文答案解析_备课完整版.html',t:'Level C–D 备课完整版',d:'23 套 570 题 · 187 题言语中英对照',s:'19.3 MB'},
 {n:'CAT4_LevelE-F_详细中文答案解析_备课完整版.html',t:'Level E–F 备课完整版',d:'38 套 662 题 · 218 题言语中英对照',s:'34.6 MB'},
 {n:'CAT4_LevelG_详细中文答案解析_备课完整版.html',t:'Level G 备课完整版',d:'33 套 867 题 · 237 题言语中英对照 · 中文详解已全面重写',s:'35.1 MB'},
 {n:'CAT4_言语推理词汇中英对照表_分类分难度.html',t:'言语推理词汇中英对照表',d:'2,380 词 · 21 类 × 四阶梯度',s:'0.9 MB'},
 {n:'CAT4_按字母难度梯度备课规划.html',t:'按字母难度梯度备课规划',d:'四阶梯度总览与全库完成状态',s:'0.01 MB'}
];
function docs(){
  nav('docs');
  var h='<h1>讲义索引</h1><p class="sub">此前交付的完整讲义 HTML 已收进本站「讲义」目录，可直接点开；DOCX 版本与 CSV 词汇表见下方路径。</p>';
  h+='<div class="doclist">';
  DOCS.forEach(function(d){
    h+='<div class="doc"><h3>'+esc(d.t)+'</h3><p>'+esc(d.d)+'</p><div class="meta">'+esc(d.s)+'</div>'
      +'<div style="margin-top:9px"><a class="btn sm primary" href="讲义/'+encodeURIComponent(d.n)+'" target="_blank">在站内打开</a></div></div>';
  });
  h+='</div><h2>配套文件</h2><div class="grid2">'
   +'<div class="panel"><h3>DOCX 讲义（可打印/编辑）</h3><ul>'
   +'<li>四册完整版 DOCX：A–B（23.2 MB）、C–D（新合并，约 14 MB）、E–F（24.3 MB）、G（24.7 MB）</li>'
   +'<li>C–D 原三份分册（G5 全年级、Premium 专项精讲、数字类比补充）已合并为单一《Level C–D 备课完整版》，无需再分开查阅</li>'
   +'<li>词汇表 DOCX（0.43 MB）、备课规划 DOCX</li></ul></div>'
   +'<div class="panel"><h3>其他资源</h3><ul>'
   +'<li><b>可导入背诵 CSV</b>：2,380 词，UTF-8 BOM，可导 Anki / Quizlet。</li>'
   +'<li>逐份解析 Word：307 份，按原文件夹顺序放在本站 <code>逐份解析/</code> 目录（在首页每份试题处可直接打开）。</li>'
   +'<li>题图 2,922 张（84.6 MB）与数据文件均在站内，完全离线可用。</li></ul></div></div>';
  app(h);
}

/* ---------------- 路由 ---------------- */
function route(){
  var r=(location.hash||'#/home').replace('#/','');
  window.scrollTo(0,0);
  if(r.indexOf('bank/set/')===0){
    B={q:'',tiers:new Set(),mods:new Set(),set:decodeURIComponent(r.slice(9)),verbalOnly:false,page:1,size:80,sort:'default'};
    bank();
  }
  else if(r.indexOf('bank')===0){ B.set=''; B.size=20; bank(); }
  else if(r.indexOf('vocab')===0) vocab();
  else if(r.indexOf('docs')===0) docs();
  else home();
}
window.addEventListener('hashchange',route);
$('#lightbox').onclick=function(){this.hidden=true;};
document.addEventListener('keydown',function(e){if(e.key==='Escape')$('#lightbox').hidden=true;});
route();
})();
