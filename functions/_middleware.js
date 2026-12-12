import { withProjectHeaders } from './utils/projectHeaders.js';
import { getMember, addFileToIndex, db } from './utils/userSystem.js';

// 首页右上角「⋯」菜单里的「用户中心」入口（注入项，Vue 重渲染自动补回）
const MEMBER_NAV = `<script>(function(){
    var ICON = 'M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512H418.3c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304H178.3z';
    function isHomeMenu(menu){
        var t = menu.textContent || '';
        return t.indexOf('粘贴上传') >= 0 || t.indexOf('上传记录') >= 0 || t.indexOf('查看文档') >= 0;
    }
    function makeItem(){
        var ns = 'http://www.w3.org/2000/svg';
        var li = document.createElement('li');
        li.className = 'el-dropdown-menu__item';
        li.setAttribute('data-qla', 'member');
        li.setAttribute('role', 'menuitem');
        li.setAttribute('tabindex', '-1');
        li.setAttribute('aria-disabled', 'false');
        var svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('class', 'svg-inline--fa fa-user');
        svg.setAttribute('viewBox', '0 0 448 512');
        svg.setAttribute('data-icon', 'user');
        svg.setAttribute('aria-hidden', 'true');
        svg.style.cssText = 'width:16px;margin-right:8px;text-align:center';
        var path = document.createElementNS(ns, 'path');
        path.setAttribute('fill', 'currentColor');
        path.setAttribute('d', ICON);
        svg.appendChild(path);
        li.appendChild(svg);
        li.appendChild(document.createTextNode('用户中心'));
        li.addEventListener('click', function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            window.location.href = '/user';
        }, true);
        return li;
    }
    function install(){
        var menus = document.querySelectorAll('.el-dropdown-menu');
        for (var i = 0; i < menus.length; i++) {
            var menu = menus[i];
            if (!isHomeMenu(menu)) continue;
            if (menu.querySelector('[data-qla="member"]')) continue;
            menu.insertBefore(makeItem(), menu.firstChild);
        }
    }
    install();
    var mo = new MutationObserver(function(){ install(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setInterval(install, 1200);
})();</` + `script>`;

// 把「注册用户」挂进后台顶部的页面切换器（和文件管理/用户管理/系统设置同一排），不再用外置悬浮按钮
// 首页「用户模式」区块：登录后在 #app 之前插入一块用户主页（名字/统计/最近文件/快捷入口），
// 未登录完全不渲染 → 首页保持原本的游客上传页。
const USERHOME = `<style id="qlaHomeCss">
#qlaHome{display:none;padding:16px 14px 4px;font-family:Avenir,Helvetica,Arial,'PingFang SC','Microsoft YaHei',sans-serif}
#qlaHome .qh-card{max-width:1000px;margin:0 auto;background:#ffffff;border:1px solid #e4e7ed;border-radius:15px;padding:15px 16px;box-shadow:0 6px 22px rgba(0,0,0,.06)}
html.dark #qlaHome .qh-card{background:#18181b;border-color:#242428;box-shadow:0 6px 22px rgba(0,0,0,.4)}
#qlaHome .qh-head{display:flex;align-items:center;gap:11px;flex-wrap:wrap}
#qlaHome .qh-av{width:44px;height:44px;border-radius:50%;background:#4a5d9b;color:#fff;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:600;flex:0 0 auto;text-transform:uppercase}
#qlaHome .qh-id{flex:1 1 150px;min-width:0}
#qlaHome .qh-hi{font-size:17px;font-weight:600;color:#303133;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.dark #qlaHome .qh-hi{color:#fafafa}
#qlaHome .qh-hi b{color:#4a5d9b}
html.dark #qlaHome .qh-hi b{color:#a9b8e8}
#qlaHome .qh-sub{margin-top:3px;font-size:12px;color:#909399;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html.dark #qlaHome .qh-sub{color:#a1a1aa}
#qlaHome .qh-btns{display:flex;gap:7px;flex:0 0 auto}
#qlaHome .qh-btn{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 14px;border-radius:8px;border:1px solid #dcdfe6;background:#fff;color:#606266;font-size:12.5px;font-family:inherit;text-decoration:none;cursor:pointer;white-space:nowrap}
#qlaHome .qh-btn:hover{border-color:#4a5d9b;color:#4a5d9b}
html.dark #qlaHome .qh-btn{background:#1f1f22;border-color:#3a3a3f;color:#d4d4d8}
html.dark #qlaHome .qh-btn:hover{border-color:#4a5d9b;color:#a9b8e8}
#qlaHome .qh-btn.main{background:#4a5d9b;border-color:#4a5d9b;color:#fff}
#qlaHome .qh-btn.main:hover{background:#53649c;border-color:#53649c;color:#fff}
#qlaHome .qh-sec{margin-top:14px;padding-top:12px;border-top:1px solid #ebeef5}
html.dark #qlaHome .qh-sec{border-top-color:#26262b}
#qlaHome .qh-sec-t{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;color:#909399;margin-bottom:9px}
html.dark #qlaHome .qh-sec-t{color:#a1a1aa}
#qlaHome .qh-sec-t a{color:#4a5d9b;text-decoration:none;font-size:12px}
html.dark #qlaHome .qh-sec-t a{color:#a9b8e8}
#qlaHome .qh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,1fr));gap:8px}
#qlaHome .qh-cell{position:relative;display:block;aspect-ratio:1/1;border-radius:10px;overflow:hidden;background:#f5f7fa;border:1px solid #ebeef5;text-decoration:none}
html.dark #qlaHome .qh-cell{background:#111113;border-color:#26262b}
#qlaHome .qh-cell img{width:100%;height:100%;object-fit:cover;display:block}
#qlaHome .qh-ico{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:26px;color:#a9b8e8;background:linear-gradient(135deg,#eef1f8,#e3e8f5)}
html.dark #qlaHome .qh-ico{background:linear-gradient(135deg,#1c1c22,#262a34)}
#qlaHome .qh-empty{font-size:12.5px;color:#909399;padding:6px 0}
html.dark #qlaHome .qh-empty{color:#71717a}
@media (max-width:520px){#qlaHome .qh-btns{flex:1 1 100%;justify-content:flex-end;margin-top:2px}}
</style>
<div id="qlaHome"><div class="qh-card">
  <div class="qh-head">
    <div class="qh-av" id="qhAv">U</div>
    <div class="qh-id">
      <div class="qh-hi">你好，<b id="qhName">用户</b></div>
      <div class="qh-sub" id="qhSub"></div>
    </div>
    <div class="qh-btns">
      <a class="qh-btn main" href="/user">我的后台</a>
      <button class="qh-btn" id="qhQuit" type="button">退出</button>
    </div>
  </div>
  <div class="qh-sec">
    <div class="qh-sec-t"><span>我的最近上传</span><a href="/user">全部文件 ›</a></div>
    <div class="qh-grid" id="qhGrid"></div>
    <div class="qh-empty" id="qhEmpty" style="display:none">还没有上传过文件，下面就是上传区。</div>
  </div>
</div></div>
<script>(function(){
  var box = document.getElementById('qlaHome');
  function $(id){ return document.getElementById(id); }
  function fmtSize(n){
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    var u = ['KB','MB','GB','TB'], i = -1;
    do { n = n / 1024; i++; } while (n >= 1024 && i < u.length - 1);
    return n.toFixed(1) + ' ' + u[i];
  }
  function mount(){
    var app = document.getElementById('app');
    if (!app || !app.parentNode) return;
    if (app.previousElementSibling !== box) app.parentNode.insertBefore(box, app);
  }
  function isImage(f){
    var t = String(f.type || '');
    if (t.indexOf('image') === 0) return true;
    return /\.(png|jpe?g|gif|webp|bmp|svg|avif)$/i.test(String(f.name || ''));
  }
  function render(d){
    var u = d.user, st = d.stats;
    $('qhAv').textContent = (u.displayName || u.username || 'U').slice(0, 1);
    $('qhName').textContent = u.displayName || u.username;
    var parts = [st.fileCount + ' 个文件', fmtSize(st.totalSize)];
    if (st.aliasCount) parts.push(st.aliasCount + ' 条固定链接');
    if (st.shareEnabled) parts.push('分享已开启');
    $('qhSub').textContent = parts.join(' · ');

    var grid = $('qhGrid');
    grid.innerHTML = '';
    var list = (d.recent || []).slice(0, 12);
    $('qhEmpty').style.display = list.length ? 'none' : 'block';
    for (var i = 0; i < list.length; i++) {
      var f = list[i];
      var a = document.createElement('a');
      a.className = 'qh-cell';
      a.href = f.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.title = f.name;
      if (isImage(f)) {
        var img = document.createElement('img');
        img.src = f.url;
        img.loading = 'lazy';
        img.alt = f.name;
        a.appendChild(img);
      } else {
        var ic = document.createElement('span');
        ic.className = 'qh-ico';
        ic.textContent = '📄';
        a.appendChild(ic);
      }
      grid.appendChild(a);
    }
    box.style.display = 'block';
    mount();
  }
  function hide(){
    box.style.display = 'none';
    if (box.parentNode) box.parentNode.removeChild(box);
  }
  function load(){
    return fetch('/api/u/home?cb=' + Date.now(), { credentials: 'include', cache: 'no-store' })
      .then(function(r){ if (!r.ok) throw new Error('guest'); return r.json(); })
      .then(function(d){ if (d && d.ok) render(d); else hide(); })
      .catch(function(){ hide(); });
  }
  $('qhQuit').addEventListener('click', function(){
    fetch('/api/u/logout', { method: 'POST', credentials: 'include' })
      .catch(function(){})
      .then(function(){
        try { localStorage.removeItem('memberToken'); } catch (e) {}
        location.reload();
      });
  });
  // 首页上传完成后刷新（上游前端走 XHR；fetch 也兜一下）
  var OX = window.XMLHttpRequest;
  if (OX && OX.prototype && !window.__qlaXhrHooked) {
    window.__qlaXhrHooked = 1;
    var open0 = OX.prototype.open, send0 = OX.prototype.send;
    OX.prototype.open = function(m, u){
      try { this.__qlaUp = String(m || '').toUpperCase() === 'POST' && String(u || '').indexOf('/upload') >= 0; } catch (e) {}
      return open0.apply(this, arguments);
    };
    OX.prototype.send = function(){
      var self = this;
      try { if (self.__qlaUp) self.addEventListener('load', function(){ setTimeout(load, 1200); }); } catch (e) {}
      return send0.apply(this, arguments);
    };
  }
  if (window.fetch && !window.__qlaFetchHooked) {
    window.__qlaFetchHooked = 1;
    var of = window.fetch;
    window.fetch = function(input, init){
      var pr = of.apply(this, arguments);
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (method === 'POST' && url.indexOf('/upload') >= 0) pr.then(function(){ setTimeout(load, 1200); }).catch(function(){});
      } catch (e) {}
      return pr;
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();</` + `script>`;

function injectUserHome(html) {
    if (html.includes('id="qlaHome"')) return html;
    const idx = html.lastIndexOf('</body>');
    return idx === -1 ? html + USERHOME : html.slice(0, idx) + USERHOME + html.slice(idx);
}

// 登录用户在首页上传的文件，自动记到他自己名下（游客上传不变）
async function attachUploadToMember(env, uid, response) {
    const ct = response.headers.get('content-type') || '';
    if (!ct.includes('json')) return response;
    const text = await response.clone().text();
    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch (e) {
        return response;
    }
    const item = Array.isArray(parsed) ? parsed[0] : parsed;
    const src = item && item.src;
    if (!src || typeof src !== 'string') return response;

    let id = src;
    const m = /\/file\/(.+)$/.exec(id);
    if (m) {
        try {
            id = decodeURIComponent(m[1]);
        } catch (e) {
            id = m[1];
        }
    } else {
        id = id.split('?')[0].split('/').pop() || id;
    }
    if (!id) return response;

    let size = 0;
    let type = '';
    try {
        const found = await db(env).getWithMetadata(id);
        const md = (found && found.metadata) || null;
        if (md) {
            size = Number(md.FileSizeBytes || 0) || 0;
            type = md.FileType || '';
        }
    } catch (e) {}

    try {
        await addFileToIndex(env, uid, {
            id,
            name: id.split('/').pop() || id,
            size,
            type,
            at: Date.now(),
            src: 'home',
        });
    } catch (e) {}

    return response;
}

const ADMIN_ROUTES = ['/dashboard', '/systemConfig', '/customerConfig', '/whiteliston', '/blockimg'];

const ADMIN_NAV = `<script>(function(){
    function countFix(n){
        var el = document.getElementById('qlaMenuCountFix');
        var css = '.page-switcher{--page-menu-count:' + n + ' !important}';
        if (!el) {
            el = document.createElement('style');
            el.id = 'qlaMenuCountFix';
            (document.head || document.documentElement).appendChild(el);
        }
        if (el.textContent !== css) el.textContent = css;
    }
    function install(){
        var sheet = document.querySelector('.page-switcher-sheet');
        if (!sheet) return false;
        var list = sheet.querySelector('.page-option-list');
        var host = list || sheet;
        if (!sheet.querySelector('[data-qla="users"]')) {
            var src = host.querySelector('.page-option');
            if (!src) return false;
            var btn = src.cloneNode(true);
            btn.setAttribute('data-qla', 'users');
            btn.classList.remove('is-current');
            btn.removeAttribute('aria-current');
            var title = btn.querySelector('.page-switcher-title');
            if (title) title.textContent = '注册用户';
            var arrow = btn.querySelector('.page-switcher-arrow');
            if (arrow && arrow.parentNode) arrow.parentNode.removeChild(arrow);
            btn.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                window.location.href = '/admin/users';
            }, true);
            host.appendChild(btn);
        }
        var target = sheet.querySelector('.page-option-list') || host;
        countFix(target.querySelectorAll('.page-option').length);
        return true;
    }
    install();
    var mo = new MutationObserver(function () { install(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setInterval(install, 1000);
})();</` + `script>`;

function injectAdminEntry(html) {
    if (html.includes('data-qla="users"')) return html;
    const idx = html.lastIndexOf('</body>');
    return idx === -1 ? html + ADMIN_NAV : html.slice(0, idx) + ADMIN_NAV + html.slice(idx);
}

function injectMemberEntry(html) {
    if (html.includes('data-qla="member"')) return html;
    const idx = html.lastIndexOf('</body>');
    return idx === -1 ? html + MEMBER_NAV : html.slice(0, idx) + MEMBER_NAV + html.slice(idx);
}

// 自定义适配器通过请求上下文声明平台；Pages 使用原生 Functions 入口。
// 覆盖同名环境变量，避免用户配置将 Pages/Workers 误判为 Node。
export async function onRequest(context) {
    const runtime = context.data.serverRuntime;
    context.env.SERVER_RUNTIME = runtime === 'node' || runtime === 'worker' ? runtime : 'pages';

    const request = context.request;
    const pathname = new URL(request.url).pathname;

    // 首页上传：如果带有效用户会话，先记下 uid，上传成功后把文件挂到他名下
    const isUploadPost = request.method === 'POST' && (pathname === '/upload' || pathname === '/upload/');
    let uploadUid = null;
    if (isUploadPost) {
        try {
            const member = await getMember(context.env, request);
            if (member) uploadUid = member.uid;
        } catch (e) {}
    }

    let response = withProjectHeaders(await context.next());

    if (isUploadPost && uploadUid && response.status === 200) {
        try {
            await attachUploadToMember(context.env, uploadUid, response);
        } catch (e) {}
    }

    const isHome = request.method === 'GET' && (pathname === '/' || pathname === '/index.html');
    const isAdminPage = request.method === 'GET' && ADMIN_ROUTES.includes(pathname);
    const contentType = response.headers.get('content-type') || '';
    if (isAdminPage && response.status === 200 && contentType.includes('text/html')) {
        const html = await response.text();
        const headers = new Headers(response.headers);
        headers.delete('content-length');
        response = new Response(injectAdminEntry(html), {
            status: response.status,
            statusText: response.statusText,
            headers
        });
    }
    if (isHome && response.status === 200 && contentType.includes('text/html')) {
        const html = await response.text();
        const headers = new Headers(response.headers);
        headers.delete('content-length');
        headers.delete('content-encoding');
        headers.delete('etag');
        headers.delete('last-modified');
        response = new Response(injectMemberEntry(injectUserHome(html)), {
            status: response.status,
            statusText: response.statusText,
            headers
        });
    }
    return response;
}
