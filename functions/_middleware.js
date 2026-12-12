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
#qlaHome{display:none;box-sizing:border-box;width:100%;position:relative;z-index:20;isolation:isolate;padding:4px 0 0;color:var(--el-text-color-primary);text-align:left;font-family:inherit}
#qlaHome .qh-inner{max-width:900px;margin:0 auto;padding:0 40px;box-sizing:border-box}
#qlaHome .qh-top{display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:0 0 6px}
#qlaHome .qh-av{width:28px;height:28px;border-radius:50%;background:var(--el-color-primary);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;flex:0 0 auto;text-transform:uppercase}
#qlaHome .qh-id{flex:1 1 130px;min-width:0}
#qlaHome .qh-hi{font-size:13.5px;font-weight:600;line-height:1.3;color:var(--el-text-color-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#qlaHome .qh-hi b{color:var(--el-color-primary)}
#qlaHome .qh-role{display:inline-block;margin-left:6px;padding:0 6px;height:17px;line-height:16px;border-radius:999px;font-size:10.5px;font-weight:500;color:var(--el-color-primary);background:var(--el-color-primary-light-9);border:1px solid var(--el-color-primary-light-7);vertical-align:1px}
#qlaHome .qh-sub{margin-top:2px;font-size:11.5px;line-height:1.45;color:var(--el-text-color-secondary)}
#qlaHome .qh-btns{display:flex;gap:2px;align-items:center;flex:0 0 auto;margin-left:auto}
#qlaHome .qh-lnk{border:0;background:transparent;padding:4px 8px;border-radius:6px;font:inherit;font-size:12.5px;color:var(--el-text-color-secondary);cursor:pointer;text-decoration:none;transition:.15s}
#qlaHome .qh-lnk:hover{color:var(--el-color-primary);background:var(--el-fill-color-light)}
#qlaHome .qh-lnk.main{color:var(--el-color-primary);font-weight:600}
#qlaHome .qh-stats{display:none}
#qlaHome .qh-stat{display:inline-flex;align-items:baseline;gap:3px}
#qlaHome .qh-stat b{color:var(--el-text-color-primary);font-weight:600;font-size:13px}
#qlaHome .qh-dot{display:inline-block;margin:0 9px;width:3px;height:3px;border-radius:50%;background:var(--el-text-color-placeholder);vertical-align:middle}
#qlaHome .qh-sec{margin-top:2px;border-top:1px solid var(--el-border-color-extra-light);padding-top:6px}
#qlaHome .qh-secHead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:1px}
#qlaHome .qh-secTitle{font-size:12.5px;font-weight:600;color:var(--el-text-color-regular)}
#qlaHome .qh-more{font-size:12px;color:var(--el-text-color-secondary);text-decoration:none}
#qlaHome .qh-toggle{border:0;background:transparent;padding:2px 6px;border-radius:5px;font:inherit;font-size:11.5px;color:var(--el-text-color-secondary);cursor:pointer}
#qlaHome .qh-toggle:hover{color:var(--el-color-primary);background:var(--el-fill-color-light)}
#qlaHome .qh-more:hover{color:var(--el-color-primary)}
#qlaHome .qh-row{display:flex;align-items:center;gap:9px;padding:5px 0}
#qlaHome .qh-row+.qh-row{border-top:1px solid var(--el-border-color-extra-light)}
#qlaHome .qh-th{width:26px;height:26px;flex:0 0 auto;border-radius:6px;overflow:hidden;display:flex;align-items:center;justify-content:center;background:var(--el-fill-color-light);color:var(--el-text-color-secondary);font-size:15px;text-decoration:none}
#qlaHome .qh-th img{width:100%;height:100%;object-fit:cover;display:block}
#qlaHome .qh-file{flex:1 1 120px;min-width:0}
#qlaHome .qh-fname{display:block;font-size:12.2px;color:var(--el-text-color-primary);text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#qlaHome .qh-fname:hover{color:var(--el-color-primary)}
#qlaHome .qh-fmeta{font-size:10.5px;color:var(--el-text-color-secondary);margin-top:1px}
#qlaHome .qh-acts{display:none}
#qlaHome .qh-mini{border:0;background:transparent;padding:3px 7px;border-radius:5px;font:inherit;font-size:11.5px;color:var(--el-text-color-secondary);cursor:pointer;transition:.15s}
#qlaHome .qh-mini:hover{color:var(--el-color-primary);background:var(--el-fill-color-light)}
#qlaHome .qh-empty{padding:13px 0 6px;font-size:12px;color:var(--el-text-color-secondary);text-align:center}
@media(max-width:520px){#qlaHome .qh-acts .qh-mini:first-child{display:none}}
body.qla-user #qlaHome{flex:0 0 auto;margin:0 0 12px}
body.qla-user #app .upload-home{height:auto;min-height:100vh}
body.qla-user #app .upload-form{flex:0 0 auto;top:0}
</style>
<div id="qlaHome">
  <div class="qh-inner">
    <div class="qh-top">
      <div class="qh-av" id="qhAv"></div>
      <div class="qh-id">
        <div class="qh-hi">你好，<b id="qhName">-</b><span class="qh-role">用户模式</span></div>
        <div class="qh-sub" id="qhSub">已登录</div>
      </div>
      <div class="qh-btns">
        <a class="qh-lnk main" href="/user">我的后台</a>
        <button class="qh-lnk" type="button" id="qhQuit">退出</button>
      </div>
    </div>
    <div class="qh-sec">
      <div class="qh-secHead"><span class="qh-secTitle">最近上传</span><span><button class="qh-toggle" type="button" id="qhToggle" style="display:none">展开</button><a class="qh-more" href="/user">全部 &rsaquo;</a></span></div>
      <div id="qhList"></div>
      <div class="qh-empty" id="qhEmpty">还没有上传过文件，上面拖一张进来试试</div>
    </div>
  </div>
</div>
<script>(function(){
  var box = document.getElementById('qlaHome');
  if (!box) return;
  function $(id){ return document.getElementById(id); }
  function fmtSize(n){ if(!n) return '0 B'; var u=['B','KB','MB','GB'],i=0;
    while(n>=1024&&i<u.length-1){ n/=1024; i++; } return (i===0?n:n.toFixed(1))+' '+u[i]; }
  function fmtTime(ms){ if(!ms) return ''; var d=new Date(ms);
    function p(x){ return x<10?'0'+x:''+x; }
    return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes()); }
  function isImage(f){ return /\\.(png|jpe?g|gif|webp|bmp|avif|svg)$/i.test(f.name||'') || /^image\\//.test(f.type||''); }
  function copyText(t){
    if(navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(t).catch(function(){ fallback(t); }); return; }
    fallback(t);
  }
  function fallback(t){ var ta=document.createElement('textarea'); ta.value=t;
    ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy'); }catch(e){} document.body.removeChild(ta); }
  function render(d){
    var u=d.user||{}, st=d.stats||{};
    $('qhName').textContent = u.displayName || u.username || '用户';
    $('qhAv').textContent = String(u.displayName || u.username || 'U').charAt(0);
    var sub=[];
    sub.push((st.fileCount||0) + ' 个文件');
    sub.push(fmtSize(st.totalSize||0));
    if (st.aliasCount) sub.push(st.aliasCount + ' 条链接');
    if (u.shareEnabled) sub.push('分享已开启');
    if (st.lastUploadAt) sub.push('最近 ' + fmtTime(st.lastUploadAt));
    $('qhSub').textContent = sub.join(' · ');
    renderList(d.recent||[]);
  }
  var lastList=[], expanded=false;
  function renderList(list){
    lastList = list;
    var wrap=$('qhList'); wrap.innerHTML='';
    var show = expanded ? list : list.slice(0,1);
    $('qhEmpty').style.display = list.length ? 'none' : 'block';
    var tg=$('qhToggle');
    if (tg){ tg.style.display = list.length>1 ? 'inline-block' : 'none'; tg.textContent = expanded ? '收起' : ('展开 '+list.length); }
    for (var i=0;i<show.length;i++){
      (function(f){
        var row=document.createElement('div'); row.className='qh-row';
        var th=document.createElement('a'); th.className='qh-th'; th.href=f.url; th.target='_blank'; th.rel='noopener';
        if (isImage(f)){ var im=document.createElement('img'); im.src=f.url; im.loading='lazy'; im.alt=f.name||''; th.appendChild(im); }
        else { th.textContent='\uD83D\uDCC4'; }
        var info=document.createElement('div'); info.className='qh-file';
        var nm=document.createElement('a'); nm.className='qh-fname'; nm.href=f.url; nm.target='_blank';
        nm.rel='noopener'; nm.textContent=f.name||f.id; nm.title=f.name||'';
        var meta=document.createElement('div'); meta.className='qh-fmeta';
        var mp=[]; if(f.size) mp.push(fmtSize(f.size)); if(f.at) mp.push(fmtTime(f.at));
        meta.textContent=mp.join(' · ');
        info.appendChild(nm); info.appendChild(meta);
        var acts=document.createElement('div'); acts.className='qh-acts';
        var b1=document.createElement('button'); b1.type='button'; b1.className='qh-mini'; b1.textContent='打开';
        b1.addEventListener('click', function(){ window.open(f.url,'_blank','noopener'); });
        var b2=document.createElement('button'); b2.type='button'; b2.className='qh-mini'; b2.textContent='复制';
        b2.addEventListener('click', function(){
          copyText(location.origin+f.url); b2.textContent='已复制';
          setTimeout(function(){ b2.textContent='复制'; }, 1500);
        });
        acts.appendChild(b1); acts.appendChild(b2);
        row.appendChild(th); row.appendChild(info); row.appendChild(acts);
        wrap.appendChild(row);
      })(show[i]);
    }
  }
  var tgl=$('qhToggle');
  if (tgl) tgl.addEventListener('click', function(){ expanded = !expanded; renderList(lastList); });
  var busy=false;
  // 放进 upload-home 内部、站点 header 之后（上传卡片之前）：
  // 避开右上角那些固定悬浮的主题/更多菜单按钮，不会和它们重叠；随内容流上下移动。
  function place(){
    if (box.__qlaGone) return true;
    var uh = document.querySelector('#app .upload-home');
    if (!uh) return false;
    var hdr = uh.querySelector('.header');
    if (!hdr) return false;
    if (box.parentNode === uh && box.previousElementSibling === hdr) return true;
    uh.insertBefore(box, hdr.nextSibling);
    return true;
  }
  // 版权条排到最底部（历史记录之后）
  function fixFooter(){
    var cont = document.querySelector('#app .container');
    if (!cont) return;
    var ft = cont.querySelector('.page-footer');
    if (ft && ft.nextElementSibling) cont.appendChild(ft);
  }
  var pend = false;
  function schedule(){
    if (pend) return;
    pend = true;
    setTimeout(function(){ pend = false; try { place(); fixFooter(); } catch (e) {} }, 200);
  }
  try {
    var mo = new MutationObserver(schedule);
    mo.observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
  var kick = 0, kickTimer = setInterval(function(){
    place(); fixFooter();
    if (++kick > 20) clearInterval(kickTimer);
  }, 400);
  function load(){
    if (busy) return; busy=true;
    fetch('/api/u/home?cb='+Date.now(), { credentials:'include', cache:'no-store' })
      .then(function(r){ if(!r.ok) throw new Error('guest'); return r.json(); })
      .then(function(d){
        render(d); place();
        try { document.body.classList.add('qla-user'); } catch (e) {}
        box.style.display='block'; busy=false;
      })
      .catch(function(){
        busy=false; box.__qlaGone=1; box.style.display='none';
        if (box.parentNode) box.parentNode.removeChild(box);
      });
  }
  var q=$('qhQuit');
  if (q) q.addEventListener('click', function(){
    fetch('/api/u/logout', { method:'POST', credentials:'include' }).catch(function(){}).then(function(){
      try { localStorage.removeItem('memberToken'); } catch(e){}
      location.reload();
    });
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function afterUpload(){ setTimeout(load, 1200); }
  if (window.XMLHttpRequest && !window.__qlaXhrHooked){
    window.__qlaXhrHooked = 1;
    var oo = XMLHttpRequest.prototype.open, os = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function(m,u){
      this.__qlaUrl = String(u||''); this.__qlaMethod = String(m||'GET').toUpperCase();
      return oo.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function(){
      var x = this;
      if (x.__qlaMethod === 'POST' && x.__qlaUrl.indexOf('/upload') >= 0) x.addEventListener('load', afterUpload);
      return os.apply(this, arguments);
    };
  }
  if (window.fetch && !window.__qlaFetchHooked){
    window.__qlaFetchHooked = 1;
    var of = window.fetch;
    window.fetch = function(input, init){
      var pr = of.apply(this, arguments);
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var method = String((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        if (method === 'POST' && url.indexOf('/upload') >= 0) pr.then(afterUpload).catch(function(){});
      } catch (e) {}
      return pr;
    };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load);
  else load();
})();
</` + `script>`;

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
