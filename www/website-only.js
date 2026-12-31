/* वेबसाईट ॲप: फक्त वेबसाईटचा भाग. कर नोंदी या ॲपमध्ये नसतात, म्हणून ऑनलाइन कर यादी जशीच्या तशी ठेवली जाते. */
(function () {
  window.GP_BUILDER = true;
  var st = document.createElement('style');
  st.textContent = '#gpw-home,#gpw-web{display:none!important}.hdr,.navbar,.nav,#gp-demo-chip,#gp-gate{display:none!important}' +
    '#gp-app-top{position:sticky;top:0;z-index:999;display:flex;justify-content:space-between;align-items:center;gap:8px;background:#14532d;color:#fff;padding:10px 12px;font-weight:700}' +
    '#gp-app-top{flex-wrap:wrap}#gp-app-top nav{display:flex;gap:6px}' +
    '#gp-app-top button{border:0;border-radius:8px;padding:8px 10px;background:#ffffff33;color:#fff;font-weight:700}' +
    '#gp-app-top button.on{background:#fff;color:#14532d}' +
    /* लहान पडद्यावर प्रत्येक तक्रार एक स्वतंत्र कार्ड */
    '@media (max-width:760px){#wb-complaints-list table,#wb-complaints-list tbody,#wb-complaints-list tr,#wb-complaints-list td{display:block;width:auto!important}' +
    '#wb-complaints-list colgroup,#wb-complaints-list thead{display:none}' +
    '#wb-complaints-list tr{border:1px solid #cbd5e1;border-radius:10px;margin-bottom:10px;overflow:hidden}' +
    '#wb-complaints-list td{border:0!important;text-align:left!important;font-size:14px!important;padding:5px 10px!important}' +
    '#wb-complaints-list td:before{font-weight:700;color:#475569;font-size:12px}' +
    ['दिनांक', 'नाव', 'मोबाईल', 'विषय', 'तपशील', 'स्थिती'].map(function (t, i) { return '#wb-complaints-list td:nth-child(' + (i + 1) + '):before{content:"' + t + ': "}'; }).join('') +
    '#wb-complaints-list td:nth-child(7) button{width:100%;padding:11px;font-size:15px}}';
  document.head.appendChild(st);
  /* key मध्ये GitHub खाते दिले असल्यास फक्त त्याच खात्यावर लिहिता येते */
  function lockAccount() {
    var user = String(window.GP_APP_USER || '').toLowerCase();
    if (!user) return;
    var f = window.fetch, last = 0;
    window.fetch = function (input, opt) {
      var url = String(input && input.url || input), method = String(opt && opt.method || 'GET').toUpperCase();
      var m = url.match(/^https:\/\/api\.github\.com\/repos\/([^\/?#]+)/i);
      if (m && method !== 'GET' && decodeURIComponent(m[1]).toLowerCase() !== user) {
        if (Date.now() - last > 10000) { last = Date.now(); setTimeout(function () { alert('हे ॲप फक्त "' + window.GP_APP_USER + '" या GitHub खात्यावर वेबसाईट प्रकाशित करू शकते.'); }, 50); }
        return Promise.resolve(new Response('{"message":"account locked"}', { status: 403 }));
      }
      return f.apply(window, arguments);
    };
    setInterval(function () { var e = document.getElementById('wb-gh-user'); if (e) { e.value = window.GP_APP_USER; e.readOnly = true; } }, 1000);
  }
  setTimeout(function () {
    lockAccount();
    window.gpStatsPublish = function () { return Promise.resolve(false); };
    window.gpStatsAuto = function () {};
    var toast = window.showToast;
    if (toast) window.showToast = function (m) { if (String(m).indexOf('अहवाल') < 0) return toast.apply(this, arguments); };
    try { window.showPg('website'); window.loadWebsiteForm(); } catch (e) { console.error(e); }
    var m = {}; try { m = JSON.parse(localStorage.getItem('GP_MASTERS') || '{}'); } catch (e) {}
    var top = document.createElement('div'); top.id = 'gp-app-top';
    var t = document.createElement('span'); t.textContent = '🌐 ग्रामपंचायत ' + (m['s-gp'] || '');
    top.appendChild(t);
    var nav = document.createElement('nav');
    [['home', '🏠 होम', function () { window.showPg('website'); window.loadWebsiteForm(); }],
     ['website', '🌐 वेबसाईट', function () { window.showPg('website'); window.loadWebsiteForm(); setTimeout(function () { if (window.gpWebTab) window.gpWebTab('web'); }, 20); }],
     ['complaints', '📋 तक्रारी पहा', function () { window.showPg('complaints'); window.wbLoadComplaints(); }]].forEach(function (x, i) {
      var b = document.createElement('button'); b.type = 'button'; b.id = 'gp-tab-' + x[0]; b.textContent = x[1]; if (!i) b.className = 'on';
      b.onclick = function () { nav.querySelectorAll('button').forEach(function (y) { y.className = y === b ? 'on' : ''; }); x[2](); window.scrollTo(0, 0); };
      nav.appendChild(b);
    });
    var sw = document.createElement('button'); sw.type = 'button'; sw.textContent = '🔁 GP बदला'; sw.onclick = function () { setTimeout(function () { location.reload(); }, 1500); }; nav.appendChild(sw);
    top.appendChild(nav); document.body.insertBefore(top, document.body.firstChild);
  }, 800);
})();
