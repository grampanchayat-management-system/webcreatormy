/* नवीन वेबसाईट पाने — drag & drop. पाने IndexedDB मध्ये; GitHub वर प्रकाशन. */
(function () {
'use strict';
var W = 1100, Z = 1, pages = [], cur = null, sel = null, root, mc = '';
var $ = function (i) { return document.getElementById(i); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
var val = function (i) { var e = $(i); return e ? String(e.value || '').trim() : ''; };
try { var ipc = require('electron').ipcRenderer; ipc.on('demo-status', function (e, d) { mc = (d && d.mc) || mc; }); ipc.send('get-demo-status'); } catch (e) {}
/* पाने localStorage च्या GP_PAGE_<id> मध्ये — बॅकअप (Export/Import) व Cloud Sync मध्ये आपोआप येतात */
var PRE = 'GP_PAGE_', LIMIT = 3500000, seen = {};
function keys() { var a = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf(PRE) === 0) a.push(k); } return a.sort(); }
/* इतर पानांच्या रुंदीइतके (1100px). जुनी 800px पाने एकदाच प्रमाणात मोठी होतात */
function widen(p) {
  if (p.w === W) return p;
  var k = W / (p.w || 800), r = function (v) { return Math.round(v * k); };
  (p.els || []).forEach(function (e) { e.x = r(e.x); e.y = r(e.y); e.w = r(e.w); e.h = r(e.h); if (e.size) e.size = r(e.size); });
  if (p.cols) p.cols = p.cols.map(r);
  p.w = W; return p;
}
function load() { seen = {}; var a = []; keys().forEach(function (k) { try { var v = localStorage.getItem(k); a.push(widen(JSON.parse(v))); seen[k] = v; } catch (e) {} }); return a; }
function save() {
  try {
    pages.forEach(function (p) {
      var k = PRE + p.id, v = JSON.stringify(p);
      if (seen[k] === v || (!p.menu && !p.els.length)) return;
      var total = v.length; keys().forEach(function (o) { if (o !== k) total += localStorage.getItem(o).length; });
      if (total > LIMIT) throw new Error('पानांची जागा भरली. काही फोटो / फाईल काढा.');
      localStorage.setItem(k, v); seen[k] = v;
    });
    msg('✅ जतन झाले'); return Promise.resolve();
  } catch (e) { msg('❌ ' + e.message); alert('जतन झाले नाही: ' + e.message); return Promise.reject(e); }
}
/* आधीच्या आवृत्तीत IndexedDB मध्ये ठेवलेली पाने एकदाच हलवणे */
(function () {
  if (localStorage.getItem('GP_PAGES_MOVED')) return;
  var r = indexedDB.open('gp-pages', 1);
  r.onupgradeneeded = function () { r.result.createObjectStore('s'); };
  r.onsuccess = function () { var q = r.result.transaction('s').objectStore('s').get('pages'); q.onsuccess = function () {
    try { (q.result || []).forEach(function (p) { localStorage.setItem(PRE + p.id, JSON.stringify(p)); }); localStorage.setItem('GP_PAGES_MOVED', '1'); } catch (e) {}
  }; };
})();
function msg(m) { var e = $('pb-msg'); if (e) e.textContent = m; else alert(m); }

/* ---------- घटक (element) दाखवणे ---------- */
function inner(e, src, live) {
  var st = 'width:100%;height:100%;box-sizing:border-box;';
  if (e.t === 'image') return '<img src="' + esc(src || e.data) + '" style="' + st + 'object-fit:contain" alt="">';
  if (e.t === 'box') return '<div style="' + st + 'background:' + e.bg + ';border-radius:8px"></div>';
  var css = st + 'font-size:' + e.size + 'px;color:' + e.color + ';background:' + e.bg + ';text-align:' + e.align + ';font-weight:' + (e.bold ? 700 : 400) + ';white-space:pre-wrap;overflow:hidden;padding:6px;border-radius:8px;';
  if (e.t === 'file') return '<a href="' + esc(src || e.data) + '" download="' + esc(e.name) + '" style="display:block;text-decoration:none;' + css + '">📎 ' + esc(e.text) + '</a>';
  if (e.t === 'button') return '<a href="' + esc(/^(https?:|mailto:|tel:|[\w-]+\.html)/i.test(e.url || '') ? e.url : '#') + '" style="display:block;text-decoration:none;' + css + '">' + esc(e.text) + '</a>';
  var look = (e.border ? 'border:2px solid ' + e.color + ';' : '') + (e.square ? 'border-radius:0;' : ''), more = extra(e, css + look, src && typeof src !== 'string' ? src : [src], live);
  if (more !== null) return more;
  css += look;
  return '<div class="pb-tx" style="' + css + '">' + esc(e.text) + '</div>';
}
var MULTI = { table: 1, list: 1, marquee: 1, card: 1, faq: 1 };
function extra(e, css, srcs, live) {
  var lines = String(e.text || '').split('\n');
  var holder = function (t) { return '<div style="' + css + 'background:#e5e7eb;display:flex;align-items:center;justify-content:center">' + esc(t) + '</div>'; };
  if (e.t === 'table') return '<div style="' + css + '"><table style="width:100%;border-collapse:collapse;font:inherit;color:inherit">' + lines.map(function (l, i) { return '<tr' + (i ? '' : ' style="background:#fde7c3;font-weight:700"') + '>' + l.split('|').map(function (c) { return '<td style="border:1px solid #94a3b8;padding:5px">' + esc(c.trim()) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
  if (e.t === 'list') return '<ul style="' + css + 'margin:0;padding-left:28px">' + lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
  if (e.t === 'marquee') return '<div style="' + css + '"><marquee>' + esc(lines.join('  •  ')) + '</marquee></div>';
  if (e.t === 'faq') return '<div style="' + css + 'overflow:auto"><details' + (live ? '' : ' open') + '><summary style="font-weight:700;cursor:pointer">' + esc(lines[0]) + '</summary>' + esc(lines.slice(1).join('\n')) + '</details></div>';
  if (e.t === 'card') { var src = (srcs && srcs[0]) || e.data; return '<div style="' + css + 'box-shadow:0 2px 8px #0003">' + (src ? '<img src="' + esc(src) + '" style="width:90px;height:90px;border-radius:50%;object-fit:cover" alt=""><br>' : '') + esc(e.text) + '</div>'; }
  if (e.t === 'line') return '<div style="width:100%;border-top:4px solid ' + e.color + ';margin-top:' + Math.max(0, e.h / 2 - 2) + 'px"></div>';
  if (e.t === 'video') { var m = String(e.url || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/);
    return live && m ? '<iframe src="https://www.youtube.com/embed/' + m[1] + '" style="width:100%;height:100%;border:0" allowfullscreen></iframe>' : holder('▶ व्हिडिओ ' + (m ? '✔' : '(YouTube लिंक भरा)')); }
  if (e.t === 'map') return live && e.url ? '<iframe src="https://maps.google.com/maps?q=' + encodeURIComponent(e.url) + '&output=embed" style="width:100%;height:100%;border:0"></iframe>' : holder('📍 नकाशा: ' + (e.url || 'ठिकाणाचे नाव भरा'));
  if (e.t === 'slider') { var list = (e.imgs || []).map(function (d, i) { return (srcs && srcs[i]) || d; });
    return '<div class="sl" style="width:100%;height:100%;display:flex;overflow-x:auto;scroll-snap-type:x mandatory">' + list.map(function (d) { return '<img src="' + esc(d) + '" style="flex:0 0 100%;width:100%;height:100%;object-fit:contain;scroll-snap-align:start" alt="">'; }).join('') + '</div>'; }
  return null;
}
var pos = function (e) { return 'position:absolute;left:' + e.x + 'px;top:' + e.y + 'px;width:' + e.w + 'px;height:' + e.h + 'px;'; };
var height = function (p) { return Math.max.apply(null, [500].concat(p.els.map(function (e) { return e.y + e.h + 40; }))); };

function add(type, x, y, extra) {
  var d = { title: ['text', 500, 60, 32, 'शीर्षक', 'transparent', '#14532d'], sub: ['text', 450, 44, 22, 'उपशीर्षक', 'transparent', '#e65100'],
    text: ['text', 400, 120, 16, 'येथे मजकूर लिहा', 'transparent', '#111111'], image: ['image', 300, 220], file: ['file', 260, 44, 16, '', '#eef4ff', '#1565c0'],
    button: ['button', 180, 44, 16, 'बटण', '#e65100', '#ffffff'], box: ['box', 300, 150, 0, '', '#fff3e0'],
    table: ['table', 500, 130, 15, 'अ.क्र. | नाव | माहिती\n१ | | \n२ | | ', '#ffffff', '#111111'], list: ['list', 350, 110, 16, 'पहिला मुद्दा\nदुसरा मुद्दा', 'transparent', '#111111'],
    marquee: ['marquee', 1080, 40, 18, 'महत्त्वाची सूचना येथे लिहा', '#fff3e0', '#c62828'], card: ['card', 220, 190, 15, 'नाव\nपद\nमोबाईल', '#ffffff', '#111111'],
    faq: ['faq', 500, 110, 16, 'प्रश्न येथे लिहा\nउत्तर येथे लिहा', '#eef4ff', '#111111'], line: ['line', 500, 24, 0, '', 'transparent', '#e65100'],
    video: ['video', 400, 230], map: ['map', 400, 250], slider: ['slider', 500, 300],
    call: ['button', 200, 44, 16, '📞 फोन करा', '#1565c0', '#ffffff'], wa: ['button', 200, 44, 16, '💬 WhatsApp', '#128c4a', '#ffffff'] }[type];
  var e = { t: d[0], w: d[1], h: d[2], size: d[3], text: d[4], bg: d[5], color: d[6], align: type === 'list' ? 'left' : 'center', bold: type === 'title' || type === 'sub' };
  for (var k in extra) e[k] = extra[k];
  e.x = Math.max(0, Math.min(W - e.w, Math.round(x))); e.y = Math.max(0, Math.round(y));
  cur.els.push(e); sel = e; draw();
}
function shrink(f, done) {
  var r = new FileReader(); r.onload = function () { var im = new Image(); im.onload = function () {
    var k = Math.min(1, 1000 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
    cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
    done(cv.toDataURL('image/webp', 0.75)); }; im.src = r.result; }; r.readAsDataURL(f);
}
function images(many, done) {
  var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = many;
  i.onchange = function () { var out = [], n = i.files.length; Array.prototype.forEach.call(i.files, function (f, k) { shrink(f, function (d) { out[k] = d; if (!--n) done(out); }); }); }; i.click();
}
function pickFile(type, x, y, file) {
  var go = function (f) {
    if (!f) return;
    var r = new FileReader();
    if (type !== 'image') {
      if (f.size > 1024 * 1024) return alert('फाईल 1 MB पेक्षा लहान हवी.');
      r.onload = function () { add(type, x, y, { data: r.result, name: f.name, text: f.name }); };
    } else r.onload = function () {
      var im = new Image(); im.onload = function () {
        var k = Math.min(1, 1200 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        add(type, x, y, { data: cv.toDataURL('image/webp', 0.8), name: 'photo.webp' });
      }; im.src = r.result;
    };
    r.readAsDataURL(f);
  };
  if (file) return go(file);
  var i = document.createElement('input'); i.type = 'file'; if (type === 'image') i.accept = 'image/*'; i.onchange = function () { go(i.files[0]); }; i.click();
}
function place(type, x, y) { if (type === 'slider') return images(true, function (l) { add(type, x, y, { imgs: l }); }); if (type === 'image' || type === 'file') pickFile(type, x, y); else add(type, x, y); }

function draw() {
  var c = $('pb-canvas'); c.innerHTML = ''; c.style.display = cur ? '' : 'none';
  $('pb-list').innerHTML = pages.map(function (p, i) { return '<option value="' + i + '"' + (p === cur ? ' selected' : '') + '>' + esc(p.menu || 'नवीन पान') + '</option>'; }).join('');
  if (!cur) return;
  ['menu', 'title', 'sub', 'bg'].forEach(function (k) { if (document.activeElement !== $('pb-' + k)) $('pb-' + k).value = cur[k]; });
  Z = Math.min(1, (window.innerWidth - 16) / W); c.parentNode.style.zoom = Z; c.parentNode.parentNode.style.padding = '8px';
  c.style.background = cur.bg; c.style.height = height(cur) + 'px';
  $('pb-head').innerHTML = '<div style="font-size:30px;font-weight:700;color:#14532d">' + esc(cur.title) + '</div><div style="font-size:18px;color:#e65100">' + esc(cur.sub) + '</div>';
  cur.els.forEach(function (e) {
    var b = document.createElement('div'); b.className = 'pb-el'; b.style.cssText = pos(e) + 'overflow:hidden;outline:' + (e === sel ? '2px solid #1565c0' : '1px dashed #bbb');
    b.innerHTML = inner(e) + '<span title="ओढा" style="position:absolute;left:0;top:0;background:#1565c0;color:#fff;cursor:move;padding:8px 14px;font-size:26px;line-height:1;touch-action:none">✥</span><span class="rs" style="position:absolute;right:0;bottom:0;background:#e65100;color:#fff;padding:8px 14px;font-size:26px;line-height:1;touch-action:none">⤡</span>';
    b.onclick = function (ev) { ev.preventDefault(); };
    b.onpointerdown = function (ev) {
      if (sel !== e) { sel = e; Array.prototype.forEach.call(c.querySelectorAll('.pb-el'), function (n) { n.style.outline = '1px dashed #bbb'; }); b.style.outline = '2px solid #1565c0'; props(); }
      var tx = b.querySelector('.pb-tx');
      var size = ev.target.className === 'rs';
      if (ev.target.tagName !== 'SPAN') return;
      var sx = ev.clientX, sy = ev.clientY, ox = e.x, oy = e.y, ow = e.w, oh = e.h;
      var mv = function (m) { var dx = (m.clientX - sx) / Z, dy = (m.clientY - sy) / Z;
        if (size) { e.w = Math.max(60, Math.min(W - e.x, ow + dx)); e.h = Math.max(24, oh + dy); b.style.width = e.w + 'px'; b.style.height = e.h + 'px'; return; }
        e.x = Math.max(0, Math.min(W - e.w, ox + dx)); e.y = Math.max(0, oy + dy); b.style.left = e.x + 'px'; b.style.top = e.y + 'px'; };
      var up = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); c.style.height = height(cur) + 'px'; };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    };
    var tx = b.querySelector('.pb-tx');
    if (tx) { tx.contentEditable = 'plaintext-only'; tx.oninput = function () { e.text = tx.innerText; }; }
    c.appendChild(b);
  });
  drawCols(c);
  props();
}
function props() {
  var p = $('pb-props'); p.style.visibility = sel ? '' : 'hidden'; if (!sel) return;
  $('pb-size').value = sel.size || 16; $('pb-color').value = sel.color || '#111111';
  $('pb-url').style.display = sel.t === 'button' ? '' : 'none'; $('pb-url').value = sel.url || '';
  $('pb-label').style.display = /button|file/.test(sel.t) ? '' : 'none'; $('pb-label').value = sel.text || '';
  $('pb-url').style.display = /button|video|map/.test(sel.t) ? '' : 'none';
  $('pb-url').placeholder = sel.t === 'video' ? 'YouTube लिंक' : sel.t === 'map' ? 'गाव, तालुका, जिल्हा' : 'लिंक https:// tel: mailto:';
  $('pb-content').style.display = MULTI[sel.t] ? '' : 'none'; if (document.activeElement !== $('pb-content')) $('pb-content').value = sel.text || '';
  $('pb-img').style.display = /image|card|slider/.test(sel.t) ? '' : 'none';
}

/* ---------- उभे भाग (partition) ---------- */
function edges() { return [0].concat((cur.cols || []).slice().sort(function (a, b) { return a - b; }), [W]); }
function addCol() {
  if (!cur) return;
  var e = edges(), best = 0; for (var i = 1; i < e.length - 1; i++) if (e[i + 1] - e[i] > e[best + 1] - e[best]) best = i;
  if (e[best + 1] - e[best] < 120) return msg('❌ आणखी भागासाठी जागा नाही');
  cur.cols = (cur.cols || []).concat(Math.round((e[best] + e[best + 1]) / 2)); draw();
}
function fitCol() {
  if (!sel) return;
  var e = edges(), mid = sel.x + sel.w / 2, i = 0; while (i < e.length - 2 && mid > e[i + 1]) i++;
  sel.x = e[i] + 8; sel.w = e[i + 1] - e[i] - 16; draw();
}
function drawCols(c) {
  (cur.cols || []).forEach(function (x, i) {
    var d = document.createElement('div'); d.title = 'ओढून सरकवा • दोनदा क्लिक केल्यास निघेल';
    d.style.cssText = 'position:absolute;top:0;bottom:0;width:12px;cursor:col-resize;touch-action:none;left:' + (x - 6) + 'px';
    d.innerHTML = '<div style="position:absolute;left:5px;top:0;bottom:0;width:2px;background:#94a3b8"></div>';
    d.onpointerdown = function (ev) {
      ev.preventDefault(); var sx = ev.clientX, ox = cur.cols[i];
      var mv = function (m) { cur.cols[i] = Math.max(40, Math.min(W - 40, ox + (m.clientX - sx) / Z)); d.style.left = (cur.cols[i] - 6) + 'px'; };
      var up = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    };
    d.ondblclick = function () { cur.cols.splice(i, 1); draw(); };
    c.insertBefore(d, c.firstChild);
  });
}

/* ---------- मागे / पुढे, पूर्वावलोकन ---------- */
var hist = {};
function snap() { if (!cur) return; var h = hist[cur.id] || (hist[cur.id] = { a: [], i: -1 }), v = JSON.stringify(cur);
  if (h.a[h.i] !== v) { h.a.length = h.i + 1; h.a.push(v); if (h.a.length > 30) h.a.shift(); h.i = h.a.length - 1; } }
function step(d) { snap(); var h = cur && hist[cur.id]; if (!h || !h.a[h.i + d]) return; h.i += d; var p = JSON.parse(h.a[h.i]); pages[pages.indexOf(cur)] = p; cur = p; sel = null; draw(); }
function preview() {
  if (!cur) return;
  var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:99995;background:#000a;display:flex;flex-direction:column;padding:12px';
  o.innerHTML = '<button type="button" class="btn btn-sf" style="align-self:flex-end">✖ पूर्वावलोकन बंद</button><iframe style="flex:1;border:0;background:#fff"></iframe>';
  o.querySelector('button').onclick = function () { o.remove(); };
  var page = cur; template().then(function (t) { o.querySelector('iframe').srcdoc = pageHtml(page, page.els.map(function (e) { return e.imgs || e.data; }), t).replace(/<script src="custom-menu.js"><\/script>/g, ''); });
  document.body.appendChild(o);
}

/* ---------- प्रकाशन ---------- */
function gh(path, method, body) {
  var u = 'https://api.github.com/repos/' + encodeURIComponent(val('wb-gh-user')) + '/' + encodeURIComponent(val('wb-gh-repo')) + '/contents/' + path;
  return fetch(u, { method: method || 'GET', cache: 'no-store', headers: { Authorization: 'token ' + val('wb-gh-token'), Accept: 'application/vnd.github+json' }, body: body ? JSON.stringify(body) : undefined });
}
function put(path, b64, tries) {
  return gh(path).then(function (r) { if (r.status === 404) return {}; if (!r.ok) throw new Error('GitHub ' + r.status); return r.json(); }).then(function (old) {
    return gh(path, 'PUT', { message: 'page: ' + path, content: b64, sha: old.sha }).then(function (r) {
      if (r.status === 409 && (tries || 0) < 3) return put(path, b64, (tries || 0) + 1);
      if (!r.ok) throw new Error('GitHub ' + r.status);
    });
  });
}
function del(path) { return gh(path).then(function (r) { return r.ok ? r.json().then(function (o) { return gh(path, 'DELETE', { message: 'delete ' + path, sha: o.sha }); }) : null; }); }
var b64 = function (s) { return btoa(unescape(encodeURIComponent(s))); };
var MENU = [['index', 'मुख्य पान'], ['panch-info', 'पंचायतीची माहिती'], ['documents', 'शासकीय योजना'], ['notices', 'नोटीस बोर्ड'], ['rti', 'माहिती अधिकार'], ['gallery', 'फोटो गॅलरी'], ['tax', 'मालमत्ता कर'], ['projects', 'प्रकल्प'], ['contact', 'संपर्क']];
var MENUJS = "fetch('custom-pages.json?t='+Date.now()).then(function(r){return r.json()}).then(function(l){var m=document.querySelector('.menu');if(m)l.forEach(function(p){var a=document.createElement('a');a.href=p.id+'.html';a.textContent=p.menu;m.appendChild(a)})}).catch(function(){});";
/* प्रकाशित जुन्या पानाचाच मथळा, लोगो, थीम, मेनू व फूटर वापरणे */
function template() {
  if (!val('wb-gh-token') || !val('wb-gh-user') || !val('wb-gh-repo')) return Promise.resolve(null);
  return gh('projects.html').then(function (r) { return r.ok ? r.json() : null; })
    .then(function (o) { return o && o.content ? decodeURIComponent(escape(atob(o.content.replace(/\s/g, '')))) : null; }).catch(function () { return null; });
}
function themed(tpl, p, content, script) {
  var d = new DOMParser().parseFromString(tpl, 'text/html'), h = d.querySelector('.top-header'), c = d.querySelector('.container');
  if (!h || !c) return null;
  var imgs = Array.prototype.slice.call(h.querySelectorAll('img'));
  h.textContent = (p.title || p.menu) + ' – ग्रामपंचायत ' + val('s-gp');
  imgs.reverse().forEach(function (i) { h.insertBefore(i, h.firstChild); });
  c.innerHTML = content;
  d.title = p.menu;
  Array.prototype.forEach.call(d.querySelectorAll('script[src="custom-menu.js"]'), function (n) { n.remove(); });
  d.body.insertAdjacentHTML('beforeend', script);
  return '<!DOCTYPE html>' + d.documentElement.outerHTML;
}
function pageHtml(p, srcs, tpl) {
  var body = '<div id="w" style="width:' + W + 'px;margin:0 auto;' + (p.bg !== '#ffffff' ? 'background:' + p.bg : '') + '">' +
    (p.sub ? '<div style="text-align:center;padding:10px;font-size:18px;font-weight:700">' + esc(p.sub) + '</div>' : '') +
    '<div style="position:relative;height:' + height(p) + 'px">' +
    (p.cols || []).map(function (x) { return '<div style="position:absolute;top:0;bottom:0;width:2px;background:#cbd5e1;left:' + (x - 1) + 'px"></div>'; }).join('') +
    p.els.map(function (e, i) { return '<div style="' + pos(e) + '">' + inner(e, e.imgs || e.t === 'card' ? (srcs[i] ? [].concat(srcs[i]) : []) : srcs[i], true) + '</div>'; }).join('') + '</div></div>';
  var script = '<script>function f(){var w=document.getElementById("w"),b=w.parentNode,c=getComputedStyle(b);w.style.zoom=Math.min(1,(b.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight))/' + W + ')}addEventListener("resize",f);f();document.querySelectorAll(".sl").forEach(function(s){setInterval(function(){s.scrollTo({left:s.scrollLeft+s.clientWidth>=s.scrollWidth-5?0:s.scrollLeft+s.clientWidth,behavior:"smooth"})},3500)})<\/script><script src="custom-menu.js"><\/script>';
  var old = tpl && themed(tpl, p, body, script);
  if (old) return old;
  return '<!DOCTYPE html><html lang="mr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(p.menu) + '</title><style>body{margin:0;font-family:"Noto Sans Devanagari",Mangal,sans-serif}.top{background:#14532d;color:#fff;text-align:center;padding:12px;font-size:22px;font-weight:700}.menu{display:flex;flex-wrap:wrap;justify-content:center;background:#e65100}.menu a{color:#fff;text-decoration:none;padding:9px 12px}</style></head><body>' +
    '<div class="top">' + esc(p.title || p.menu) + ' – ग्रामपंचायत ' + esc(val('s-gp')) + '</div><div class="menu">' + MENU.map(function (m) { return '<a href="' + m[0] + '.html">' + m[1] + '</a>'; }).join('') + '</div><div>' + body + '</div>' + script + '</body></html>';
}
function publish() {
  if (window.__gpDemo && !(window.__gpWebOk && window.__gpWebOk(mc))) { if (window.gpWebPayOpen) window.gpWebPayOpen(); return Promise.resolve(); }
  if (!val('wb-gh-token') || !val('wb-gh-user') || !val('wb-gh-repo')) { msg('❌ आधी Website विभागात GitHub जोडणी भरा'); return Promise.resolve(); }
  var list = pages.filter(function (p) { return p.menu.trim(); }), chain = Promise.resolve();
  msg('⏳ वेबसाईटवर पाठवत आहे…');
  var tpl = null; chain = template().then(function (t) { tpl = t; });
  list.forEach(function (p) {
    var srcs = [];
    p.els.forEach(function (e, i) {
      if (e.imgs) { srcs[i] = e.imgs.map(function (d, k) { var n = 'pages/' + p.id + '-' + i + '-' + k + '.webp'; chain = chain.then(function () { return put(n, d.split(',')[1]); }); return n; }); return; }
      if (!e.data) return;
      var ext = ((e.name || '').match(/\.[a-z0-9]{1,6}$/i) || ['.bin'])[0].toLowerCase();
      srcs[i] = 'pages/' + p.id + '-' + i + ext;
      chain = chain.then(function () { return put(srcs[i], e.data.split(',')[1]); });
    });
    chain = chain.then(function () { return put(p.id + '.html', b64(pageHtml(p, srcs, tpl))); });
  });
  return chain.then(function () { return put('custom-pages.json', b64(JSON.stringify(list.filter(function (p) { return !p.hidden; }).map(function (p) { return { id: p.id, menu: p.menu }; })))); })
    .then(function () { return put('custom-menu.js', b64(MENUJS)); })
    .then(function () { msg('✅ पाने वेबसाईटवर गेली (२-३ मिनिटांत दिसतील)'); }, function (e) { msg('❌ ' + e.message); });
}

/* पान काढणे: संगणकावरून, आणि वेबसाईटवरील फाईल व मेनूतून */
function removePage(id) {
  localStorage.removeItem(PRE + id); delete seen[PRE + id];
  if (window.__gpDemo || !val('wb-gh-token') || !val('wb-gh-user') || !val('wb-gh-repo')) { alert('पान सॉफ्टवेअरमधून काढले. वेबसाईटवरून काढलेले नाही.'); return Promise.resolve(); }
  return gh('custom-pages.json').then(function (r) {
    if (r.status === 404) return;
    if (!r.ok) throw new Error('GitHub ' + r.status);
    return r.json().then(function (o) {
      var l = JSON.parse(decodeURIComponent(escape(atob(o.content.replace(/\s/g, ''))))).filter(function (p) { return p.id !== id; });
      return put('custom-pages.json', b64(JSON.stringify(l))).then(function () { return del(id + '.html'); });
    });
  }).then(function () { msg('✅ पान काढले'); }).catch(function (e) { alert('वेबसाईटवरून पान निघाले नाही: ' + e.message); });
}
/* पान मेनूतून लपवणे / पुन्हा दाखवणे (पान व त्यातील मजकूर तसाच राहतो) */
function toggleHidden(id) {
  var p = load().filter(function (x) { return x.id === id; })[0]; if (!p) return Promise.resolve();
  p.hidden = !p.hidden; localStorage.setItem(PRE + id, JSON.stringify(p));
  var word = p.hidden ? 'लपवले' : 'दाखवले';
  if (window.__gpDemo || !val('wb-gh-token') || !val('wb-gh-user') || !val('wb-gh-repo')) { alert('सॉफ्टवेअरमध्ये पान ' + word + '. वेबसाईटवर बदल झालेला नाही.'); return Promise.resolve(); }
  var read = function () { return gh('custom-pages.json').then(function (r) {
    if (r.status === 404) return [];
    if (!r.ok) throw new Error('GitHub ' + r.status);
    return r.json().then(function (o) { return JSON.parse(decodeURIComponent(escape(atob(o.content.replace(/\s/g, ''))))); });
  }); };
  return read().then(function (l) {
    var rest = l.filter(function (x) { return x.id !== id; });
    if (p.hidden) return put('custom-pages.json', b64(JSON.stringify(rest))).then(function () { alert('पान वेबसाईटच्या मेनूतून लपवले. २-३ मिनिटांत बदल दिसेल.'); });
    return gh(id + '.html').then(function (r) {
      if (r.status === 404) return alert('हे पान अजून वेबसाईटवर गेलेले नाही. पान उघडून "वेबसाईटवर जोडा" दाबा.');
      if (!r.ok) throw new Error('GitHub ' + r.status);
      return put('custom-pages.json', b64(JSON.stringify(rest.concat({ id: id, menu: p.menu })))).then(function () { return put('custom-menu.js', b64(MENUJS)); }).then(function () { alert('पान पुन्हा मेनूत दाखवले. २-३ मिनिटांत बदल दिसेल.'); });
    });
  }).catch(function (e) {
    p.hidden = !p.hidden; localStorage.setItem(PRE + id, JSON.stringify(p));
    alert('बदल झाला नाही: ' + e.message);
  });
}
/* Website विभागातील पानांची यादी */
var listed = null;
function renderList() {
  var box = $('pb-saved'); if (!box) return;
  var l = load(), sig = JSON.stringify(l.map(function (p) { return [p.id, p.menu, !!p.hidden]; }));
  if (sig === listed && box.childNodes.length) return;
  listed = sig; box.innerHTML = l.length ? '<b>तुम्ही बनवलेली पाने</b>' : '';
  l.forEach(function (p) {
    var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;align-items:center;padding:4px 0';
    row.innerHTML = '<span style="flex:1">📄 ' + esc(p.menu || 'नाव नसलेले पान') + (p.hidden ? ' <small>(लपवलेले)</small>' : '') + '</span><button type="button" class="btn btn-out">' + (p.hidden ? '👁️ दाखवा' : '🙈 लपवा') + '</button><button type="button" class="btn btn-out">✏️ संपादित करा</button><button type="button" class="btn btn-out">🗑️ काढा</button>';
    var b = row.querySelectorAll('button');
    b[0].onclick = function () { this.disabled = true; toggleHidden(p.id).then(function () { listed = null; renderList(); }); };
    b[1].onclick = function () { open(p.id); };
    b[2].onclick = function () { if (confirm('"' + (p.menu || 'हे') + '" पान कायमचे काढायचे?')) removePage(p.id).then(renderList); };
    box.appendChild(row);
  });
}

/* ---------- संपादक ---------- */
function newPage() { cur = { id: 'page-' + Date.now().toString(36), w: W, menu: '', title: '', sub: '', bg: '#ffffff', els: [] }; pages.push(cur); sel = null; draw(); $('pb-menu').focus(); }
function open(id) {
  if (root) return;
  root = document.createElement('div'); root.style.cssText = 'position:fixed;inset:0;z-index:99980;background:#e5e7eb;display:flex;flex-direction:column;color:#111';
  var B = function (id, t) { return '<button type="button" class="btn btn-out" id="pb-' + id + '">' + t + '</button>'; };
  var I = function (id, t) { return '<input id="pb-' + id + '" placeholder="' + t + '" style="padding:6px;width:180px">'; };
  root.innerHTML = '<div style="max-height:24vh;overflow:auto;flex:none;background:#fff;padding:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><select id="pb-list" style="padding:6px"></select>' + B('new', '➕ नवीन') + I('menu', 'मेनूचे नाव *') + I('title', 'पानाचे शीर्षक') + I('sub', 'उपशीर्षक') + 'पान रंग <input type="color" id="pb-bg">' + B('undo', '↶ Undo') + B('redo', '↷ Redo') + B('view', '👁️ पूर्वावलोकन') + B('dup', '📄 पान प्रत') + B('save', '💾 जतन') + B('pub', '🚀 वेबसाईटवर जोडा') + B('rm', '🗑️ पान काढा') + B('close', '✖ बंद') + '<span id="pb-msg"></span></div>' +
    '<div style="max-height:24vh;overflow:auto;flex:none;background:#f8fafc;padding:6px 8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">' + [['title', '🔠 शीर्षक'], ['sub', '🔡 उपशीर्षक'], ['text', '📝 मजकूर'], ['image', '🖼️ फोटो'], ['file', '📎 फाईल'], ['button', '🔘 बटण'], ['box', '⬜ चौकट'], ['table', '▦ टेबल'], ['list', '• यादी'], ['slider', '🎞️ स्लाइडर'], ['video', '▶️ व्हिडिओ'], ['map', '📍 नकाशा'], ['card', '👤 व्यक्ती कार्ड'], ['marquee', '📢 सरकती सूचना'], ['faq', '❓ प्रश्नोत्तर'], ['line', '➖ आडवी रेषा'], ['call', '📞 कॉल'], ['wa', '💬 WhatsApp']].map(function (x) { return '<span draggable="true" data-t="' + x[0] + '" class="btn btn-sf" style="cursor:grab">' + x[1] + '</span>'; }).join('') + B('col', '▥ उभा भाग जोडा') +
    '<span id="pb-props">अक्षर <input type="number" id="pb-size" min="10" max="90" style="width:60px"> <input type="color" id="pb-color"> पार्श्वरंग <input type="color" id="pb-fill"> ' + B('bold', '<b>B</b>') + B('left', '⬅') + B('center', '↔') + B('right', '➡') + B('copy', 'प्रत') + B('front', 'वर आणा') + B('fit', 'भागात बसवा') + B('del', 'घटक काढा') + B('back', 'मागे पाठवा') + B('border', 'किनार') + B('square', 'कोपरे चौकोनी') + B('img', 'फोटो निवडा') + '<textarea id="pb-content" rows="3" style="width:320px" title="टेबलसाठी रकाने | ने वेगळे करा; दर ओळ = नवीन रांग"></textarea>' + I('label', 'बटण / फाईलवरील नाव') + I('url', 'लिंक https://…') + '</span></div>' +
    '<div style="flex:1;overflow:auto;padding:16px"><div style="width:' + W + 'px;margin:0 auto"><div id="pb-head" style="text-align:center;background:#fff;padding:14px"></div><div id="pb-canvas" style="position:relative;width:' + W + 'px"></div></div></div>';
  document.body.appendChild(root);
  Array.prototype.forEach.call(root.querySelectorAll('[data-t]'), function (n) {
    n.ondragstart = function (ev) { ev.dataTransfer.setData('text/plain', n.dataset.t); };
    n.onclick = function () { if (cur) place(n.dataset.t, 40, Math.max.apply(null, [10].concat(cur.els.map(function (e) { return e.y + e.h; }))) + 10); };
  });
  var c = $('pb-canvas');
  root.ondragover = function (ev) { ev.preventDefault(); }; root.ondrop = function (ev) { ev.preventDefault(); };
  c.ondrop = function (ev) {
    ev.preventDefault(); ev.stopPropagation();
    var r = c.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, f = ev.dataTransfer.files[0], t = ev.dataTransfer.getData('text/plain');
    if (f) pickFile(/^image\//.test(f.type) ? 'image' : 'file', x, y, f); else if (/^(title|sub|text|image|file|button|box|table|list|slider|video|map|card|marquee|faq|line|call|wa)$/.test(t)) place(t, x, y);
  };
  ['menu', 'title', 'sub', 'bg'].forEach(function (k) { $('pb-' + k).oninput = function () { if (cur) { cur[k] = this.value; draw(); } }; });
  $('pb-list').onchange = function () { cur = pages[this.value]; sel = null; draw(); };
  var set = function (k, v) { if (sel) { sel[k] = v; draw(); } };
  $('pb-size').onchange = function () { set('size', +this.value); }; $('pb-color').oninput = function () { set('color', this.value); }; $('pb-fill').oninput = function () { set('bg', this.value); };
  $('pb-label').oninput = function () { set('text', this.value); }; $('pb-url').oninput = function () { if (sel) sel.url = this.value.trim(); };
  $('pb-bold').onclick = function () { set('bold', !(sel && sel.bold)); };
  ['left', 'center', 'right'].forEach(function (a) { $('pb-' + a).onclick = function () { set('align', a); }; });
  $('pb-copy').onclick = function () { if (sel) { var n = JSON.parse(JSON.stringify(sel)); n.x += 20; n.y += 20; cur.els.push(n); sel = n; draw(); } };
  $('pb-front').onclick = function () { if (sel) { cur.els.splice(cur.els.indexOf(sel), 1); cur.els.push(sel); draw(); } };
  $('pb-del').onclick = function () { if (sel) { cur.els.splice(cur.els.indexOf(sel), 1); sel = null; draw(); } };
  $('pb-undo').onclick = function () { step(-1); }; $('pb-redo').onclick = function () { step(1); }; $('pb-view').onclick = preview;
  $('pb-dup').onclick = function () { if (!cur) return; var n = JSON.parse(JSON.stringify(cur)); n.id = 'page-' + Date.now().toString(36); n.menu += ' (प्रत)'; pages.push(n); cur = n; sel = null; draw(); };
  $('pb-back').onclick = function () { if (sel) { cur.els.splice(cur.els.indexOf(sel), 1); cur.els.unshift(sel); draw(); } };
  $('pb-border').onclick = function () { set('border', !(sel && sel.border)); }; $('pb-square').onclick = function () { set('square', !(sel && sel.square)); };
  $('pb-content').oninput = function () { set('text', this.value); };
  $('pb-img').onclick = function () { var e = sel; if (e) images(e.t === 'slider', function (l) { if (e.t === 'slider') e.imgs = l; else { e.data = l[0]; e.name = 'photo.webp'; } draw(); }); };
  var timer = setInterval(function () { if (!root) return clearInterval(timer); snap(); }, 700);
  $('pb-col').onclick = addCol; $('pb-fit').onclick = fitCol; $('pb-new').onclick = newPage; $('pb-save').onclick = save;
  $('pb-pub').onclick = function () { if (!cur || !cur.menu.trim()) return msg('❌ मेनूचे नाव लिहा'); save().then(publish); };
  $('pb-rm').onclick = function () {
    if (!cur || !confirm('हे पान काढायचे?')) return;
    var id = cur.id; pages.splice(pages.indexOf(cur), 1); cur = pages[0] || null; sel = null; draw(); removePage(id);
  };
  $('pb-close').onclick = function () { save().then(function () { root.remove(); root = null; }); };
  pages = load(); cur = pages.filter(function (p) { return p.id === id; })[0] || pages[0] || null; if (cur) draw(); else newPage();
}
window.gpPageBuilder = open;
var t = setInterval(function () {
  var pg = $('pg-website');
  if (pg && !$('pb-open')) { var d = document.createElement('div'); d.style.cssText = 'display:flex;justify-content:flex-end;margin-bottom:8px'; d.innerHTML = '<button type="button" id="pb-open" class="btn btn-sf">➕ नवीन पान जोडा</button>'; pg.insertBefore(d, pg.firstChild); $('pb-open').onclick = function () { open(); }; var l = document.createElement('div'); l.id = 'pb-saved'; l.style.marginBottom = '10px'; pg.insertBefore(l, d.nextSibling); }
  renderList();
  var f = window.wbPublish;
  if (typeof f === 'function' && f.__gpw && !f.__pb) {
    var w = function () { var r = f.apply(this, arguments); Promise.resolve(r).then(function () { return new Promise(function (ok) { setTimeout(ok, r && r.then ? 0 : 20000); }); }).then(load).then(function (d) { if (d && d.length && !(window.__gpDemo && !(window.__gpWebOk && window.__gpWebOk(mc)))) { pages = d; return publish(); } }); return r; };
    w.__gpw = 1; w.__pb = 1; window.wbPublish = w;
  }
}, 1000);
})();
