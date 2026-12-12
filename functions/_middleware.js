import { withProjectHeaders } from './utils/projectHeaders.js';

// 首页右下角的「用户中心 · 登录」快捷入口（新增文件，不改上游前端）
const MEMBER_ENTRY = `<div id="memberEntry" style="position:fixed;right:14px;bottom:18px;z-index:2147483000"><a href="/user" aria-label="用户中心" style="display:inline-flex;align-items:center;gap:7px;padding:10px 15px;border-radius:999px;background:linear-gradient(135deg,rgba(24,22,28,.95),rgba(41,34,26,.95));border:1px solid rgba(216,180,106,.6);color:#f0d79a;font:600 13px/1.1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'PingFang SC','Microsoft YaHei',sans-serif;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.38);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)"><span style="font-size:15px;line-height:1">&#128100;</span><span>用户中心 · 登录</span></a></div>`;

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
    const contentType = response.headers.get('content-type') || '';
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
