import { withProjectHeaders } from './utils/projectHeaders.js';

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
