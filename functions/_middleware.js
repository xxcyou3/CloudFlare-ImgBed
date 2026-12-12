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
// 首页顶部的「用户主页」信息条：已登录显示用户名/文件数/占用 + 快捷入口，游客不显示。
// CSS 用 html.dark 区分亮暗，和站点自身主题开关同步。
const USERBAR = `<style id="qlaUserBarCss">
#qlaUserBar{position:fixed;top:0;left:0;right:0;z-index:1800;display:none;background:rgba(255,255,255,.94);border-bottom:1px solid rgba(0,0,0,.07);color:#303133;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
html.dark #qlaUserBar{background:rgba(24,24,27,.94);border-bottom-color:#2a2a2e;color:#fafafa}
#qlaUserBar .in{max-width:1100px;margin:0 auto;display:flex;align-items:center;gap:9px;padding:7px 13px;font-size:13px;line-height:1.2;font-family:Avenir,Helvetica,Arial,'PingFang SC','Microsoft YaHei',sans-serif;flex-wrap:nowrap;overflow:hidden}
#qlaUserBar .av{width:26px;height:26px;border-radius:50%;background:#4a5d9b;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;flex:0 0 auto;text-transform:uppercase}
#qlaUserBar .hi{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#qlaUserBar .hi b{font-weight:600}
#qlaUserBar .meta{color:#909399;font-size:11.5px;white-space:nowrap;flex:0 0 auto}
html.dark #qlaUserBar .meta{color:#a1a1aa}
#qlaUserBar .sp{flex:1 1 auto;min-width:4px}
#qlaUserBar .lnk,#qlaUserBar .quit{flex:0 0 auto;display:inline-flex;align-items:center;height:28px;padding:0 11px;border-radius:999px;font-size:12.5px;text-decoration:none;cursor:pointer;border:1px solid transparent;background:transparent;font-family:inherit}
#qlaUserBar .lnk{color:#4a5d9b;border-color:rgba(74,93,155,.45);background:rgba(74,93,155,.08)}
#qlaUserBar .lnk:hover{background:rgba(74,93,155,.18)}
html.dark #qlaUserBar .lnk{color:#a9b8e8;border-color:rgba(74,93,155,.6);background:rgba(74,93,155,.16)}
#qlaUserBar .lnk.main{background:#4a5d9b;color:#fff;border-color:#4a5d9b}
#qlaUserBar .quit{color:#909399;background:transparent;border-color:rgba(0,0,0,.1)}
#qlaUserBar .quit:hover{color:#e5484d;border-color:rgba(229,72,77,.5)}
html.dark #qlaUserBar .quit{color:#a1a1aa;border-color:#3a3a3f}
@media (max-width:560px){#qlaUserBar .meta{display:none}#qlaUserBar .lnk.share{display:none}}
</style>
<div id="qlaUserBar"><div class="in">
  <span class="av" id="qlaAv">U</span>
  <span class="hi">你好，<b id="qlaName">用户</b></span>
  <span class="meta" id="qlaMeta"></span>
  <span class="sp"></span>
  <a class="lnk main" href="/user">我的后台</a>
  <a class="lnk share" href="/user/share">分享</a>
  <button class="quit" id="qlaQuit" type="button">退出</button>
</div></div>
<script>(function(){
  var bar = document.getElementById('qlaUserBar');
  var state = null;
  function esc(t){ return String(t == null ? '' : t); }
  function fmtSize(n){
    n = Number(n) || 0;
    if (n < 1024) return n + ' B';
    var u = ['KB','MB','GB','TB'], i = -1;
    do { n = n / 1024; i++; } while (n >= 1024 && i < u.length - 1);
    return n.toFixed(1) + ' ' + u[i];
  }
  function apply(){
    if (!state) { bar.style.display = 'none'; document.documentElement.style.setProperty('--qla-bar-h','0px'); return; }
    var u = state.user, st = state.stats;
    document.getElementById('qlaAv').textContent = (u.displayName || u.username || 'U').slice(0, 1);
    document.getElementById('qlaName').textContent = u.displayName || u.username;
    document.getElementById('qlaMeta').textContent = st.fileCount + ' 个文件 · ' + fmtSize(st.totalSize);
    bar.style.display = 'block';
    var h = bar.offsetHeight || 40;
    document.documentElement.style.setProperty('--qla-bar-h', h + 'px');
    document.body.style.paddingTop = h + 'px';
  }
  function load(){
    return fetch('/api/u/home?cb=' + Date.now(), { credentials: 'include', cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('guest'); return r.json(); })
      .then(function (d) { state = d; apply(); })
      .catch(function () { state = null; apply(); });
  }
  document.getElementById('qlaQuit').addEventListener('click', function () {
    fetch('/api/u/logout', { method: 'POST', credentials: 'include' })
      .catch(function () {})
      .then(function () {
        try { localStorage.removeItem('memberToken'); } catch (e) {}
        location.reload();
      });
  });
  // 首页上传完成后刷新统计（上游前端走 XHR）
  var OX = window.XMLHttpRequest;
  if (OX && OX.prototype && OX.prototype.open && !window.__qlaXhrHooked) {
    window.__qlaXhrHooked = 1;
    var open0 = OX.prototype.open;
    OX.prototype.open = function (m, u) {
      this.__qlaUpload = String(m || '').toUpperCase() === 'POST' && String(u || '').indexOf('/upload') >= 0;
      return open0.apply(this, arguments);
    };
    var send0 = OX.prototype.send;
    OX.prototype.send = function () {
      var self = this;
      if (self.__qlaUpload) {
        self.addEventListener('load', function () { setTimeout(load, 900); });
      }
      return send0.apply(this, arguments);
    };
  }
  if (window.fetch && !window.__qlaFetchHooked) {
    window.__qlaFetchHooked = 1;
    var of = window.fetch;
    window.fetch = function (input, init) {
      var p = of.apply(this, arguments);
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (method === 'POST' && url.indexOf('/upload') >= 0) {
          p.then(function () { setTimeout(load, 900); }).catch(function () {});
        }
      } catch (e) {}
      return p;
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();</` + `script>`;

function injectUserBar(html) {
    if (html.includes('id="qlaUserBar"')) return html;
    const idx = html.lastIndexOf('</body>');
    return idx === -1 ? html + USERBAR : html.slice(0, idx) + USERBAR + html.slice(idx);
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
        response = new Response(injectMemberEntry(injectUserBar(html)), {
            status: response.status,
            statusText: response.statusText,
            headers
        });
    }
    return response;
}
