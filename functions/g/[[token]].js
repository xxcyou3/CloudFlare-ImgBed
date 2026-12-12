const page = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>文件分享</title>
<style>
:root{color-scheme:dark;--primary:#4a5d9b;--primary-hover:#53649c;--primary-soft:rgba(74,93,155,.22);--bg:#161618;--panel:rgba(30,30,30,.5);--panel-solid:#1f1f22;--line:#34343a;--line2:#3a3a3f;--text:#fafafa;--regular:#d4d4d8;--muted:#a1a1aa;--danger:#f87171;--radius:15px;--radius-sm:12px}
*{box-sizing:border-box}
html,body{margin:0;min-height:100%;color:var(--text);font-family:Avenir,Helvetica,Arial,"PingFang SC","Microsoft YaHei",sans-serif;-webkit-font-smoothing:antialiased}
body{background:var(--bg)}
body:before{content:"";position:fixed;inset:0;z-index:-2;background:url('/img/background.de27f549.jpg') center/cover no-repeat;filter:brightness(.5) saturate(.9)}
body:after{content:"";position:fixed;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(22,22,24,.72),rgba(22,22,24,.92))}
a{color:#aebbe8}
button{font:inherit;color:inherit;cursor:pointer}
.wrap{max-width:1100px;margin:0 auto;padding:14px 16px 56px}
header.top{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:18px;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
h1{margin:0 0 6px;font-size:20px;font-weight:600;letter-spacing:.3px}
h1 b{color:#fff}
.sub{margin:0;color:var(--muted);font-size:13px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin-top:16px}
@media(min-width:640px){.grid{grid-template-columns:repeat(3,1fr)}}
@media(min-width:900px){.grid{grid-template-columns:repeat(4,1fr)}}
.card{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius-sm);overflow:hidden;display:flex;flex-direction:column;transition:transform .18s ease,border-color .18s ease;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.card:hover{transform:translateY(-2px);border-color:var(--primary)}
.thumb{display:block;width:100%;aspect-ratio:1/1;background:#101012;overflow:hidden}
.thumb img{width:100%;height:100%;object-fit:cover;display:block}
.fileicon{display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-size:34px;color:#aebbe8;background:linear-gradient(135deg,#1c1d22,#242730)}
.meta{padding:9px 10px 10px}
.name{font-size:12.5px;line-height:1.35;color:var(--text);word-break:break-all;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:34px}
.size{font-size:11px;color:var(--muted);margin-top:4px}
.more{display:block;margin:20px auto 0;padding:11px 26px;border-radius:var(--radius-sm);border:0;background:var(--primary);color:#fff;font-size:13.5px}
.more:hover{background:var(--primary-hover)}
.empty{text-align:center;color:var(--muted);padding:60px 20px;font-size:14px}
.foot{text-align:center;color:#71717a;font-size:11.5px;margin-top:34px}
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <h1><b id="owner">分享</b></h1>
    <p class="sub" id="sub">只读浏览 · 无法修改内容</p>
  </header>
  <main><div class="grid" id="grid"></div><div class="empty" id="empty" style="display:none">还没有公开的文件</div></main>
  <button class="more" id="more" style="display:none">加载更多</button>
  <p class="foot">只读分享页 · 内容由分享者维护</p>
</div>
<script>
(function(){
  var token = location.pathname.split('/').filter(Boolean).pop() || '';
  var page = 1, total = 0, loaded = 0, busy = false;
  var grid = document.getElementById('grid');
  var empty = document.getElementById('empty');
  var more = document.getElementById('more');
  var sub = document.getElementById('sub');

  function fmt(n){
    if(!n) return '0 B';
    var u=['B','KB','MB','GB']; var i=0;
    while(n>=1024 && i<u.length-1){ n/=1024; i++; }
    return (i===0? n : n.toFixed(1)) + ' ' + u[i];
  }
  function isImage(f){
    return (f.type||'').indexOf('image/')===0 || /\\.(png|jpe?g|gif|webp|svg|bmp|avif|ico)$/i.test(f.name||'');
  }
  function load(){
    if(busy) return; busy = true;
    fetch('/api/g/' + encodeURIComponent(token) + '?page=' + page, {headers:{'Accept':'application/json'}})
      .then(function(r){ return r.json().then(function(d){ return {ok:r.ok,d:d}; }); })
      .then(function(x){
        busy = false;
        if(!x.ok || !x.d.ok){ document.getElementById('owner').textContent='分享不存在'; sub.textContent = x.d.error || '链接可能已作废'; more.style.display='none'; return; }
        var d = x.d;
        document.getElementById('owner').textContent = d.owner.name + ' 的分享';
        total = d.total;
        sub.textContent = '共 ' + total + ' 个文件 · 只读浏览';
        d.files.forEach(function(f){
          var card = document.createElement('a');
          card.className = 'card';
          card.href = f.url; card.target = '_blank'; card.rel = 'noopener';
          var t = document.createElement('div'); t.className = 'thumb';
          if(isImage(f)){ var img = document.createElement('img'); img.loading='lazy'; img.src=f.url; img.alt=f.name||''; t.appendChild(img); }
          else { var ic=document.createElement('div'); ic.className='fileicon'; ic.textContent='📄'; t.appendChild(ic); }
          var m = document.createElement('div'); m.className='meta';
          var nm = document.createElement('div'); nm.className='name'; nm.textContent = f.name || f.id;
          var sz = document.createElement('div'); sz.className='size'; sz.textContent = fmt(f.size);
          m.appendChild(nm); m.appendChild(sz); card.appendChild(t); card.appendChild(m);
          grid.appendChild(card); loaded++;
        });
        empty.style.display = total === 0 ? 'block' : 'none';
        more.style.display = loaded < total ? 'block' : 'none';
        page++;
      })
      .catch(function(){ busy=false; sub.textContent='加载失败，请刷新重试'; });
  }
  more.addEventListener('click', load);
  load();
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
