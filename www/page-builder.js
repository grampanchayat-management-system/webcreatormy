/* नवीन वेबसाईट पाने — drag & drop. पाने IndexedDB मध्ये; GitHub वर प्रकाशन. */
(function () {
'use strict';
var W = 1100, pages = [], cur = null, sel = null, root, mc = '';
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
/* वेबसाईट मेनूत फक्त 'बातमीपत्र' व 'न्यूज चॅनेल'; पानावरील शीर्षकात गावाचे नाव राहते */
function shortMenu(p) { var n = { batmipatra: 'बातमीपत्र', 'news-channel': 'न्यूज चॅनेल' }[p.id]; if (n) { p.title = p.title || p.menu; p.menu = n; } return p; }
function load() { seen = {}; var a = []; keys().forEach(function (k) { try { var v = localStorage.getItem(k); a.push(shortMenu(widen(JSON.parse(v)))); seen[k] = v; } catch (e) {} }); return a; }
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
    return live && m ? '<iframe referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube.com/embed/' + m[1] + '" style="width:100%;height:100%;border:0" allowfullscreen></iframe>' : holder('▶ व्हिडिओ ' + (m ? '✔' : '(YouTube लिंक भरा)')); }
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
  $('pb-list').innerHTML = pages.map(function (p, i) { if (SPECIAL.test(p.id)) return ''; return '<option value="' + i + '"' + (p === cur ? ' selected' : '') + '>' + esc(p.menu || 'नवीन पान') + '</option>'; }).join('');
  if (!cur) return;
  ['menu', 'title', 'sub', 'bg'].forEach(function (k) { if (document.activeElement !== $('pb-' + k)) $('pb-' + k).value = cur[k]; });
  c.style.background = cur.bg; c.style.height = height(cur) + 'px';
  $('pb-head').innerHTML = '<div style="font-size:30px;font-weight:700;color:#14532d">' + esc(cur.title) + '</div><div style="font-size:18px;color:#e65100">' + esc(cur.sub) + '</div>';
  cur.els.forEach(function (e) {
    var b = document.createElement('div'); b.className = 'pb-el'; b.style.cssText = pos(e) + 'overflow:hidden;resize:both;outline:' + (e === sel ? '2px solid #1565c0' : '1px dashed #bbb');
    b.innerHTML = inner(e) + '<span title="ओढा" style="position:absolute;left:0;top:0;background:#1565c0;color:#fff;cursor:move;padding:0 5px;touch-action:none">✥</span>';
    b.onclick = function (ev) { ev.preventDefault(); };
    b.onpointerdown = function (ev) {
      if (sel !== e) { sel = e; Array.prototype.forEach.call(c.querySelectorAll('.pb-el'), function (n) { n.style.outline = '1px dashed #bbb'; }); b.style.outline = '2px solid #1565c0'; props(); }
      var tx = b.querySelector('.pb-tx');
      if (ev.target.tagName !== 'SPAN' && tx && (ev.offsetX < b.clientWidth - 18 || ev.offsetY < b.clientHeight - 18)) return;
      var move = ev.target.tagName === 'SPAN', sx = ev.clientX, sy = ev.clientY, ox = e.x, oy = e.y;
      var mv = function (m) { if (!move) return; e.x = Math.max(0, Math.min(W - e.w, ox + m.clientX - sx)); e.y = Math.max(0, oy + m.clientY - sy); b.style.left = e.x + 'px'; b.style.top = e.y + 'px'; };
      var up = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); e.w = b.offsetWidth; e.h = b.offsetHeight; c.style.height = height(cur) + 'px'; };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    };
    var tx = b.querySelector('.pb-tx');
    if (tx) { tx.contentEditable = 'plaintext-only'; tx.oninput = function () { e.text = tx.innerText; }; }
    c.appendChild(b);
  });
  var pubBtn = $('pb-pub'); if (pubBtn) pubBtn.style.display = /^(batmipatra|news-channel)$/.test(cur.id) ? 'none' : ''; var at = $('pb-add-top'); if (at) { at.style.display = /^(batmipatra|news-channel)$/.test(cur.id) ? '' : 'none'; at.textContent = cur.id === 'batmipatra' ? '➕ नवीन बातमी (वर)' : '➕ नवीन व्हिडिओ (वर)'; }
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
      var mv = function (m) { cur.cols[i] = Math.max(40, Math.min(W - 40, ox + m.clientX - sx)); d.style.left = (cur.cols[i] - 6) + 'px'; };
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
      if ((r.status === 409 || r.status === 422) && (tries || 0) < 8) return new Promise(function (ok) { setTimeout(ok, Math.min(1500 * ((tries || 0) + 1), 10000)); }).then(function () { return put(path, b64, (tries || 0) + 1); });
      if (!r.ok) throw new Error('GitHub ' + r.status);
    });
  });
}
function del(path) { return gh(path).then(function (r) { return r.ok ? r.json().then(function (o) { return gh(path, 'DELETE', { message: 'delete ' + path, sha: o.sha }); }) : null; }); }
var b64 = function (s) { return btoa(unescape(encodeURIComponent(s))); };
var MENU = [['index', 'मुख्य पान'], ['panch-info', 'पंचायतीची माहिती'], ['documents', 'शासकीय योजना'], ['notices', 'नोटीस बोर्ड'], ['rti', 'माहिती अधिकार'], ['gallery', 'फोटो गॅलरी'], ['tax', 'मालमत्ता कर'], ['projects', 'प्रकल्प'], ['contact', 'संपर्क']];
function menuJs(l) { return "(function(){var m=document.querySelector('.menu');if(!m)return;var s=document.createElement('style');s.textContent='html body .menu{display:flex;flex-wrap:wrap;justify-content:center;gap:6px!important;padding:6px!important}html body .menu a{border:1px solid rgba(255,255,255,.75)!important;border-radius:6px;margin:0!important;padding:6px 10px!important}';document.head.appendChild(s);" + "(" + JSON.stringify(l) + ").forEach(function(p){var h=p.id+'.html';if(m.querySelector('a[href=\"'+h+'\"]'))return;var a=document.createElement('a');a.href=h;a.textContent=p.menu;m.appendChild(a)});" + "var f=function(u){return (u.split(/[?#]/)[0].split('/').pop()||'index').replace(/\\.html$/,'')},here=f(location.pathname);var bg='';for(var e=m;e;e=e.parentElement){var c=getComputedStyle(e).backgroundColor;if(c&&c!=='transparent'&&c!=='rgba(0, 0, 0, 0)'){bg=c;break}}m.querySelectorAll('a').forEach(function(a){if(f(a.getAttribute('href')||'')!==here)return;var fg=getComputedStyle(a).color;a.style.setProperty('background',fg,'important');a.style.setProperty('color',bg||'#e65100','important');a.style.setProperty('font-weight','700','important');a.setAttribute('aria-current','page')});})();"; }
function putList(l) { return put('custom-pages.json', b64(JSON.stringify(l))).then(function () { return put('custom-menu.js', b64(menuJs(l))); }); }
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
  h.textContent = (p.title || p.menu) + (p.full ? '' : ' – ग्रामपंचायत ' + val('s-gp'));
  imgs.reverse().forEach(function (i) { h.insertBefore(i, h.firstChild); });
  c.innerHTML = content;
  if (p.id === 'batmipatra' || p.id === 'news-channel') h.setAttribute('style', 'display:none!important'); // पानाचे स्वतःचे शीर्षक आहे
  d.title = p.menu;
  Array.prototype.forEach.call(d.querySelectorAll('script[src="custom-menu.js"]'), function (n) { n.remove(); });
  d.body.insertAdjacentHTML('beforeend', script);
  return '<!DOCTYPE html>' + d.documentElement.outerHTML;
}
/* बातमीपत्र व न्यूज चॅनेलचा वर्तमानपत्र / TV सारखा लूक. संपादकातील घटकांवरून पान बनते. */
var EMPTY = /^(बातमीचे शीर्षक व दिनांक|येथे बातमी लिहा|व्हिडिओचे नाव व दिनांक|शीर्षक|येथे मजकूर लिहा)$/;
function newsBody(p, srcs) {
  var els = p.els.map(function (e, i) { return { e: e, src: srcs[i] || e.data || '', t: EMPTY.test(String(e.text || '').trim()) ? '' : String(e.text || '').trim() }; })
    .sort(function (a, b) { return a.e.y - b.e.y || a.e.x - b.e.x; });
  var today = new Date().toLocaleDateString('mr-IN', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });
  var tick = function (l) { return l.length ? '<div class="nw-tk"><b>ताज्या</b><marquee>' + l.map(esc).join(' &nbsp;●&nbsp; ') + '</marquee></div>' : ''; };
  var css = '<style>.nw{max-width:1100px;margin:0 auto;text-align:left;color:#111}.nw *{box-sizing:border-box}.nw img{width:100%;display:block}.nw-tk{display:flex;align-items:center;background:#111;color:#fff;margin:10px 0}.nw-tk b{background:#c00;padding:8px 14px}.nw-tk marquee{flex:1;padding:0 8px}.nw p{white-space:pre-line;line-height:1.7;margin:8px 0}.nw-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}';
  var npCss = '.np{background:#fff;padding:0 14px}.np-m{text-align:center;background:#1d5fd6;color:#fff;margin:0 -14px;padding:12px}.np-m h1{font-size:clamp(22px,5vw,38px);margin:0;color:#fff}.np-m span{font-size:13px}.np-r{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid #ddd;cursor:pointer;align-items:flex-start}.np-r img,.np-no{width:34%;max-width:240px;aspect-ratio:16/10;object-fit:cover;border-radius:12px;flex:none}.np-no{display:flex;align-items:center;justify-content:center;background:#e8eefc;font-size:32px}.np-r small{display:block;color:#1d5fd6;font-weight:700}.np-r b{display:block;font-size:clamp(16px,3.6vw,24px);line-height:1.45}.np-c{display:none}.np-full{display:none;position:fixed;inset:0;z-index:99999;background:#fff;overflow:auto}.np-c:checked+.np-full{display:block}.np-back{display:block;position:sticky;top:0;background:#1d5fd6;color:#fff;padding:14px;font-weight:700;cursor:pointer}.np-full article{max-width:760px;margin:0 auto;padding:14px}.np-full h2{font-size:clamp(22px,4.5vw,32px);line-height:1.4;margin:0 0 12px;color:#111}.np-full img{border-radius:10px;margin-bottom:10px}.np-full p{font-size:18px}' + '.np-r img,.np-no{width:28%;max-width:130px}.np-r b{font-size:clamp(15px,3vw,20px)}.np-full article img{width:auto;max-width:min(100%,420px);max-height:260px;margin:8px auto}.np-v{aspect-ratio:16/9;max-width:720px;margin:0 auto}.np-v iframe{width:100%;height:100%;border:0}';
  if (p.id === 'batmipatra') {
    var st = [], c = null, lead = function () { c = { h: '', img: [], tx: [] }; st.push(c); };
    els.forEach(function (x) {
      var t = x.e.t;
      if (t === 'title' || t === 'sub' || (t === 'text' && x.e.h <= 70)) { lead(); c.h = x.t; return; }
      if (!c) lead();
      if (t === 'image' && x.src) c.img.push(x.src); else if (x.t && t === 'text') c.tx.push(x.t);
    });
    st = st.filter(function (s) { return s.h || s.img.length || s.tx.length; });
    var row = function (s, i) {
      var title = esc(s.h || (s.tx[0] || 'बातमी').slice(0, 80)), id = 'np' + i;
      return '<label class="np-r" for="' + id + '">' + (s.img[0] ? '<img src="' + esc(s.img[0]) + '" alt="">' : '<span class="np-no">📰</span>') + '<span><small>' + esc(p.menu) + '</small><b>' + title + '</b></span></label>' +
        '<input type="checkbox" class="np-c" id="' + id + '"><div class="np-full"><label class="np-back" for="' + id + '">← मागे</label><article><h2>' + title + '</h2>' +
        s.img.map(function (u) { return '<img src="' + esc(u) + '" alt="">'; }).join('') + s.tx.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</article></div>';
    };
    return css + npCss + '</style>' +
      '<div class="nw np"><div class="np-m"><h1>' + esc(p.title || p.menu) + '</h1><span>' + today + '</span></div>' + tick(st.map(function (s) { return s.h; }).filter(Boolean)) +
      (st.length ? st.map(row).join('') : '<p>लवकरच बातम्या येतील.</p>') + '</div>';
  }
  var vids = [];
  els.forEach(function (x) {
    if (x.e.t !== 'video') return;
    var m = String(x.e.url || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/); if (!m) return;
    var cap = els.filter(function (y) { return y.e.t === 'text' && y.t && y.e.y >= x.e.y + x.e.h - 20 && y.e.y <= x.e.y + x.e.h + 90 && Math.abs(y.e.x - x.e.x) < 100; })[0];
    vids.push({ id: m[1], t: cap ? cap.t : '' });
  });
  var row = function (v, i) {
    var title = esc(v.t || p.menu), id = 'nv' + i;
    return '<label class="np-r" for="' + id + '"><img src="https://img.youtube.com/vi/' + v.id + '/mqdefault.jpg" alt=""><span><small>▶ ' + esc(p.menu) + '</small><b>' + title + '</b></span></label>' +
      '<input type="checkbox" class="np-c" id="' + id + '" onchange="var f=this.nextElementSibling.querySelector(\'iframe\');f.src=this.checked?f.getAttribute(\'data-src\'):\'about:blank\'">' +
      '<div class="np-full"><label class="np-back" for="' + id + '">← मागे</label><article><div class="np-v"><iframe referrerpolicy="strict-origin-when-cross-origin" data-src="https://www.youtube.com/embed/' + v.id + '" title="' + title + '" allowfullscreen></iframe></div><h2>' + title + '</h2></article></div>';
  };
  return css + npCss + '</style>' +
    '<div class="nw np"><div class="np-m" style="background:#c00"><h1>📺 ' + esc(p.title || p.menu) + '</h1><span>' + today + '</span></div>' + tick(vids.map(function (v) { return v.t; }).filter(Boolean)) +
    (vids.length ? vids.map(row).join('') : '<p>लवकरच व्हिडिओ येतील.</p>') + '</div>';
}
function pageHtml(p, srcs, tpl) {
  var body = '<div id="w" style="width:' + W + 'px;margin:0 auto;' + (p.bg !== '#ffffff' ? 'background:' + p.bg : '') + '">' +
    (p.sub ? '<div style="text-align:center;padding:10px;font-size:18px;font-weight:700">' + esc(p.sub) + '</div>' : '') +
    '<div style="position:relative;height:' + height(p) + 'px">' +
    (p.cols || []).map(function (x) { return '<div style="position:absolute;top:0;bottom:0;width:2px;background:#cbd5e1;left:' + (x - 1) + 'px"></div>'; }).join('') +
    p.els.map(function (e, i) { return '<div style="' + pos(e) + '">' + inner(e, e.imgs || e.t === 'card' ? (srcs[i] ? [].concat(srcs[i]) : []) : srcs[i], true) + '</div>'; }).join('') + '</div></div>';
  var script = '<script>function f(){var w=document.getElementById("w"),b=w.parentNode,c=getComputedStyle(b);w.style.zoom=Math.min(1,(b.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight))/' + W + ')}addEventListener("resize",f);f();document.querySelectorAll(".sl").forEach(function(s){setInterval(function(){s.scrollTo({left:s.scrollLeft+s.clientWidth>=s.scrollWidth-5?0:s.scrollLeft+s.clientWidth,behavior:"smooth"})},3500)})<\/script><script src="custom-menu.js"><\/script>';
  if (p.id === 'batmipatra' || p.id === 'news-channel') { body = newsBody(p, srcs); script = '<script src="custom-menu.js"><\/script><scr' + 'ipt>if(/[?&]app=1/.test(location.search))document.head.insertAdjacentHTML("beforeend","<style>.top,.menu{display:none!important}</style>")</scr' + 'ipt>'; }
  var old = tpl && themed(tpl, p, body, script);
  if (old) return old;
  return '<!DOCTYPE html><html lang="mr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(p.menu) + '</title><style>body{margin:0;font-family:"Noto Sans Devanagari",Mangal,sans-serif}.top{background:#14532d;color:#fff;text-align:center;padding:12px;font-size:22px;font-weight:700}.menu{display:flex;flex-wrap:wrap;justify-content:center;background:#e65100}.menu a{color:#fff;text-decoration:none;padding:8px 8px}</style></head><body>' +
    (p.id === 'batmipatra' || p.id === 'news-channel' ? '' : '<div class="top">' + esc(p.title || p.menu) + (p.full ? '' : ' – ग्रामपंचायत ' + esc(val('s-gp'))) + '</div>') + '<div class="menu">' + MENU.map(function (m) { return '<a href="' + m[0] + '.html">' + m[1] + '</a>'; }).join('') + '</div><div>' + body + '</div>' + script + '</body></html>';
}
var publishing = null;
function publish() {
  if (!publishing) publishing = Promise.resolve(publishOnce()).then(function () { publishing = null; }, function (e) { publishing = null; throw e; });
  return publishing;
}
function publishOnce() {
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
  return chain.then(function () { return putList(list.filter(function (p) { return !p.hidden; }).map(function (p) { return { id: p.id, menu: p.menu }; })); })
    
    .then(function () { msg('✅ पाने वेबसाईटवर गेली (२-३ मिनिटांत दिसतील)'); if (!$('pb-msg') && window.showToast) window.showToast('✅ बातमीपत्र व न्यूज चॅनेलसह सर्व प्रकाशन पूर्ण झाले'); }, function (e) { msg('❌ ' + e.message); if (!$('pb-msg')) alert('बातमीपत्र / न्यूज चॅनेल पाने वेबसाईटवर गेली नाहीत: ' + e.message); });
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
      return putList(l).then(function () { return del(id + '.html'); });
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
    if (p.hidden) return putList(rest).then(function () { alert('पान वेबसाईटच्या मेनूतून लपवले. २-३ मिनिटांत बदल दिसेल.'); });
    return gh(id + '.html').then(function (r) {
      if (r.status === 404) return alert('हे पान अजून वेबसाईटवर गेलेले नाही. पान उघडून "वेबसाईटवर जोडा" दाबा.');
      if (!r.ok) throw new Error('GitHub ' + r.status);
      return putList(rest.concat({ id: id, menu: p.menu })).then(function () { alert('पान पुन्हा मेनूत दाखवले. २-३ मिनिटांत बदल दिसेल.'); });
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
  return; /* 'तुम्ही बनवलेली पाने' यादी दाखवायची नाही */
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

/* बातमीपत्र व न्यूज चॅनेल: मुख्य सॉफ्टवेअरसारखा साधा फॉर्म (ड्रॅग-ड्रॉप बटणे नाहीत) */
var SPECIAL = /^(batmipatra|news-channel)$/;
function simple(id) {
  pages = load(); cur = pages.filter(function (p) { return p.id === id; })[0]; if (!cur) return;
  var news = id === 'batmipatra', page = cur, items = [], other = [];
  var clean = function (t) { t = String(t || '').trim(); return EMPTY.test(t) ? '' : t; };
  var els = page.els.slice().sort(function (a, b) { return a.y - b.y || a.x - b.x; });
  if (news) {
    var it = null, lead = function () { it = { h: '', tx: [], img: [] }; items.push(it); };
    els.forEach(function (e) {
      if (e.t === 'title' || e.t === 'sub' || (e.t === 'text' && e.h <= 70)) { lead(); it.h = clean(e.text); return; }
      if (e.t !== 'image' && e.t !== 'text') return other.push(e);
      if (!it) lead();
      if (e.t === 'image') { if (e.data) it.img.push(e.data); } else if (clean(e.text)) it.tx.push(clean(e.text));
    });
    items.forEach(function (i) { i.tx = i.tx.join('\n'); });
  } else {
    var used = [];
    els.forEach(function (v) {
      if (v.t !== 'video') return;
      var c = els.filter(function (y) { return y.t === 'text' && used.indexOf(y) < 0 && y.y >= v.y + v.h - 20 && y.y <= v.y + v.h + 90 && Math.abs(y.x - v.x) < 100; })[0];
      if (c) used.push(c);
      items.push({ url: v.url || '', h: c ? clean(c.text) : '' });
    });
    other = els.filter(function (e) { return e.t !== 'video' && used.indexOf(e) < 0; });
  }
  var el = function (t, x, y, w, h, size, text, bg, color) { return { t: t, x: x, y: y, w: w, h: h, size: size, text: text, bg: bg, color: color, align: 'center', bold: false }; };
  /* फॉर्ममधील माहिती पुन्हा पानात भरणे */
  function sync() {
    var out = [], y = 20;
    items.forEach(function (i) {
      if (!news) {
        var v = el('video', 300, y, 500, 285, 16, '', 'transparent', '#111111'); v.url = i.url.trim();
        out.push(v, el('text', 300, y + 295, 500, 50, 18, i.h || 'व्हिडिओचे नाव व दिनांक', '#eef4ff', '#111111')); y += 370; return;
      }
      out.push(el('text', 40, y, 1020, 50, 24, i.h || 'बातमीचे शीर्षक व दिनांक', '#fff3e0', '#c62828')); y += 60;
      (i.img.length ? i.img : ['']).forEach(function (d, k) {
        var m = el('image', 40, y + k * 220, 360, 210, 16, '', 'transparent', '#111111'); if (d) { m.data = d; m.name = 'photo.webp'; } out.push(m);
      });
      out.push(el('text', 420, y, 640, 210, 18, i.tx || 'येथे बातमी लिहा', '#ffffff', '#111111'));
      y += Math.max(1, i.img.length) * 220 + 10;
    });
    other.forEach(function (e) { e.y = y; y += e.h + 10; });
    page.els = out.concat(other);
  }
  var B = function (i, t, c) { return '<button type="button" class="btn btn-sm ' + (c || 'btn-out') + '" id="pb-' + i + '">' + t + '</button>'; };
  root = document.createElement('div'); root.setAttribute('data-simple', '1');
  root.innerHTML = '<div class="card"><div class="card-title" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-start"><span>' + (news ? '📰 बातमीपत्र' : '📺 न्यूज चॅनेल') + '</span>' +
    B('add', news ? '+ बातमी जोडा' : '+ व्हिडिओ जोडा', 'btn-sf') + B('view', '👁️ पूर्वावलोकन') + '</div><div id="pb-msg" style="font-weight:700"></div><div id="pb-items"></div></div>';
  window.gpWebPage(root, save);
  var timer; root.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(save, 700); });
  var INP = 'width:100%;box-sizing:border-box;padding:9px;border:1.5px solid #ddd;border-radius:7px;font-family:inherit;font-size:14px;margin-bottom:8px';
  function list() {
    var box = $('pb-items'); box.innerHTML = items.length ? '' : '<div style="color:#888">अजून काही जोडलेले नाही.</div>';
    items.forEach(function (i, n) {
      var c = document.createElement('div'); c.className = 'card';
      c.innerHTML = '<div class="card-title"><span>' + (news ? 'बातमी ' : 'व्हिडिओ ') + (n + 1) + '</span><button type="button" class="btn btn-out" data-a="del">🗑️ काढा</button></div>' +
        '<input data-k="h" style="' + INP + '" placeholder="' + (news ? 'बातमीचे शीर्षक व दिनांक' : 'व्हिडिओचे नाव व दिनांक') + '">' +
        (news ? '<textarea data-k="tx" rows="4" style="' + INP + '" placeholder="येथे बातमी लिहा"></textarea><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
          i.img.map(function (d) { return '<img src="' + esc(d) + '" alt="" style="height:80px;border-radius:7px">'; }).join('') +
          '<button type="button" class="btn btn-out" data-a="img">🖼️ फोटो निवडा</button>' + (i.img.length ? '<button type="button" class="btn btn-out" data-a="noimg">✖ फोटो काढा</button>' : '') + '</div>'
          : '<input data-k="url" style="' + INP + '" placeholder="YouTube लिंक">');
      Array.prototype.forEach.call(c.querySelectorAll('[data-k]'), function (f) { f.value = i[f.dataset.k]; f.oninput = function () { i[f.dataset.k] = f.value; sync(); }; });
      Array.prototype.forEach.call(c.querySelectorAll('[data-a]'), function (b) { b.onclick = function () {
        var a = b.dataset.a;
        if (a === 'img') return images(true, function (l) { i.img = l; sync(); list(); save(); });
        if (a === 'noimg') i.img = [];
        else { if (!confirm('हे काढायचे?')) return; items.splice(n, 1); }
        sync(); list(); save();
      }; });
      box.appendChild(c);
    });
  }
  $('pb-add').onclick = function () { items.unshift(news ? { h: '', tx: '', img: [] } : { h: '', url: '' }); sync(); list(); };
  $('pb-view').onclick = preview;
  list();
}
/* ---------- संपादक ---------- */
function newPage() { cur = { id: 'page-' + Date.now().toString(36), w: W, menu: '', title: '', sub: '', bg: '#ffffff', els: [] }; pages.push(cur); sel = null; draw(); $('pb-menu').focus(); }
function open(id) {
  if (root && root.getAttribute('data-simple')) { root.remove(); root = null; }
  if (root) return;
  if (SPECIAL.test(id || '')) return simple(id);
  root = document.createElement('div'); root.setAttribute('data-simple', '1'); root.style.cssText = 'background:#e5e7eb;color:#111';
  var B = function (id, t) { return '<button type="button" class="btn btn-out" id="pb-' + id + '">' + t + '</button>'; };
  var I = function (id, t) { return '<input id="pb-' + id + '" placeholder="' + t + '" style="padding:6px;width:180px">'; };
  root.innerHTML = '<div style="background:#fff;padding:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center"><select id="pb-list" style="padding:6px"></select>' + B('new', '➕ नवीन') + I('menu', 'मेनूचे नाव *') + I('title', 'पानाचे शीर्षक') + I('sub', 'उपशीर्षक') + 'पान रंग <input type="color" id="pb-bg">' + B('undo', '↶ Undo') + B('redo', '↷ Redo') + B('view', '👁️ पूर्वावलोकन') + B('dup', '📄 पान प्रत') + B('save', '💾 जतन') + B('pub', '🚀 वेबसाईटवर जोडा') + B('rm', '🗑️ पान काढा') + B('close', '✖ बंद') + '<span id="pb-msg"></span></div>' +
    '<div style="background:#f8fafc;padding:6px 8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">' + [['title', '🔠 शीर्षक'], ['sub', '🔡 उपशीर्षक'], ['text', '📝 मजकूर'], ['image', '🖼️ फोटो'], ['file', '📎 फाईल'], ['button', '🔘 बटण'], ['box', '⬜ चौकट'], ['table', '▦ टेबल'], ['list', '• यादी'], ['slider', '🎞️ स्लाइडर'], ['video', '▶️ व्हिडिओ'], ['map', '📍 नकाशा'], ['card', '👤 व्यक्ती कार्ड'], ['marquee', '📢 सरकती सूचना'], ['faq', '❓ प्रश्नोत्तर'], ['line', '➖ आडवी रेषा'], ['call', '📞 कॉल'], ['wa', '💬 WhatsApp']].map(function (x) { return '<span draggable="true" data-t="' + x[0] + '" class="btn btn-sf" style="cursor:grab">' + x[1] + '</span>'; }).join('') + B('col', '▥ उभा भाग जोडा') +
    '<span id="pb-props">अक्षर <input type="number" id="pb-size" min="10" max="90" style="width:60px"> <input type="color" id="pb-color"> पार्श्वरंग <input type="color" id="pb-fill"> ' + B('bold', '<b>B</b>') + B('left', '⬅') + B('center', '↔') + B('right', '➡') + B('copy', 'प्रत') + B('front', 'वर आणा') + B('fit', 'भागात बसवा') + B('del', 'घटक काढा') + B('back', 'मागे पाठवा') + B('border', 'किनार') + B('square', 'कोपरे चौकोनी') + B('img', 'फोटो निवडा') + '<textarea id="pb-content" rows="3" style="width:320px" title="टेबलसाठी रकाने | ने वेगळे करा; दर ओळ = नवीन रांग"></textarea>' + I('label', 'बटण / फाईलवरील नाव') + I('url', 'लिंक https://…') + '</span></div>' +
    '<div style="overflow:auto;padding:16px"><div style="width:' + W + 'px;margin:0 auto"><div id="pb-head" style="text-align:center;background:#fff;padding:14px"></div><div id="pb-canvas" style="position:relative;width:' + W + 'px"></div></div></div>';
  window.gpWebPage(root, save); // मुख्य सॉफ्टवेअरच्या आत, वेबसाईट पानात
  /* नवीन बातमी / व्हिडिओ सर्वात वर, जुने खाली */
  var nb = document.createElement('button'); nb.type = 'button'; nb.id = 'pb-add-top'; nb.className = 'btn btn-sf';
  nb.onclick = function () {
    if (!cur) return; snap();
    var news = cur.id === 'batmipatra', gap = news ? 290 : 370;
    cur.els.forEach(function (e) { e.y += gap; });
    var el = function (t, x, y, w, h, size, text, bg, color) { return { t: t, x: x, y: y, w: w, h: h, size: size, text: text, bg: bg, color: color, align: 'center', bold: false }; };
    var fresh = news ? [el('text', 40, 20, 1020, 50, 24, 'बातमीचे शीर्षक व दिनांक', '#fff3e0', '#c62828'), el('image', 40, 80, 360, 210, 16, '', 'transparent', '#111111'), el('text', 420, 80, 640, 210, 18, 'येथे बातमी लिहा', '#ffffff', '#111111')]
      : [el('video', 40, 20, 500, 285, 16, '', 'transparent', '#111111'), el('text', 40, 315, 500, 50, 18, 'व्हिडिओचे नाव व दिनांक', '#eef4ff', '#111111')];
    cur.els = fresh.concat(cur.els); sel = fresh[0]; draw(); $('pb-canvas').parentNode.parentNode.scrollTop = 0;
  };
  $('pb-list').parentNode.insertBefore(nb, $('pb-list'));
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
  $('pb-close').onclick = function () { save().then(function () { root = null; window.gpWebTab('web'); }); };
  pages = load(); cur = pages.filter(function (p) { return p.id === id; })[0] || pages.filter(function (p) { return !SPECIAL.test(p.id); })[0] || null; if (cur) draw(); else newPage();
}
/* ग्राम बातमीपत्र व न्यूज चॅनेल: प्रत्येक ग्रा.पं. च्या नावाने तयार पान */
function special(id, kind) {
  var gp = val('s-gp').replace(/^ग्रामपंचायत\s+|\s+ग्रामपंचायत$/g, '');
  if (!gp) return alert('आधी सेटिंग्समध्ये ग्रामपंचायतीचे (गावाचे) नाव भरा.');
  var name = gp + ' ग्रामपंचायत ' + kind, k = PRE + id, p = null;
  try { p = JSON.parse(localStorage.getItem(k)); } catch (e) {}
  if (!p) {
    var el = function (t, x, y, w, h, size, text, bg, color) { return { t: t, x: x, y: y, w: w, h: h, size: size, text: text, bg: bg, color: color, align: 'center', bold: t === 'title' || t === 'sub' }; };
    var els = [];
    /* आधी 'व्हिडिओ' विभागात जोडलेले व्हिडिओ या पानावर आणणे */
    var old = [];
    if (id !== 'batmipatra') try { old = loadWebsiteData().videos || []; } catch (e) {}
    var slots = []; for (var n = 0; n < Math.max(2, old.length); n++) slots.push(n);
    slots.forEach(function (i) {
      if (id === 'batmipatra') { var y = 20 + i * 290; els.push(el('text', 40, y, 1020, 50, 24, 'बातमीचे शीर्षक व दिनांक', '#fff3e0', '#c62828'), el('image', 40, y + 60, 360, 210, 16, '', 'transparent', '#111111'), el('text', 420, y + 60, 640, 210, 18, 'येथे बातमी लिहा', '#ffffff', '#111111')); }
      else { var x = 40 + (i % 2) * 520, vy = 20 + Math.floor(i / 2) * 370, o = old[i] || {}; var v = el('video', x, vy, 500, 285, 16, '', 'transparent', '#111111'); v.url = o.url || ''; els.push(v, el('text', x, vy + 295, 500, 50, 18, o.title || 'व्हिडिओचे नाव व दिनांक', '#eef4ff', '#111111')); }
    });
    p = { id: id, w: W, menu: name, title: name, sub: '', bg: '#ffffff', els: els };
  }
  p.title = name; p.full = true; shortMenu(p);
  localStorage.setItem(k, JSON.stringify(p)); open(id);
}
window.gpPageBuilder = open;
var t = setInterval(function () {
  var pg = $('pg-website');
  if (pg && !$('pb-open')) { var d = document.createElement('div'); d.style.cssText = 'display:flex;justify-content:flex-end;margin-bottom:8px'; d.innerHTML = '<button type="button" id="pb-open" class="btn btn-sf">➕ नवीन पान जोडा</button>'; pg.insertBefore(d, pg.firstChild); $('pb-open').onclick = function () { open(); }; var l = document.createElement('div'); l.id = 'pb-saved'; l.style.marginBottom = '10px'; pg.insertBefore(l, d.nextSibling); }
  if (pg && !$('pb-news')) { var n = document.createElement('div'); n.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-bottom:8px';
    [['pb-news', '📰 ग्रामपंचायत बातमीपत्र', 'batmipatra', 'बातमीपत्र'], ['pb-tv', '📺 ग्रामपंचायत न्यूज चॅनेल', 'news-channel', 'न्यूज चॅनेल']].forEach(function (a) { var b = document.createElement('button'); b.type = 'button'; b.id = a[0]; b.className = 'btn btn-sf'; b.textContent = a[1]; b.onclick = function () { special(a[2], a[3]); }; n.appendChild(b); }); pg.insertBefore(n, pg.firstChild); }
  renderList();
  /* बातमीपत्र, न्यूज चॅनेल व इतर नवीन पाने हा वेबसाईटचाच भाग: मुख्य प्रकाशनाच्या फाईल यादीतच जोडणे */
  var build = window.wbBuildPages, assets = window.wbListStaticAssets;
  if (typeof build === 'function' && typeof assets === 'function' && !window.__pbMerged) {
    var tpl = null;
    window.wbBuildPages = function () { var r = build.apply(this, arguments); tpl = (r && r.pages && r.pages['projects.html']) || null; return r; };
    window.wbListStaticAssets = function () {
      var out = assets.apply(this, arguments), extra = pageFiles(tpl), have = {};
      extra.forEach(function (f) { have[f.path] = 1; });
      return out.filter(function (f) { return !have[f.path]; }).concat(extra);
    };
    window.__pbMerged = 1;
  }
}, 1000);
function pageFiles(tpl) {
  var list = load().filter(function (p) { return p.menu.trim(); }), out = [];
  if (!list.length) return out;
  var file = function (path, content, isText) { out.push({ path: path, content: content, isText: isText }); };
  list.forEach(function (p) {
    var srcs = [];
    p.els.forEach(function (e, i) {
      if (e.imgs) { srcs[i] = e.imgs.map(function (d, k) { var n = 'pages/' + p.id + '-' + i + '-' + k + '.webp'; file(n, d.split(',')[1], false); return n; }); return; }
      if (!e.data) return;
      var ext = ((e.name || '').match(/\.[a-z0-9]{1,6}$/i) || ['.bin'])[0].toLowerCase();
      srcs[i] = 'pages/' + p.id + '-' + i + ext;
      file(srcs[i], e.data.split(',')[1], false);
    });
    file(p.id + '.html', pageHtml(p, srcs, tpl), true);
  });
  var menu = list.filter(function (p) { return !p.hidden; }).map(function (p) { return { id: p.id, menu: p.menu }; });
  file('custom-pages.json', JSON.stringify(menu), true);
  file('custom-menu.js', menuJs(menu), true);
  return out;
}
})();
