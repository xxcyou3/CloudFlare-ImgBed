/**
 * 用户中心（注册用户）—— 拆成 4 个独立页面，各自独立 URL：
 *   /user          我的文件（默认）
 *   /user/links    固定链接
 *   /user/share    只读分享
 *   /user/docs     接口文档
 * 由同一份 shell + 服务端按路由渲染不同内容区，亮暗跟随站点主题。
 */

const PAGES = [
    { key: 'files', href: '/user', label: '我的文件', desc: '上传 / 管理', icon: '&#128444;' },
    { key: 'links', href: '/user/links', label: '固定链接', desc: '不会变的短链', icon: '&#128279;' },
    { key: 'share', href: '/user/share', label: '只读分享', desc: '给别人看', icon: '&#128065;' },
    { key: 'docs', href: '/user/docs', label: '接口文档', desc: '给程序调用', icon: '&#128196;' },
];

const CSS = `<style>
:root{color-scheme:dark;--primary:#4a5d9b;--primary-hover:#53649c;--primary-soft:rgba(74,93,155,.18);
--bg:#0f0f0f;--card:#18181b;--card-line:#242428;--input:#1f1f22;--input-line:#3a3a3f;--input-hover:#4a4a52;
--text:#fafafa;--regular:#d4d4d8;--muted:#a1a1aa;--dim:#71717a;--danger:#e57373;--ok:#67c23a;
--r-card:12px;--r-btn:8px;--r-pill:999px;--r-nav:14px;--h:40px}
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
.who b{color:var(--text);font-size:13px;font-weight:600;max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.who a{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;
border-radius:50%;background:#1c1c1e;border:1px solid var(--input-line);color:var(--regular);font-size:12px}
.who a:hover{border-color:var(--primary);color:#fff}
/* 4 个入口：手机上 2 列，宽屏 4 列，不再挤成一行标签 */
.nav{display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin:2px 0 14px}
@media(min-width:620px){.nav{grid-template-columns:repeat(4,1fr)}}
.navi{display:flex;align-items:center;gap:9px;padding:11px 12px;border-radius:var(--r-nav);
background:var(--card);border:1px solid var(--card-line);transition:.15s;min-width:0}
.navi:hover{border-color:var(--input-hover);transform:translateY(-1px)}
.navi .ni{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;
border-radius:10px;background:var(--input);border:1px solid var(--input-line);font-size:15px;flex:0 0 auto}
.navi .nt{display:flex;flex-direction:column;min-width:0;line-height:1.35}
.navi .nt b{font-size:13px;font-weight:600;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.navi .nt em{font-style:normal;font-size:11px;color:var(--dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.navi.on{background:var(--primary-soft);border-color:var(--primary)}
.navi.on .ni{background:var(--primary);border-color:var(--primary);color:#fff}
.navi.on .nt b{color:#fff}
.navi.on .nt em{color:#a9b8e8}
.card{background:var(--card);border:1px solid var(--card-line);border-radius:var(--r-card);padding:16px;margin-bottom:12px}
.card h3{margin:0 0 12px;font-size:14.5px;font-weight:600;color:var(--text);
display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
label{display:block;margin:12px 0 6px;font-size:13px;color:var(--regular);font-weight:500}
input[type=text],input[type=password],input[type=file],select{
width:100%;height:var(--h);background:var(--input);border:1px solid var(--input-line);
color:var(--text);border-radius:var(--r-btn);padding:0 12px;font:inherit;font-size:13.5px;outline:none}
input[type=file]{padding:8px 10px;height:auto;line-height:1.6}
input:focus,select:focus{border-color:var(--primary)}
.hint{margin:0;font-size:12px;color:var(--dim);font-weight:400;line-height:1.6}
.btn{height:var(--h);padding:0 18px;border:1px solid var(--primary);background:var(--primary);color:#fff;
border-radius:var(--r-btn);font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;transition:.15s}
.btn:hover{background:var(--primary-hover);border-color:var(--primary-hover)}
.btn:disabled{opacity:.6;cursor:default}
.btn.ghost{background:transparent;border-color:var(--input-line);color:var(--regular);font-weight:500}
.btn.ghost:hover{border-color:var(--primary);color:#fff}
.btn.danger{background:rgba(229,115,115,.14);border-color:rgba(229,115,115,.45);color:#f0a1a1}
.btn.danger:hover{background:rgba(229,115,115,.22)}
.row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
.searchbar{margin:0 0 10px}
.searchbar input{border-radius:var(--r-pill)}
.filelist .item,.linklist .item{display:flex;align-items:center;gap:11px;padding:11px 0;
border-top:1px solid var(--card-line);flex-wrap:wrap}
.filelist .item:first-child,.linklist .item:first-child{border-top:0;padding-top:2px}
.fico{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;flex:0 0 auto;
border-radius:10px;background:var(--input);border:1px solid var(--input-line);font-size:19px;overflow:hidden}
.fico img{width:100%;height:100%;object-fit:cover}
.fmain{flex:1 1 150px;min-width:0}
.fname{font-size:13.5px;color:var(--text);font-weight:500;word-break:break-all;line-height:1.4}
.fname a{color:var(--text)}
.fname a:hover{color:#aebbe8}
.fsub{font-size:11.5px;color:var(--dim);margin-top:3px;line-height:1.5}
.acts{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;flex:0 1 auto}
@media(max-width:620px){.acts{flex:1 1 100%;justify-content:flex-start;margin-top:2px}}
.acts button,.acts select{height:30px;padding:0 10px;border-radius:7px;font-size:12px;
background:var(--input);border:1px solid var(--input-line);color:var(--regular);cursor:pointer;font-family:inherit}
.acts select{max-width:140px;padding:0 6px}
.acts button:hover{border-color:var(--primary);color:#fff}
.acts button.del:hover{border-color:rgba(229,115,115,.5);color:#f0a1a1}
.badge{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:var(--r-pill);font-size:10.5px;
border:1px solid var(--input-line);color:var(--dim);vertical-align:middle}
.dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--dim);margin-right:7px}
.dot.on{background:var(--ok);box-shadow:0 0 8px rgba(103,194,58,.6)}
.sharestate{display:flex;align-items:center;font-size:12.5px;color:var(--regular);margin-bottom:12px}
.urlbox{display:flex;gap:8px;align-items:center}
.urlbox input{border-radius:var(--r-btn);font-size:12.5px;color:#aebbe8}
.urlbox button{flex:0 0 auto}
.empty{text-align:center;color:var(--dim);font-size:13px;padding:34px 12px;line-height:1.7}
pre.docs{margin:0;padding:14px;border-radius:var(--r-btn);background:var(--input);border:1px solid var(--input-line);
color:var(--regular);font-size:12px;line-height:1.75;overflow-x:auto;white-space:pre-wrap;word-break:break-word;
font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
pre.docs b{color:#aebbe8;font-weight:600}
pre.docs i{color:var(--dim);font-style:normal}
.auth{display:none;padding-top:6vh}
.auth .card{max-width:420px;margin:0 auto}
.auth .brand{box-shadow:none;margin-bottom:16px;display:inline-flex}
.seg{display:flex;gap:7px;margin-bottom:6px}
.seg button{flex:1;height:36px;border-radius:var(--r-btn);background:var(--input);
border:1px solid var(--input-line);color:var(--muted);font:inherit;font-size:13px;cursor:pointer}
.seg button.on{background:var(--primary);border-color:var(--primary);color:#fff;font-weight:600}
.auth form{margin:0}
.auth .btn{width:100%;margin-top:16px}
#toast{position:fixed;left:50%;bottom:32px;transform:translate(-50%,14px);background:rgba(28,28,30,.96);
border:1px solid var(--input-line);color:var(--text);font-size:13px;padding:11px 18px;border-radius:var(--r-pill);
box-shadow:0 10px 30px rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:.24s;z-index:99;max-width:88vw;text-align:center}
#toast.on{opacity:1;transform:translate(-50%,0)}
html:not(.dark){color-scheme:light;
--bg:#f5f6f8;--card:#ffffff;--card-line:#e4e7ed;--input:#ffffff;--input-line:#dcdfe6;--input-hover:#c8ccd4;
--text:#303133;--regular:#606266;--muted:#909399;--dim:#a8abb2;--primary-soft:rgba(74,93,155,.1)}
html:not(.dark) body:before{filter:brightness(1.06) saturate(.6);opacity:.35}
html:not(.dark) body:after{background:linear-gradient(180deg,rgba(245,246,248,.84),rgba(245,246,248,.96))}
html:not(.dark) a{color:#4a5d9b}
html:not(.dark) .who a{background:#fff}
html:not(.dark) .navi .ni{background:#f2f3f5}
html:not(.dark) .navi.on .ni{background:#4a5d9b;color:#fff}
html:not(.dark) .navi.on .nt b{color:#3a4a7d}
html:not(.dark) .navi.on .nt em{color:#4a5d9b}
html:not(.dark) .fname a{color:#303133}
html:not(.dark) .fname a:hover{color:#4a5d9b}
html:not(.dark) .acts button,html:not(.dark) .acts select{background:#fff}
html:not(.dark) .acts button:hover{border-color:#4a5d9b;color:#4a5d9b}
html:not(.dark) .btn.ghost{background:#fff}
html:not(.dark) .btn.ghost:hover{color:#4a5d9b;border-color:#4a5d9b}
html:not(.dark) .urlbox input{color:#4a5d9b}
html:not(.dark) pre.docs b{color:#4a5d9b}
html:not(.dark) #toast{background:rgba(255,255,255,.98);color:#303133;box-shadow:0 10px 30px rgba(0,0,0,.14)}
</style>`;

// 与站点同一套亮暗判定：读 vuex 里用户手动选的模式；没选过就按系统 + 22:00~06:00 算夜间
const THEME = `<script>(function(){var d=false;try{var raw=localStorage.getItem('vuex');var v=raw?JSON.parse(raw):null;if(v&&v.cusDarkMode&&v.useDarkMode!==null&&v.useDarkMode!==undefined){d=!!v.useDarkMode}else{var m=window.matchMedia('(prefers-color-scheme: dark)').matches;if(m){d=true}else{var h=(new Date()).getHours();d=(h>=22||h<6)}}}catch(e){var m2=window.matchMedia('(prefers-color-scheme: dark)').matches;d=!!m2}document.documentElement.className=d?'dark':'';})()<\/script>`;

function navHtml(current) {
    const items = PAGES.map((p) =>
        `<a class="navi${p.key === current ? ' on' : ''}" href="${p.href}">`
        + `<span class="ni">${p.icon}</span>`
        + `<span class="nt"><b>${p.label}</b><em>${p.desc}</em></span></a>`
    ).join('');
    return `<nav class="nav">${items}</nav>`;
}

/* ---------------- 我的文件 ---------------- */
const PAGE_FILES = `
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
  </div>`;

/* ---------------- 固定链接 ---------------- */
const PAGE_LINKS = `
  <div class="card">
    <h3>创建固定链接</h3>
    <p class="hint">固定地址 = 一个永远不变的短链，之后可以随时把目标换成新上传的文件。</p>
    <label>自定义别名（2-40 位，小写字母 / 数字 / 下划线 / 短横线）</label>
    <input type="text" id="linkAlias" placeholder="如 avatar">
    <label>指向哪个文件</label>
    <select id="linkFile"></select>
    <div class="row" style="margin-top:14px">
      <button class="btn" id="linkCreate">创建</button>
      <span class="hint" id="linkMsg"></span>
    </div>
  </div>
  <div class="card">
    <h3>我的固定链接 <span class="hint" id="linkStat"></span></h3>
    <div class="linklist" id="linkList"></div>
  </div>`;

/* ---------------- 只读分享 ---------------- */
const PAGE_SHARE = `
  <div class="card">
    <h3>只读分享页</h3>
    <p class="hint">把链接发给别人，对方只能浏览你的文件列表、打开文件查看，不能上传、删除或修改。随时可以重新生成让旧链接立即失效。</p>
    <div style="height:14px"></div>
    <div class="sharestate"><span class="dot" id="shareDot"></span><span id="shareState">未开启</span></div>
    <div class="urlbox">
      <input type="text" id="shareUrl" readonly placeholder="开启后生成链接">
      <button class="btn ghost" id="shareCopy">复制</button>
    </div>
    <div class="row" style="margin-top:14px">
      <button class="btn" id="shareOn">开启 / 获取链接</button>
      <button class="btn ghost" id="shareRotate">重新生成（作废旧链接）</button>
      <button class="btn danger" id="shareOff">关闭分享</button>
    </div>
  </div>`;

/* ---------------- 接口文档（服务端直出，不依赖 JS） ---------------- */
const PAGE_DOCS = `
  <div class="card">
    <h3>用户端 API 协议</h3>
    <pre class="docs"><b>鉴权</b>  <i>登录 / 注册成功返回 token，之后二选一携带：</i>
      Cookie: member_session=&lt;token&gt;
      或请求头  X-Member-Token: &lt;token&gt;
      也接受  Authorization: Bearer &lt;token&gt;

<b>注册</b>  POST /api/u/register
      Content-Type: application/json
      { "username": "3-32位字母数字_-.", "password": "6-128位",
        "displayName": "可选", "code": "站点开了邀请码时填" }
      返回 { ok, token, user }

<b>登录</b>  POST /api/u/login
      { "username": "...", "password": "..." }
      返回 { ok, token, user }

<b>退出</b>  POST /api/u/logout            <i>清掉当前会话</i>

<b>当前账号</b>  GET /api/u/me
      返回 { ok, user: { uid, username, displayName, shareEnabled } }

<b>上传</b>  POST /api/u/upload            <i>multipart/form-data</i>
      file      必填，文件本体
      filename  可选，自定义文件名（不带路径）
      folder    可选，子目录，如 album/2026
      返回 { ok, file: { id, name, size, type, url, fullUrl } }

<b>我的文件</b>  GET /api/u/files?page=1&amp;size=20&amp;q=关键字
      返回 { ok, total, page, size, files: [...] }

<b>删除文件</b>  DELETE /api/u/files?id=&lt;文件id&gt;

<b>固定链接</b>
      GET    /api/u/links                    列出我的短链
      POST   /api/u/links  { "alias": "avatar", "id": "&lt;文件id&gt;" }
      PUT    /api/u/links  { "alias": "avatar", "id": "&lt;新文件id&gt;" }
      DELETE /api/u/links?alias=avatar
      公开访问  GET /s/&lt;alias&gt;   → 302 跳到当前目标文件

<b>只读分享</b>
      GET  /api/u/share                      查状态与链接
      POST /api/u/share { "enabled": true }  开启（已有的不换）
      POST /api/u/share { "enabled": true, "rotate": true }  重新生成
      POST /api/u/share { "enabled": false } 关闭
      公开访问  GET /g/&lt;token&gt;        分享页（只能看）
      公开数据  GET /api/g/&lt;token&gt;?page=1&amp;size=30
      对分享链接发起写操作一律 405，无法改动任何内容

<b>示例</b>
      curl -X POST https://taimg.y4cc.cc/api/u/login \\
        -H "Content-Type: application/json" \\
        -d '{"username":"demo","password":"xxxxxx"}'

      curl -X POST https://taimg.y4cc.cc/api/u/upload \\
        -H "X-Member-Token: &lt;token&gt;" \\
        -F "file=@logo.png" -F "filename=logo.png"</pre>
  </div>`;

const AUTH = `
<div class="auth" id="auth">
  <div class="card">
    <div class="brand"><a class="back" href="/" title="返回图床">&#8592;</a><span>用户中心</span></div>
    <div class="seg"><button type="button" id="segLogin" class="on">登录</button><button type="button" id="segReg">注册</button></div>
    <form id="loginForm">
      <label>用户名</label>
      <input type="text" id="loginUser" autocomplete="username" placeholder="你的用户名">
      <label>密码</label>
      <input type="password" id="loginPass" autocomplete="current-password" placeholder="你的密码">
      <button class="btn" type="submit">登录</button>
    </form>
    <form id="regForm" style="display:none">
      <label>用户名（3-32 位，字母 / 数字 / _ . -）</label>
      <input type="text" id="regUser" autocomplete="username" placeholder="如 xxcyou">
      <label>显示名（可选）</label>
      <input type="text" id="regName" placeholder="给自己起个名字">
      <label>密码（6 位以上）</label>
      <input type="password" id="regPass" autocomplete="new-password" placeholder="至少 6 位">
      <label>邀请码（站点没开就不用填）</label>
      <input type="text" id="regCode" placeholder="可留空">
      <button class="btn" type="submit">注册</button>
    </form>
  </div>
</div>`;

const JS = `<script>
(function(){
  var PAGE = '__PAGE__';
  var token = localStorage.getItem('memberToken') || '';
  var me = null, files = [], links = [], share = { enabled: false, url: '' };
  function $(id){ return document.getElementById(id); }
  function toast(msg){ var t = $('toast'); if(!t) return; t.textContent = msg; t.className = 'on';
    clearTimeout(t._t); t._t = setTimeout(function(){ t.className = ''; }, 2200); }
  function fmtSize(n){ if(!n) return '0 B'; var u = ['B','KB','MB','GB'], i = 0;
    while(n >= 1024 && i < u.length-1){ n /= 1024; i++; } return (i === 0 ? n : n.toFixed(1)) + ' ' + u[i]; }
  function fmtTime(ms){ if(!ms) return ''; var d = new Date(ms);
    function p(x){ return x < 10 ? '0' + x : '' + x; }
    return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function fileUrl(id){ return '/file/' + String(id).split('/').map(encodeURIComponent).join('/'); }
  function isImg(name){ return /\\.(png|jpe?g|gif|webp|bmp|avif|svg)$/i.test(String(name||'')); }
  function copyText(text){
    if(navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(text).then(function(){ toast('已复制'); }, function(){ fallbackCopy(text); }); }
    else fallbackCopy(text);
  }
  function fallbackCopy(text){ var ta = document.createElement('textarea'); ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); toast('已复制'); }catch(e){ toast('复制失败，请长按选择'); }
    document.body.removeChild(ta); }
  function api(path, opts){
    opts = opts || {}; opts.headers = opts.headers || {};
    if(token) opts.headers['X-Member-Token'] = token;
    if(opts.body && !(opts.body instanceof FormData)) opts.headers['Content-Type'] = 'application/json';
    return fetch(path, opts).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(d){
        if(!r.ok){ var e = new Error(d.error || ('HTTP ' + r.status)); e.status = r.status; throw e; }
        return d;
      });
    });
  }
  function showAuth(){ var a = $('auth'), b = $('app'); if(a) a.style.display = 'block'; if(b) b.style.display = 'none'; }
  function showApp(){ var a = $('auth'), b = $('app'); if(a) a.style.display = 'none'; if(b) b.style.display = 'block'; }
  function boot(){
    api('/api/u/me').then(function(d){
      me = d.user; showApp();
      var u = $('uname'); if(u) u.textContent = me.displayName || me.username;
      if(PAGE === 'files') loadFiles();
      else if(PAGE === 'links'){ loadFiles(); loadLinks(); }
      else if(PAGE === 'share') loadShare();
    }).catch(function(){ showAuth(); });
  }
  function loadFiles(){
    return api('/api/u/files?size=200').then(function(d){
      files = d.files || [];
      var st = $('fileStat'); if(st) st.textContent = '共 ' + d.total + ' 个';
      if(PAGE === 'files') renderFiles();
      if(PAGE === 'links') renderFileSelect();
    }).catch(function(e){ if(e.status === 401) showAuth(); });
  }
  function renderFiles(){
    var box = $('fileList'); if(!box) return;
    var q = ($('fileSearch') && $('fileSearch').value || '').trim().toLowerCase();
    box.innerHTML = '';
    var list = files.filter(function(f){ return !q || String(f.name||'').toLowerCase().indexOf(q) >= 0; });
    if(!list.length){
      var e = document.createElement('div'); e.className = 'empty';
      e.textContent = files.length ? '没有匹配的文件' : '还没有上传过文件，上面选个文件试试';
      box.appendChild(e); return;
    }
    list.forEach(function(f){
      var row = document.createElement('div'); row.className = 'item';
      var ico = document.createElement('div'); ico.className = 'fico';
      if(isImg(f.name)){ var img = document.createElement('img'); img.src = fileUrl(f.id); img.alt = ''; ico.appendChild(img); }
      else ico.innerHTML = '&#128196;';
      var main = document.createElement('div'); main.className = 'fmain';
      var nm = document.createElement('div'); nm.className = 'fname';
      var a = document.createElement('a'); a.href = fileUrl(f.id); a.target = '_blank'; a.rel = 'noopener';
      a.textContent = f.name || f.id; nm.appendChild(a);
      var sub = document.createElement('div'); sub.className = 'fsub';
      sub.textContent = fmtSize(f.size) + (f.at ? ' · ' + fmtTime(f.at) : '');
      main.appendChild(nm); main.appendChild(sub);
      var acts = document.createElement('div'); acts.className = 'acts';
      var b1 = document.createElement('button'); b1.textContent = '复制链接';
      b1.onclick = function(){ copyText(location.origin + fileUrl(f.id)); };
      var b2 = document.createElement('button'); b2.textContent = '存为固定链接';
      b2.onclick = function(){
        var alias = prompt('给这个文件起个别名（2-40 位小写字母/数字/_/-）', String(f.name||'link').replace(/[^a-z0-9_-]/gi, '-').toLowerCase().slice(0, 20));
        if(!alias) return;
        api('/api/u/links', { method: 'POST', body: JSON.stringify({ alias: alias, id: f.id }) })
          .then(function(d){ toast('已创建 ' + d.link.fullUrl); })
          .catch(function(e){ toast(e.message); });
      };
      var b3 = document.createElement('button'); b3.className = 'del'; b3.textContent = '删除';
      b3.onclick = function(){
        if(!confirm('删除 ' + (f.name||f.id) + ' ？删除后链接会失效')) return;
        api('/api/u/files?id=' + encodeURIComponent(f.id), { method: 'DELETE' })
          .then(function(){ toast('已删除'); loadFiles(); })
          .catch(function(e){ toast(e.message); });
      };
      acts.appendChild(b1); acts.appendChild(b2); acts.appendChild(b3);
      row.appendChild(ico); row.appendChild(main); row.appendChild(acts);
      box.appendChild(row);
    });
  }
  function renderFileSelect(){
    var sel = $('linkFile'); if(!sel) return;
    sel.innerHTML = '';
    if(!files.length){ var o = document.createElement('option'); o.value = ''; o.textContent = '还没有文件，先去「我的文件」上传'; sel.appendChild(o); return; }
    files.forEach(function(f){
      var o = document.createElement('option'); o.value = f.id; o.textContent = f.name || f.id; sel.appendChild(o);
    });
  }
  function loadLinks(){
    return api('/api/u/links').then(function(d){
      links = d.links || [];
      var st = $('linkStat'); if(st) st.textContent = links.length ? '共 ' + links.length + ' 条' : '';
      renderLinks();
    }).catch(function(){});
  }
  function renderLinks(){
    var box = $('linkList'); if(!box) return;
    box.innerHTML = '';
    if(!links.length){
      var e = document.createElement('div'); e.className = 'empty';
      e.textContent = '还没有固定链接。上面填个别名、选个文件就能创建。';
      box.appendChild(e); return;
    }
    links.forEach(function(l){
      var row = document.createElement('div'); row.className = 'item';
      var ico = document.createElement('div'); ico.className = 'fico'; ico.innerHTML = '&#128279;';
      var main = document.createElement('div'); main.className = 'fmain';
      var nm = document.createElement('div'); nm.className = 'fname';
      var a = document.createElement('a'); a.href = l.url; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = '/s/' + l.alias; nm.appendChild(a);
      if(l.broken){ var bd = document.createElement('span'); bd.className = 'badge'; bd.textContent = '目标已删除'; nm.appendChild(bd); }
      var sub = document.createElement('div'); sub.className = 'fsub'; sub.textContent = '当前指向 ' + (l.name || l.id);
      main.appendChild(nm); main.appendChild(sub);
      var acts = document.createElement('div'); acts.className = 'acts';
      var b1 = document.createElement('button'); b1.textContent = '复制';
      b1.onclick = function(){ copyText(l.fullUrl); };
      var sel = document.createElement('select');
      files.forEach(function(f){
        var o = document.createElement('option'); o.value = f.id; o.textContent = f.name || f.id;
        if(f.id === l.id) o.selected = true; sel.appendChild(o);
      });
      var b2 = document.createElement('button'); b2.textContent = '换文件';
      b2.onclick = function(){
        if(!sel.value) return;
        api('/api/u/links', { method: 'PUT', body: JSON.stringify({ alias: l.alias, id: sel.value }) })
          .then(function(){ toast('已更新目标'); loadLinks(); })
          .catch(function(e){ toast(e.message); });
      };
      var b3 = document.createElement('button'); b3.className = 'del'; b3.textContent = '删除';
      b3.onclick = function(){
        if(!confirm('删除固定链接 /s/' + l.alias + ' ？')) return;
        api('/api/u/links?alias=' + encodeURIComponent(l.alias), { method: 'DELETE' })
          .then(function(){ toast('已删除'); loadLinks(); })
          .catch(function(e){ toast(e.message); });
      };
      acts.appendChild(b1); acts.appendChild(sel); acts.appendChild(b2); acts.appendChild(b3);
      row.appendChild(ico); row.appendChild(main); row.appendChild(acts);
      box.appendChild(row);
    });
  }
  function loadShare(){
    return api('/api/u/share').then(function(d){ share = d; renderShare(); }).catch(function(){});
  }
  function renderShare(){
    var dot = $('shareDot'), st = $('shareState'), url = $('shareUrl');
    if(dot) dot.className = 'dot' + (share.enabled ? ' on' : '');
    if(st) st.textContent = share.enabled ? '已开启' : '未开启';
    if(url) url.value = share.url || '';
  }
  function on(id, ev, fn){ var el = $(id); if(el) el.addEventListener(ev, fn); }
  on('segLogin', 'click', function(){ var a = $('segLogin'), b = $('segReg'), f1 = $('loginForm'), f2 = $('regForm');
    if(a) a.className = 'on'; if(b) b.className = ''; if(f1) f1.style.display = 'block'; if(f2) f2.style.display = 'none'; });
  on('segReg', 'click', function(){ var a = $('segLogin'), b = $('segReg'), f1 = $('loginForm'), f2 = $('regForm');
    if(b) b.className = 'on'; if(a) a.className = ''; if(f2) f2.style.display = 'block'; if(f1) f1.style.display = 'none'; });
  on('loginForm', 'submit', function(ev){
    ev.preventDefault();
    api('/api/u/login', { method: 'POST', body: JSON.stringify({ username: ($('loginUser')||{}).value, password: ($('loginPass')||{}).value }) })
      .then(function(d){ token = d.token; localStorage.setItem('memberToken', token); toast('登录成功'); boot(); })
      .catch(function(e){ toast(e.message); });
  });
  on('regForm', 'submit', function(ev){
    ev.preventDefault();
    api('/api/u/register', { method: 'POST', body: JSON.stringify({
      username: ($('regUser')||{}).value, displayName: ($('regName')||{}).value,
      password: ($('regPass')||{}).value, code: ($('regCode')||{}).value }) })
      .then(function(d){ token = d.token; localStorage.setItem('memberToken', token); toast('注册成功'); boot(); })
      .catch(function(e){ toast(e.message); });
  });
  on('logout', 'click', function(ev){
    ev.preventDefault();
    api('/api/u/logout', { method: 'POST' }).catch(function(){}).then(function(){
      token = ''; localStorage.removeItem('memberToken'); me = null; showAuth(); toast('已退出');
    });
  });
  on('fileSearch', 'input', renderFiles);
  on('upBtn', 'click', function(){
    var fi = $('upFile');
    var f = fi && fi.files && fi.files[0];
    if(!f){ toast('先选一个文件'); return; }
    var fd = new FormData(); fd.append('file', f);
    var cname = (($('upName') || {}).value || '').trim(); if(cname) fd.append('filename', cname);
    var folder = (($('upFolder') || {}).value || '').trim(); if(folder) fd.append('folder', folder);
    var btn = $('upBtn'), msg = $('upMsg');
    if(btn) btn.disabled = true; if(msg) msg.textContent = '上传中…';
    api('/api/u/upload', { method: 'POST', body: fd })
      .then(function(d){
        if(btn) btn.disabled = false; if(msg) msg.textContent = '';
        if(fi) fi.value = ''; if($('upName')) $('upName').value = '';
        toast('上传成功'); loadFiles(); copyText(d.file.fullUrl);
      })
      .catch(function(e){ if(btn) btn.disabled = false; if(msg) msg.textContent = ''; toast(e.message); });
  });
  on('linkCreate', 'click', function(){
    var alias = (($('linkAlias') || {}).value || '').trim();
    var id = ($('linkFile') || {}).value;
    if(!alias || !id){ toast('填别名并选择文件'); return; }
    api('/api/u/links', { method: 'POST', body: JSON.stringify({ alias: alias, id: id }) })
      .then(function(d){ toast('已创建 ' + d.link.fullUrl); if($('linkAlias')) $('linkAlias').value = ''; loadLinks(); })
      .catch(function(e){ toast(e.message); });
  });
  on('shareOn', 'click', function(){
    api('/api/u/share', { method: 'POST', body: JSON.stringify({ enabled: true }) })
      .then(function(){ return loadShare(); }).then(function(){ toast('分享已开启'); })
      .catch(function(e){ toast(e.message); });
  });
  on('shareRotate', 'click', function(){
    if(!confirm('重新生成后，旧分享链接会立即失效，确定？')) return;
    api('/api/u/share', { method: 'POST', body: JSON.stringify({ enabled: true, rotate: true }) })
      .then(function(){ return loadShare(); }).then(function(){ toast('已重新生成，旧链接已作废'); })
      .catch(function(e){ toast(e.message); });
  });
  on('shareOff', 'click', function(){
    api('/api/u/share', { method: 'POST', body: JSON.stringify({ enabled: false }) })
      .then(function(){ return loadShare(); }).then(function(){ toast('已关闭分享'); })
      .catch(function(e){ toast(e.message); });
  });
  on('shareCopy', 'click', function(){
    var v = ($('shareUrl') || {}).value;
    if(!v){ toast('还没开启'); return; }
    copyText(v);
  });
  boot();
})();
<\/script>`;

function buildHtml(pageKey) {
    const content = pageKey === 'files' ? PAGE_FILES
        : pageKey === 'links' ? PAGE_LINKS
            : pageKey === 'share' ? PAGE_SHARE
                : PAGE_DOCS;
    return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${(PAGES.find((p) => p.key === pageKey) || PAGES[0]).label} · 用户中心 · 图床</title>
${THEME}
${CSS}
</head>
<body>
<div class="wrap" id="app" style="display:none">
  <header class="top">
    <div class="brand"><a class="back" href="/" title="返回图床">&#8592;</a><span>用户中心</span></div>
    <div class="who"><b id="uname">-</b><a href="#" id="logout" title="退出登录" aria-label="退出登录">退出</a></div>
  </header>
  ${navHtml(pageKey)}
  <main>
  ${content}
  </main>
</div>
${AUTH}
<div id="toast"></div>
${JS.replace('__PAGE__', pageKey)}
</body>
</html>`;
}

export async function onRequestGet(context) {
    const { request, params } = context;
    let seg = params.page || '';
    if (Array.isArray(seg)) seg = seg.join('/');
    try {
        seg = decodeURIComponent(seg);
    } catch (e) {}
    const raw = String(seg || '').replace(/^\/+|\/+$/g, '').toLowerCase();
    const key = raw === '' || raw === 'files' ? 'files'
        : raw === 'links' ? 'links'
            : raw === 'share' ? 'share'
                : raw === 'docs' ? 'docs'
                    : null;
    if (!key) {
        return new Response('页面不存在', {
            status: 404,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
    }
    return new Response(buildHtml(key), {
        status: 200,
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex',
        },
    });
}

export async function onRequest(context) {
    return onRequestGet(context);
}
