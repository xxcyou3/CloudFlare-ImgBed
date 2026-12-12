const page = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>用户中心 · 图床</title>
<script>(function(){var d=false;try{var raw=localStorage.getItem('vuex');var v=raw?JSON.parse(raw):null;if(v&&v.cusDarkMode&&v.useDarkMode!==null&&v.useDarkMode!==undefined){d=!!v.useDarkMode}else{var m=window.matchMedia('(prefers-color-scheme: dark)').matches;if(m){d=true}else{var h=(new Date()).getHours();d=(h>=22||h<6)}}}catch(e){var m2=window.matchMedia('(prefers-color-scheme: dark)').matches;d=!!m2}document.documentElement.className=d?'dark':'';})()</script>
<style>
:root{color-scheme:dark;--primary:#4a5d9b;--primary-hover:#53649c;--primary-soft:rgba(74,93,155,.18);
--bg:#0f0f0f;--card:#18181b;--card-line:#242428;--input:#1f1f22;--input-line:#3a3a3f;--input-hover:#4a4a52;
--text:#fafafa;--regular:#d4d4d8;--muted:#a1a1aa;--dim:#71717a;--danger:#e57373;--ok:#67c23a;
--r-card:12px;--r-btn:8px;--r-pill:999px;--h:40px}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%;background:var(--bg);color:var(--text);font-size:14px;
font-family:Avenir,Helvetica,Arial,"PingFang SC","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}
body:before{content:"";position:fixed;inset:0;z-index:-2;background:url('/img/background.de27f549.jpg') center/cover no-repeat;filter:brightness(.55) saturate(.85)}
body:after{content:"";position:fixed;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(15,15,15,.82),rgba(15,15,15,.94))}
a{color:#aebbe8;text-decoration:none}
a:hover{color:#fff}
.wrap{max-width:760px;margin:0 auto;padding:12px 14px 80px}
header.top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0 14px}
.brand{display:inline-flex;align-items:center;gap:8px;background:var(--primary);color:#fff;
padding:8px 15px;border-radius:var(--r-pill);font-size:14px;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.35)}
.brand .back{display:inline-flex;width:20px;height:20px;align-items:center;justify-content:center;
color:#fff;text-decoration:none;font-size:15px;opacity:.9}
.brand .back:hover{opacity:1}
.who{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted)}
.who b{color:var(--text);font-size:13px;font-weight:600}
.who a{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;
border-radius:50%;background:#1c1c1e;border:1px solid var(--input-line);color:var(--regular);font-size:12px}
.who a:hover{border-color:var(--primary);color:#fff}
.tabs{display:flex;flex-wrap:wrap;gap:8px;padding:2px 0 14px}
.tabs button{flex:0 0 auto;height:36px;padding:0 16px;border-radius:var(--r-pill);background:#1c1c1e;
border:1px solid var(--input-line);color:var(--muted);font-size:13px;font-family:inherit;cursor:pointer;transition:.16s}
.tabs button:hover{color:var(--text);border-color:var(--input-hover)}
.tabs button.on{background:var(--primary);border-color:var(--primary);color:#fff;font-weight:600}
.card{background:var(--card);border:1px solid var(--card-line);border-radius:var(--r-card);padding:16px;margin-bottom:12px}
.card h3{margin:0 0 12px;font-size:15px;font-weight:600;color:var(--text);display:flex;align-items:center;justify-content:space-between;gap:8px}
label{display:block;margin:12px 0 6px;font-size:13px;color:var(--regular);font-weight:500}
input[type=text],input[type=password],input[type=file],select{width:100%;height:var(--h);padding:0 12px;
border-radius:var(--r-btn);background:var(--input);border:1px solid var(--input-line);color:var(--text);
font-size:14px;font-family:inherit;outline:none;transition:.16s;appearance:none}
input::placeholder{color:var(--dim)}
input:focus,select:focus{border-color:var(--primary);box-shadow:0 0 0 2px var(--primary-soft)}
input[type=file]{padding:0;line-height:38px;color:var(--muted);font-size:13px}
input[type=file]::file-selector-button{height:38px;margin-right:10px;padding:0 14px;border:0;border-right:1px solid var(--input-line);
background:#232327;color:var(--regular);font-family:inherit;font-size:13px;cursor:pointer;border-radius:var(--r-btn) 0 0 var(--r-btn)}
select{background-image:linear-gradient(45deg,transparent 50%,var(--muted) 50%),linear-gradient(135deg,var(--muted) 50%,transparent 50%);
background-position:calc(100% - 18px) 17px,calc(100% - 13px) 17px;background-size:5px 5px,5px 5px;background-repeat:no-repeat;padding-right:34px}
.btn{height:var(--h);padding:0 18px;border-radius:var(--r-btn);background:var(--primary);border:1px solid var(--primary);
color:#fff;font-size:14px;font-weight:600;font-family:inherit;cursor:pointer;transition:.16s;white-space:nowrap}
.btn:hover{background:var(--primary-hover);border-color:var(--primary-hover)}
.btn:active{transform:translateY(1px)}
.btn.ghost{background:#1c1c1e;border-color:var(--input-line);color:var(--regular);font-weight:500}
.btn.ghost:hover{background:#232327;border-color:var(--input-hover);color:#fff}
.btn.danger{background:rgba(229,115,115,.14);border-color:rgba(229,115,115,.42);color:#f0a1a1;font-weight:500}
.btn.danger:hover{background:rgba(229,115,115,.22);border-color:rgba(229,115,115,.6)}
.btn.small{height:32px;padding:0 12px;font-size:12px}
form .btn{width:100%;margin-top:18px}
.row{display:flex;align-items:center;gap:10px}
.hint{font-size:12px;color:var(--dim);font-weight:400;line-height:1.6}
p.hint{margin:0 0 4px}
.searchbar{margin-bottom:10px}
.searchbar input{height:38px;border-radius:var(--r-pill);background:var(--input);padding:0 16px;font-size:13px}
.filelist,.linklist{display:flex;flex-direction:column;gap:10px}
.item{display:flex;align-items:center;gap:12px;padding:12px;border-radius:var(--r-card);
background:#18181b;border:1px solid var(--card-line);transition:.16s}
.item:hover{border-color:#323238;background:#1c1c1f}
.fico{flex:0 0 auto;display:flex;align-items:center;justify-content:center;width:44px;height:44px;
border-radius:10px;background:var(--primary-soft);font-size:20px}
.fmain{flex:1 1 auto;min-width:0}
.fname{font-size:13px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
.fname a{color:#dbe2f5}
.fname a:hover{color:#fff}
.fsub{margin-top:4px;font-size:11px;color:var(--dim)}
.acts{flex:0 0 auto;display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.acts button{height:28px;padding:0 10px;border-radius:6px;background:#232327;border:1px solid var(--input-line);
color:var(--regular);font-size:11px;font-family:inherit;cursor:pointer;transition:.16s}
.acts button:hover{background:#2a2a2f;border-color:var(--input-hover);color:#fff}
.acts button:last-child:hover{background:rgba(229,115,115,.16);border-color:rgba(229,115,115,.5);color:#f0a1a1}
.empty{padding:28px 12px;text-align:center;font-size:13px;color:var(--dim);
border-radius:var(--r-card);background:#18181b;border:1px dashed #2f2f35}
.badge{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:var(--r-pill);
border:1px solid var(--input-line);font-size:10px;color:var(--muted)}
.sharestate{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--regular);margin:4px 0 10px}
.dot{width:8px;height:8px;border-radius:50%;background:var(--dim);box-shadow:0 0 0 3px rgba(113,113,122,.16)}
.dot.on{background:var(--ok);box-shadow:0 0 0 3px rgba(103,194,58,.18)}
.urlbox{display:flex;gap:8px;align-items:center}
.urlbox input{flex:1 1 auto;height:38px;font-size:12px;color:var(--muted)}
.docs{margin:0;padding:14px;border-radius:var(--r-card);background:#111113;border:1px solid var(--card-line);
color:#c6cbd8;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
font-size:11.5px;line-height:1.7;white-space:pre-wrap;word-break:break-word;max-height:60vh;overflow:auto}
.auth{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:56px 14px 40px}
.auth .card{position:relative;width:100%;max-width:400px;padding:26px 22px;border-radius:16px;
background:#18181b;border:1px solid #2a2a2f;box-shadow:0 20px 50px rgba(0,0,0,.5)}
.auth .brand{display:block;text-align:center;background:transparent;box-shadow:none;padding:0;
margin:0 0 20px;font-size:19px;font-weight:600;color:#fff}
.auth .brand .back{position:absolute;left:14px;top:20px;width:28px;height:28px;border-radius:8px;
background:#1c1c1e;border:1px solid var(--input-line);color:var(--regular);font-size:13px}
.seg{display:flex;gap:6px;padding:4px;border-radius:10px;background:#111113;border:1px solid var(--card-line);margin-bottom:18px}
.seg button{flex:1;height:32px;border-radius:7px;background:transparent;border:0;color:var(--muted);
font-size:13px;font-family:inherit;cursor:pointer;transition:.16s}
.seg button.on{background:var(--primary);color:#fff;font-weight:600}
#toast{position:fixed;left:50%;bottom:32px;transform:translate(-50%,14px);opacity:0;pointer-events:none;
padding:10px 18px;border-radius:var(--r-pill);background:#26262a;border:1px solid var(--input-line);
color:var(--text);font-size:13px;transition:.22s;z-index:99;max-width:86vw;text-align:center}
#toast.on{opacity:1;transform:translate(-50%,0)}
@media(max-width:520px){
 .wrap{padding:10px 12px 76px}
 .item{flex-wrap:wrap}
 .acts{width:100%;justify-content:flex-start}
}
html:not(.dark){color-scheme:light;
--bg:#f5f6f8;--card:#ffffff;--card-line:#e4e7ed;--input:#ffffff;--input-line:#dcdfe6;--input-hover:#c0c4cc;
--text:#303133;--regular:#606266;--muted:#909399;--dim:#a8abb2;--danger:#d9534f;--ok:#529b2e;
--primary-soft:rgba(74,93,155,.14)}
html:not(.dark) body:before{filter:none;opacity:.42}
html:not(.dark) body:after{background:linear-gradient(180deg,rgba(248,249,251,.9),rgba(248,249,251,.95))}
html:not(.dark) a{color:#4a5d9b}
html:not(.dark) a:hover{color:#2f3f74}
html:not(.dark) .who a{background:#f2f3f5}
html:not(.dark) .who a:hover{border-color:var(--primary);color:#4a5d9b}
html:not(.dark) .tabs button:not(.on){background:#f2f3f5}
html:not(.dark) .tabs button:not(.on):hover{color:var(--text);border-color:var(--input-hover)}
html:not(.dark) .btn.ghost{background:#ffffff;color:var(--regular)}
html:not(.dark) .btn.ghost:hover{background:#f2f3f5;color:var(--text)}
html:not(.dark) .btn.danger{background:rgba(217,83,79,.1);border-color:rgba(217,83,79,.34);color:#c0453f}
html:not(.dark) .btn.danger:hover{background:rgba(217,83,79,.18)}
html:not(.dark) input[type=file]::file-selector-button{background:#f2f3f5;color:var(--regular)}
html:not(.dark) .item{background:#ffffff}
html:not(.dark) .item:hover{border-color:#c8ccd4;background:#fafbfc}
html:not(.dark) .acts button{background:#f5f6f8;color:var(--regular)}
html:not(.dark) .acts button:hover{background:#eceef1;border-color:var(--input-hover);color:var(--text)}
html:not(.dark) .acts button:last-child:hover{background:rgba(217,83,79,.12);border-color:rgba(217,83,79,.45);color:#c0453f}
html:not(.dark) .empty{background:#ffffff;border-color:#dcdfe6}
html:not(.dark) .docs{background:#f7f8fa;border-color:#e4e7ed;color:#4a5568}
html:not(.dark) .auth .card{background:#ffffff;border-color:#e4e7ed;box-shadow:0 18px 44px rgba(31,45,61,.13)}
html:not(.dark) .auth .brand{color:var(--text)}
html:not(.dark) .auth .brand .back{background:#f2f3f5}
html:not(.dark) .seg{background:#f5f6f8}
html:not(.dark) #toast{background:#ffffff;color:var(--text);box-shadow:0 8px 24px rgba(31,45,61,.16)}
html:not(.dark) .fname a{color:#3a4a75}
html:not(.dark) .fname a:hover{color:#4a5d9b}
html:not(.dark) .dot{box-shadow:0 0 0 3px rgba(144,147,153,.16)}
</style>
</head>
<body>
<div class="wrap" id="app" style="display:none">
  <header class="top">
    <div class="brand"><a class="back" href="/" title="返回图床">&#8592;</a><span>用户中心</span></div>
    <div class="who"><b id="uname">-</b><a href="#" id="logout" title="退出登录" aria-label="退出登录">退出</a></div>
  </header>
  <div class="tabs">
    <button data-tab="files" class="on">我的文件</button>
    <button data-tab="links">固定链接</button>
    <button data-tab="share">只读分享</button>
    <button data-tab="docs">接口文档</button>
  </div>
  <section class="panel on" id="panel-files">
    <div class="card">
      <h3>上传文件</h3>
      <label>选择文件</label>
      <input type="file" id="upFile">
      <label>自定义文件名（可选）</label>
      <input type="text" id="upName" placeholder="如 logo.png，不改就用原文件名">
      <label>子目录（可选）</label>
      <input type="text" id="upFolder" placeholder="如 album/2026">
      <div class="row" style="margin-top:14px">
        <button class="btn" id="upBtn">上传</button>
        <span class="hint" id="upMsg"></span>
      </div>
    </div>
    <div class="card">
      <h3>我的文件 <span class="hint" id="fileStat"></span></h3>
      <div class="searchbar"><input type="text" id="fileSearch" placeholder="搜索文件名"></div>
      <div class="filelist" id="fileList"></div>
    </div>
  </section>
  <section class="panel" id="panel-links">
    <div class="card">
      <h3>创建固定链接</h3>
      <p class="hint">固定地址 = 一个永远不变的短链，之后可以随时把目标换成新上传的文件。</p>
      <label>自定义别名（2-40 位，小写字母/数字/下划线/短横线）</label>
      <input type="text" id="linkAlias" placeholder="如 avatar">
      <label>指向哪个文件</label>
      <select id="linkFile"></select>
      <div class="row" style="margin-top:14px"><button class="btn" id="linkCreate">创建</button><span class="hint" id="linkMsg"></span></div>
    </div>
    <div class="card">
      <h3>我的固定链接</h3>
      <div class="linklist" id="linkList"></div>
    </div>
  </section>
  <section class="panel" id="panel-share">
    <div class="card">
      <h3>只读分享页</h3>
      <p class="hint">把这条链接发给别人，对方只能浏览你的文件列表、打开文件查看，不能上传、删除或修改。随时可以重新生成让旧链接失效。</p>
      <div class="sharestate"><span class="dot" id="shareDot"></span><span id="shareState">未开启</span></div>
      <div class="urlbox"><input type="text" id="shareUrl" readonly placeholder="开启后生成链接"><button class="btn small" id="shareCopy">复制</button></div>
      <div class="row" style="margin-top:12px;flex-wrap:wrap">
        <button class="btn" id="shareOn">开启 / 获取链接</button>
        <button class="btn ghost" id="shareRotate">重新生成（作废旧链接）</button>
        <button class="btn danger" id="shareOff">关闭分享</button>
      </div>
    </div>
  </section>
  <section class="panel" id="panel-docs">
    <div class="card">
      <h3>用户端 API 协议</h3>
      <pre class="docs" id="docs"></pre>
    </div>
  </section>
</div>
<div class="auth" id="auth" style="display:none">
  <div class="card">
    <div class="brand"><a class="back" href="/" title="返回图床">&#8592;</a><span id="authTitle">用户中心</span></div>
    <div class="seg"><button id="segLogin" class="on">登录</button><button id="segReg">注册</button></div>
    <form id="loginForm">
      <label>用户名</label><input type="text" id="loginUser" autocomplete="username">
      <label>密码</label><input type="password" id="loginPass" autocomplete="current-password">
      <button class="btn" type="submit">登录</button>
    </form>
    <form id="regForm" style="display:none">
      <label>用户名</label><input type="text" id="regUser" autocomplete="username" placeholder="3-32 位字母/数字/下划线">
      <label>显示名称（可选）</label><input type="text" id="regName">
      <label>密码</label><input type="password" id="regPass" autocomplete="new-password" placeholder="至少 6 位">
      <label>注册邀请码（如管理员开启）</label><input type="text" id="regCode" placeholder="没有可留空">
      <button class="btn" type="submit">注册并登录</button>
    </form>
  </div>
</div>
<div id="toast"></div>
<script>
(function(){
  var token = localStorage.getItem('memberToken') || '';
  var me = null, files = [], links = [], share = {enabled:false,url:''};
  function $(id){ return document.getElementById(id); }
  function toast(msg){ var t=$('toast'); t.textContent=msg; t.className='on'; clearTimeout(t._t); t._t=setTimeout(function(){ t.className=''; },2200); }
  function fmtSize(n){ if(!n) return '0 B'; var u=['B','KB','MB','GB'],i=0; while(n>=1024&&i<u.length-1){n/=1024;i++;} return (i===0?n:n.toFixed(1))+' '+u[i]; }
  function fmtTime(ms){ if(!ms) return ''; var d=new Date(ms); function p(x){return x<10?'0'+x:''+x;} return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes()); }
  function copyText(text){
    if(navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(text).then(function(){toast('已复制');},function(){ fallbackCopy(text); }); }
    else fallbackCopy(text);
  }
  function fallbackCopy(text){ var ta=document.createElement('textarea'); ta.value=text; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select(); try{document.execCommand('copy');toast('已复制');}catch(e){toast('复制失败，请长按选择');} document.body.removeChild(ta); }
  function api(path, opts){
    opts = opts || {};
    opts.headers = opts.headers || {};
    if(token) opts.headers['X-Member-Token'] = token;
    if(opts.body && !(opts.body instanceof FormData)) opts.headers['Content-Type'] = 'application/json';
    return fetch(path, opts).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(d){
        if(!r.ok){ var e=new Error(d.error||('HTTP '+r.status)); e.status=r.status; throw e; }
        return d;
      });
    });
  }
  function showAuth(){ $('auth').style.display='block'; $('app').style.display='none'; }
  function showApp(){ $('auth').style.display='none'; $('app').style.display='block'; }
  function boot(){
    api('/api/u/me').then(function(d){
      me=d.user; showApp(); $('uname').textContent=me.displayName||me.username;
      loadFiles(); loadLinks(); loadShare(); renderDocs();
    }).catch(function(){ showAuth(); });
  }
  function loadFiles(){
    return api('/api/u/files?size=100').then(function(d){
      files=d.files||[]; $('fileStat').textContent='共 '+d.total+' 个';
      renderFiles(); renderFileSelect();
    }).catch(function(e){ if(e.status===401) showAuth(); });
  }
  function renderFiles(){
    var q=($('fileSearch').value||'').trim().toLowerCase();
    var box=$('fileList'); box.innerHTML='';
    var list=files.filter(function(f){ return !q || (f.name||'').toLowerCase().indexOf(q)>=0; });
    if(!list.length){ var e=document.createElement('div'); e.className='empty'; e.textContent=files.length?'没有匹配的文件':'还没有上传过文件'; box.appendChild(e); return; }
    list.forEach(function(f){
      var row=document.createElement('div'); row.className='item';
      var ico=document.createElement('div'); ico.className='fico'; ico.textContent=(f.type||'').indexOf('image/')===0?'🖼':'📄';
      var main=document.createElement('div'); main.className='fmain';
      var nm=document.createElement('div'); nm.className='fname';
      var a=document.createElement('a'); a.href=f.url; a.target='_blank'; a.rel='noopener'; a.textContent=f.name||f.id; nm.appendChild(a);
      var sub=document.createElement('div'); sub.className='fsub'; sub.textContent=fmtSize(f.size)+' · '+fmtTime(f.at);
      main.appendChild(nm); main.appendChild(sub);
      var acts=document.createElement('div'); acts.className='acts';
      var bCopy=document.createElement('button'); bCopy.textContent='复制链接'; bCopy.onclick=function(){ copyText(f.fullUrl||f.url); };
      var bLink=document.createElement('button'); bLink.textContent='设为固定链接'; bLink.onclick=function(){
        var alias=prompt('给这个文件起一个固定别名（小写字母/数字/下划线/短横线）','');
        if(!alias) return;
        api('/api/u/links',{method:'POST',body:JSON.stringify({alias:alias,id:f.id})}).then(function(d){ toast('已创建 '+d.link.url); loadLinks(); }).catch(function(e){ toast(e.message); });
      };
      var bDel=document.createElement('button'); bDel.textContent='删除'; bDel.onclick=function(){
        if(!confirm('确定删除「'+(f.name||f.id)+'」？删除后链接会失效。')) return;
        api('/api/u/files?id='+encodeURIComponent(f.id),{method:'DELETE'}).then(function(){ toast('已删除'); loadFiles(); loadLinks(); }).catch(function(e){ toast(e.message); });
      };
      acts.appendChild(bCopy); acts.appendChild(bLink); acts.appendChild(bDel);
      row.appendChild(ico); row.appendChild(main); row.appendChild(acts); box.appendChild(row);
    });
  }
  function renderFileSelect(){
    var sel=$('linkFile'); sel.innerHTML='';
    if(!files.length){ var o=document.createElement('option'); o.value=''; o.textContent='（先上传文件）'; sel.appendChild(o); return; }
    files.forEach(function(f){ var o=document.createElement('option'); o.value=f.id; o.textContent=(f.name||f.id)+' ('+fmtSize(f.size)+')'; sel.appendChild(o); });
  }
  function loadLinks(){
    return api('/api/u/links').then(function(d){ links=d.links||[]; renderLinks(); }).catch(function(){});
  }
  function renderLinks(){
    var box=$('linkList'); box.innerHTML='';
    if(!links.length){ var e=document.createElement('div'); e.className='empty'; e.textContent='还没有固定链接'; box.appendChild(e); return; }
    links.forEach(function(l){
      var row=document.createElement('div'); row.className='item';
      var ico=document.createElement('div'); ico.className='fico'; ico.textContent='🔗';
      var main=document.createElement('div'); main.className='fmain';
      var nm=document.createElement('div'); nm.className='fname';
      var a=document.createElement('a'); a.href=l.url; a.target='_blank'; a.rel='noopener'; a.textContent='/s/'+l.alias; nm.appendChild(a);
      if(l.broken){ var bd=document.createElement('span'); bd.className='badge'; bd.style.color='#f0a1a1'; bd.style.borderColor='rgba(229,115,115,.45)'; bd.textContent='目标已删除'; nm.appendChild(bd); }
      var sub=document.createElement('div'); sub.className='fsub'; sub.textContent='→ '+(l.name||l.id);
      main.appendChild(nm); main.appendChild(sub);
      var acts=document.createElement('div'); acts.className='acts';
      var bCopy=document.createElement('button'); bCopy.textContent='复制'; bCopy.onclick=function(){ copyText(l.fullUrl); };
      var sel=document.createElement('select'); sel.style.maxWidth='130px'; sel.style.padding='5px 7px'; sel.style.fontSize='11.5px';
      files.forEach(function(f){ var o=document.createElement('option'); o.value=f.id; o.textContent=f.name||f.id; if(f.id===l.id) o.selected=true; sel.appendChild(o); });
      var bUp=document.createElement('button'); bUp.textContent='换文件'; bUp.onclick=function(){
        if(!sel.value) return;
        api('/api/u/links',{method:'PUT',body:JSON.stringify({alias:l.alias,id:sel.value})}).then(function(){ toast('已更新目标'); loadLinks(); }).catch(function(e){ toast(e.message); });
      };
      var bDel=document.createElement('button'); bDel.textContent='删除'; bDel.onclick=function(){
        if(!confirm('删除固定链接 /s/'+l.alias+' ？')) return;
        api('/api/u/links?alias='+encodeURIComponent(l.alias),{method:'DELETE'}).then(function(){ toast('已删除'); loadLinks(); }).catch(function(e){ toast(e.message); });
      };
      acts.appendChild(bCopy); acts.appendChild(sel); acts.appendChild(bUp); acts.appendChild(bDel);
      row.appendChild(ico); row.appendChild(main); row.appendChild(acts); box.appendChild(row);
    });
  }
  function loadShare(){
    return api('/api/u/share').then(function(d){ share=d; renderShare(); }).catch(function(){});
  }
  function renderShare(){
    $('shareDot').className='dot'+(share.enabled?' on':'');
    $('shareState').textContent=share.enabled?'已开启':'未开启';
    $('shareUrl').value=share.url||'';
  }
  function renderDocs(){
    var docs=[
      '所有接口都在 https://taimg.y4cc.cc 同源下，返回 JSON。',
      '',
      '【注册】POST /api/u/register',
      'Content-Type: application/json',
      '{ "username": "alice", "password": "123456", "displayName": "Alice", "code": "可选邀请码" }',
      '返回：{ ok, token, user }，同时下发 member_session Cookie。',
      '',
      '【登录】POST /api/u/login',
      '{ "username": "alice", "password": "123456" }',
      '返回：{ ok, token, user }',
      '',
      '【当前用户】GET /api/u/me',
      '【退出】POST /api/u/logout',
      '',
      '鉴权：请求头 X-Member-Token: <登录返回的 token>，或带 member_session Cookie。',
      '',
      '【上传】POST /api/u/upload  multipart/form-data',
      '  file      必填，文件',
      '  filename  可选，自定义文件名（如 logo.png）',
      '  folder    可选，子目录（如 album/2026）',
      '  channel   可选，telegram / cfr2 / s3 / discord / huggingface / webdav',
      '返回：{ ok, file: { id, name, size, type, at, url, fullUrl } }',
      '',
      '【我的文件】GET /api/u/files?page=1&size=30&q=关键词',
      '【删除文件】DELETE /api/u/files?id=<文件ID>',
      '',
      '【固定链接列表】GET /api/u/links',
      '【创建固定链接】POST /api/u/links',
      '{ "alias": "avatar", "id": "logo.png" }',
      '【更新目标】PUT /api/u/links',
      '{ "alias": "avatar", "id": "logo-v2.png" }',
      '【删除固定链接】DELETE /api/u/links?alias=avatar',
      '',
      '固定链接访问：GET /s/<alias>  → 302 跳转到当前目标文件。',
      '',
      '【只读分享】GET /api/u/share',
      '【开启/关闭/重生成】POST /api/u/share',
      '{ "enabled": true }  开启（已有则复用）',
      '{ "enabled": true, "rotate": true }  重新生成，旧链接立即作废',
      '{ "enabled": false }  关闭',
      '分享页地址：https://taimg.y4cc.cc/g/<token>',
      '分享数据接口：GET /api/g/<token>?page=1&size=30（只读，无需登录）'
    ].join('\\n');
    $('docs').textContent=docs;
  }
  $('segLogin').onclick=function(){ $('segLogin').className='on'; $('segReg').className=''; $('loginForm').style.display='block'; $('regForm').style.display='none'; };
  $('segReg').onclick=function(){ $('segReg').className='on'; $('segLogin').className=''; $('regForm').style.display='block'; $('loginForm').style.display='none'; };
  $('loginForm').onsubmit=function(ev){
    ev.preventDefault();
    api('/api/u/login',{method:'POST',body:JSON.stringify({username:$('loginUser').value,password:$('loginPass').value})})
      .then(function(d){ token=d.token; localStorage.setItem('memberToken',token); toast('登录成功'); boot(); })
      .catch(function(e){ toast(e.message); });
  };
  $('regForm').onsubmit=function(ev){
    ev.preventDefault();
    api('/api/u/register',{method:'POST',body:JSON.stringify({username:$('regUser').value,displayName:$('regName').value,password:$('regPass').value,code:$('regCode').value})})
      .then(function(d){ token=d.token; localStorage.setItem('memberToken',token); toast('注册成功'); boot(); })
      .catch(function(e){ toast(e.message); });
  };
  $('logout').onclick=function(ev){
    ev.preventDefault();
    api('/api/u/logout',{method:'POST'}).catch(function(){}).then(function(){ token=''; localStorage.removeItem('memberToken'); me=null; showAuth(); });
  };
  document.querySelectorAll('.tabs button').forEach(function(b){
    b.onclick=function(){
      document.querySelectorAll('.tabs button').forEach(function(x){ x.className=''; });
      document.querySelectorAll('section.panel').forEach(function(x){ x.className='panel'; });
      b.className='on'; $('panel-'+b.getAttribute('data-tab')).className='panel on';
    };
  });
  $('fileSearch').oninput=renderFiles;
  $('upBtn').onclick=function(){
    var f=$('upFile').files[0];
    if(!f){ toast('先选一个文件'); return; }
    var fd=new FormData(); fd.append('file',f);
    var cname=($('upName').value||'').trim(); if(cname) fd.append('filename',cname);
    var folder=($('upFolder').value||'').trim(); if(folder) fd.append('folder',folder);
    $('upBtn').disabled=true; $('upMsg').textContent='上传中…';
    api('/api/u/upload',{method:'POST',body:fd}).then(function(d){
      $('upMsg').textContent=''; $('upBtn').disabled=false;
      $('upFile').value=''; $('upName').value='';
      toast('上传成功'); loadFiles(); copyText(d.file.fullUrl);
    }).catch(function(e){ $('upBtn').disabled=false; $('upMsg').textContent=''; toast(e.message); });
  };
  $('linkCreate').onclick=function(){
    var alias=($('linkAlias').value||'').trim(); var id=$('linkFile').value;
    if(!alias||!id){ toast('填别名并选择文件'); return; }
    api('/api/u/links',{method:'POST',body:JSON.stringify({alias:alias,id:id})})
      .then(function(d){ toast('已创建 '+d.link.fullUrl); $('linkAlias').value=''; loadLinks(); })
      .catch(function(e){ toast(e.message); });
  };
  $('shareOn').onclick=function(){ api('/api/u/share',{method:'POST',body:JSON.stringify({enabled:true})}).then(function(){ return loadShare(); }).then(function(){ toast('分享已开启'); }).catch(function(e){toast(e.message);}); };
  $('shareRotate').onclick=function(){ if(!confirm('重新生成后，旧分享链接会立即失效，确定？')) return; api('/api/u/share',{method:'POST',body:JSON.stringify({enabled:true,rotate:true})}).then(function(){ return loadShare(); }).then(function(){ toast('已重新生成'); }).catch(function(e){toast(e.message);}); };
  $('shareOff').onclick=function(){ api('/api/u/share',{method:'POST',body:JSON.stringify({enabled:false})}).then(function(){ return loadShare(); }).then(function(){ toast('已关闭'); }).catch(function(e){toast(e.message);}); };
  $('shareCopy').onclick=function(){ if(!$('shareUrl').value){ toast('还没开启'); return; } copyText($('shareUrl').value); };
  boot();
})();
</script>
</body>
</html>`;

export async function onRequestGet() {
    return new Response(page, {
        status: 200,
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex',
        },
    });
}
