import { withProjectHeaders } from './utils/projectHeaders.js';

// 首页右下角的「用户中心 · 登录」快捷入口（新增文件，不改上游前端）
const MEMBER_ENTRY = `<div id="memberEntry" style="position:fixed;right:14px;bottom:18px;z-index:2147483000"><a href="/user" aria-label="用户中心" style="display:inline-flex;align-items:center;gap:7px;padding:10px 15px;border-radius:12px;background:#4a5d9b;border:1px solid rgba(255,255,255,.08);color:#fff;font:600 13px/1.1 Avenir,Helvetica,Arial,'PingFang SC','Microsoft YaHei',sans-serif;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.35)"><span style="font-size:14px;line-height:1">&#128100;</span><span>用户中心 · 登录</span></a></div>`;

// 把「注册用户」挂进后台顶部的页面切换器（和文件管理/用户管理/系统设置同一排），不再用外置悬浮按钮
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
    if (html.includes('id="memberEntry"')) return html;
    const idx = html.lastIndexOf('</body>');
    return idx === -1 ? html + MEMBER_ENTRY : html.slice(0, idx) + MEMBER_ENTRY + html.slice(idx);
}

// 自定义适配器通过请求上下文声明平台；Pages 使用原生 Functions 入口。
// 覆盖同名环境变量，避免用户配置将 Pages/Workers 误判为 Node。
export async function onRequest(context) {
    const runtime = context.data.serverRuntime;
    context.env.SERVER_RUNTIME = runtime === 'node' || runtime === 'worker' ? runtime : 'pages';
    let response = withProjectHeaders(await context.next());

    const request = context.request;
    const pathname = new URL(request.url).pathname;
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
        response = new Response(injectMemberEntry(html), {
            status: response.status,
            statusText: response.statusText,
            headers
        });
    }
    return response;
}
