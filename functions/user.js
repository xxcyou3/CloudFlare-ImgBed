const page = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>用户中心 · 图床</title>
<style>
:root{color-scheme:dark;--gold:#d8b46a;--gold2:#f0d79a;--purple:#b7a5e8;--bg:#0d0d10;--card:#15151b;--line:#292932;--text:#e9e6df;--muted:#98928a;--danger:#e57373}
*{box-sizing:border-box}
html,body{margin:0;background:radial-gradient(1200px 600px at 50% -10%,#1a1722 0%,var(--bg) 55%);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"PingFang SC","Microsoft YaHei",sans-serif;min-height:100%}
a{color:var(--gold)}
.wrap{max-width:860px;margin:0 auto;padding:18px 14px 70px}
header.top{display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid rgba(216,180,106,.32);border-radius:16px;padding:14px 16px;background:linear-gradient(180deg,rgba(216,180,106,.10),rgba(183,165,232,.05));position:relative;overflow:hidden}
header.top:before{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--gold),var(--purple),transparent)}
.brand{font-size:15px;letter-spacing:.5px}
.brand b{color:var(--gold2)}
.who{font-size:12.5px;color:var(--muted);text-align:right}
.who b{color:var(--gold2);display:block;font-size:13.5px}
button{font:inherit;color:inherit;cursor:pointer}
.btn{border:1px solid rgba(216,180,106,.45);background:rgba(216,180,106,.09);color:var(--gold2);border-radius:10px;padding:9px 14px;font-size:13px;transition:.15s}
.btn:hover{background:rgba(216,180,106,.16)}
.btn.ghost{border-color:var(--line);background:transparent;color:var(--text)}
.btn.small{padding:6px 10px;font-size:12px;border-radius:8px}
.btn.danger{border-color:rgba(229,115,115,.45);color:#f0a1a1;background:rgba(229,115,115,.08)}
.tabs{display:flex;gap:8px;margin:16px 0 12px;overflow:auto;padding-bottom:2px}
.tabs button{white-space:nowrap;border:1px solid var(--line);background:var(--card);color:var(--muted);border-radius:999px;padding:8px 15px;font-size:13px}
.tabs button.on{border-color:rgba(216,180,106,.6);color:var(--gold2);background:rgba(216,180,106,.1)}
section.panel{display:none}
section.panel.on{display:block}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin-bottom:12px}
.card h3{margin:0 0 10px;font-size:13.5px;color:var(--gold2);font-weight:600;letter-spacing:.4px}
label{display:block;font-size:12px;color:var(--muted);margin:9px 0 5px}
input[type=text],input[type=password],input[type=file],select,textarea{width:100%;background:#0f0f14;border:1px solid var(--line);color:var(--text);border-radius:9px;padding:10px 11px;font-size:13.5px;outline:none}
input:focus,select:focus{border-color:rgba(216,180,106,.55)}
.row{display:flex;gap:8px;align-items:center}
.row > *{min-width:0}
.filelist .item,.linklist .item{border-top:1px solid var(--line);padding:11px 2px;display:flex;gap:10px;align-items:center}
.filelist .item:first-child,.linklist .item:first-child{border-top:0}
.fico{width:38px;height:38px;flex:0 0 38px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#14141a,#1d1a25);border:1px solid var(--line);font-size:17px}
.fmain{flex:1;min-width:0}
.fname{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fname a{color:var(--text);text-decoration:none}
.fsub{font-size:11.5px;color:var(--muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.acts{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.acts button{border:1px solid var(--line);background:transparent;color:var(--muted);border-radius:7px;padding:5px 8px;font-size:11.5px}
.acts button:hover{color:var(--gold2);border-color:rgba(216,180,106,.45)}
.hint{font-size:11.5px;color:var(--muted);line-height:1.6}
.badge{display:inline-block;padding:2px 7px;border-radius:999px;font-size:10.5px;border:1px solid rgba(183,165,232,.4);color:var(--purple);margin-left:6px}
.urlbox{display:flex;gap:8px;margin-top:8px}
.urlbox input{font-size:12px;color:var(--gold2)}
pre.docs{white-space:pre-wrap;word-break:break-all;background:#0f0f14;border:1px solid var(--line);border-radius:12px;padding:13px;font-size:11.5px;line-height:1.65;color:#cfc9bf;overflow:auto}
.auth{max-width:420px;margin:8vh auto 0}
.seg{display:flex;background:#101015;border:1px solid var(--line);border-radius:11px;padding:4px;margin-bottom:14px}
.seg button{flex:1;border:0;background:transparent;color:var(--muted);padding:8px;border-radius:8px;font-size:13px}
.seg button.on{background:rgba(216,180,106,.14);color:var(--gold2)}
.auth .btn{width:100%;margin-top:14px;padding:11px}
#toast{position:fixed;left:50%;bottom:30px;transform:translateX(-50%) translateY(20px);background:#20202a;border:1px solid rgba(216,180,106,.45);color:var(--gold2);padding:10px 16px;border-radius:10px;font-size:13px;opacity:0;pointer-events:none;transition:.22s;z-index:99;max-width:86vw;text-align:center}
#toast.on{opacity:1;transform:translateX(-50%) translateY(0)}
.empty{text-align:center;color:var(--muted);font-size:12.5px;padding:26px 10px}
.searchbar{margin-bottom:10px}
.sharestate{display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:8px}
.dot{width:8px;height:8px;border-radius:50%;background:#666;display:inline-block}
.dot.on{background:#7bd88f;box-shadow:0 0 8px rgba(123,216,143,.8)}
@media(max-width:560px){.filelist .item,.linklist .item{align-items:flex-start;flex-wrap:wrap}.acts{justify-content:flex-start;margin-top:8px}.fmain{flex-basis:calc(100% - 48px)}}
</style>
</head>
<body>
<div class="wrap" id="app" style="display:none">
  <header class="top">
    <div class="brand">图床 · <b>用户中心</b></div>
    <div class="who"><b id="uname">-</b><a href="#" id="logout" style="color:var(--muted);font-size:11.5px;text-decoration:none">退出登录</a></div>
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
    <div class="brand" style="margin-bottom:12px">图床 · <b>用户中心</b></div>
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
