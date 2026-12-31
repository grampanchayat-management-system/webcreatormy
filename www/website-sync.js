/* वेबसाईट माहिती समक्रमण: GP चे सॉफ्टवेअर आणि वेबसाईट-निर्माता दोघांचे बदल एकमेकांवर पुसले जाऊ नयेत.
   वेबसाईटच्या repository मध्ये gp-website-data.json ठेवली जाते (Token / पासवर्ड त्यात कधीच जात नाहीत). */
(function () {
  'use strict';
  var FILE = 'gp-website-data.json', PRIVATE = /token|password|passwd|secret|apikey|api_key/i, STATE = 'GP_PAGESYNC';
  var PLACE = ['s-gp', 's-tal', 's-dist', 's-dir-s', 's-dir-d', 's-dir-t', 's-dir-v'];
  var rawFetch = window.fetch.bind(window), timer = null, pending = 0, lastAlert = 0, checked = { at: 0, ok: false, repo: '' };
  function js(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  function cfg() { var g = js('GP_WEBSITE').github || {}; var v = function (i) { var e = document.getElementById(i); return e ? String(e.value || '').trim() : ''; };
    return { user: v('wb-gh-user') || g.user || '', repo: v('wb-gh-repo') || g.repo || '', token: v('wb-gh-token') || g.token || '' }; }
  function ready(c) { return !!(c.user && c.repo && c.token); }
  function base(c) { return 'https://api.github.com/repos/' + encodeURIComponent(c.user) + '/' + encodeURIComponent(c.repo) + '/contents/'; }
  function call(c, path, opt, raw) {
    opt = opt || {};
    opt.headers = { Authorization: 'token ' + c.token, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' };
    opt.cache = 'no-store';
    return rawFetch(base(c) + path, opt);
  }
  function readText(c, path) {
    return call(c, path, {}, true).then(function (r) { if (r.status === 404) return null; if (!r.ok) throw new Error('GitHub ' + r.status); return r.text(); });
  }
  function remote(c) { return readText(c, FILE).then(function (t) { return t ? JSON.parse(t) : null; }); }
  function strip(o) {
    if (Array.isArray(o)) return o.map(strip);
    if (!o || typeof o !== 'object') return o;
    var n = {}; Object.keys(o).forEach(function (k) { if (!PRIVATE.test(k)) n[k] = strip(o[k]); }); return n;
  }
  /* संगणकावरील खाजगी किल्ल्या (Token) आणलेल्या माहितीत परत ठेवणे */
  function restore(next, old) {
    if (!old || typeof old !== 'object' || Array.isArray(old)) return next;
    Object.keys(old).forEach(function (k) {
      if (PRIVATE.test(k)) next[k] = old[k];
      else if (old[k] && typeof old[k] === 'object' && !Array.isArray(old[k])) { if (!next[k]) next[k] = {}; restore(next[k], old[k]); }
    });
    return next;
  }
  function pageKeys() { var a = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('GP_PAGE_') === 0) a.push(k); } return a; }
  function snapshot(rev) {
    var pages = {}, place = {}, m = js('GP_MASTERS');
    pageKeys().forEach(function (k) { pages[k] = localStorage.getItem(k); });
    PLACE.forEach(function (k) { if (m[k]) place[k] = m[k]; });
    return { v: 1, rev: rev, at: new Date().toISOString(), by: window.GP_BUILDER ? 'builder' : 'gp', site: strip(js('GP_WEBSITE')), pages: pages, place: place };
  }
  function state(c) { var s = js(STATE); return s.repo === c.user + '/' + c.repo ? s : {}; }
  function canon(o) {
    if (Array.isArray(o)) return '[' + o.map(canon).join(',') + ']';
    if (o && typeof o === 'object') return '{' + Object.keys(o).sort().filter(function (k) { return o[k] !== '' && o[k] !== null && k !== 'github' && !PRIVATE.test(k); }).map(function (k) { return JSON.stringify(k) + ':' + canon(o[k]); }).join(',') + '}';
    return JSON.stringify(o) || 'null';
  }
  function localPrint() {
    var t = canon(js('GP_WEBSITE')) + pageKeys().sort().map(function (k) { return k + localStorage.getItem(k); }).join('|'), h = 5381;
    for (var i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0;
    return h + ':' + t.length;
  }
  function setState(c, rev, pages, fp) { localStorage.setItem(STATE, JSON.stringify({ repo: c.user + '/' + c.repo, rev: rev, pages: pages, fp: fp || localPrint() })); }
  function b64(s) { var u = new TextEncoder().encode(s), o = ''; for (var i = 0; i < u.length; i += 32768) o += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(o); }
  function unb64(s) { var b = atob(String(s).replace(/\s/g, '')), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new TextDecoder().decode(u); }
  function note(t) { var e = document.getElementById('gp-sync-note'); if (e) e.textContent = t; box('sub', t, /^⚠/.test(t)); }
  /* प्रकाशनाची स्थिती होमसह कोणत्याही पानावर दिसणारी चौकट */
  function box(id, t, bad) {
    var b = document.getElementById('gp-pub-box');
    if (!b) {
      if (!t) return;
      b = document.createElement('div'); b.id = 'gp-pub-box';
      b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:80px;z-index:100000;width:min(520px,92vw);box-sizing:border-box;background:#fff;border:2px solid #14532d;border-radius:10px;box-shadow:0 6px 24px #0004;padding:12px 40px 12px 14px;font-size:14px;font-weight:700';
      b.innerHTML = '<button type="button" aria-label="बंद" style="position:absolute;top:6px;right:8px;border:0;background:none;font-size:18px;cursor:pointer">✖</button><div id="gp-pub-main"></div><div id="gp-pub-sub" style="margin-top:4px"></div>';
      b.firstChild.onclick = function () { b.remove(); };
      document.body.appendChild(b);
    }
    var e = b.querySelector('#gp-pub-' + id); e.textContent = t || ''; e.style.color = bad ? '#c62828' : '#14532d';
  }
  function watchStatus() {
    var f = window.wbStatus;
    if (typeof f !== 'function' || f.__box) return;
    var w = function (t, bad) { if (String(t).indexOf('GitHub repository तपासत') >= 0) box('sub', ''); box('main', t, bad); return f.apply(this, arguments); };
    w.__box = 1; window.wbStatus = w;
  }
  setInterval(watchStatus, 500);

  /* प्रकाशित झाल्यावर माहिती फाईल अद्ययावत करणे */
  function upload(c) {
    return call(c, FILE).then(function (r) {
      if (r.status === 404) return {};
      if (!r.ok) throw new Error('GitHub ' + r.status);
      return r.json();
    }).then(function (old) {
      var rev = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), snap = snapshot(rev), fp = localPrint();
      return call(c, FILE, { method: 'PUT', body: JSON.stringify({ message: 'website data', content: b64(JSON.stringify(snap)), sha: old.sha }) }).then(function (r) {
        if (!r.ok) throw new Error('GitHub ' + r.status);
        setState(c, rev, Object.keys(snap.pages), fp); checked = { at: Date.now(), ok: true, repo: c.user + '/' + c.repo };
        note('✅ वेबसाईटवरील माहिती अद्ययावत (' + new Date().toLocaleString('en-GB') + ')');
      });
    }).catch(function (e) { note('⚠️ माहिती फाईल पाठवता आली नाही (' + e.message + '). पुन्हा "प्रकाशित करा" दाबा.'); });
  }
  function schedule(c) {
    clearTimeout(timer);
    note('⏳ प्रकाशन पूर्ण होईपर्यंत सॉफ्टवेअर बंद करू नका…');
    timer = setTimeout(function () { if (pending) return schedule(c); upload(c); }, 6000);
  }
  /* आपल्याकडे जुनी माहिती असेल तर प्रकाशन थांबवणे */
  function mayWrite(c) {
    var repo = c.user + '/' + c.repo;
    if (checked.repo === repo && checked.ok && Date.now() - checked.at < 60000) { checked.at = Date.now(); return Promise.resolve(true); }
    return remote(c).then(function (d) {
      var ok = !d || d.rev === state(c).rev;
      checked = { at: Date.now(), ok: ok, repo: repo };
      if (!ok && Date.now() - lastAlert > 15000) {
        lastAlert = Date.now();
        setTimeout(function () { alert('प्रकाशन थांबवले.\n\nया वेबसाईटवर दुसऱ्या ठिकाणाहून नवीन बदल झाले आहेत. आधी "⬇ वेबसाईटवरील ताजी माहिती आणा" दाबा, मग तुमचा बदल करून प्रकाशित करा.'); }, 50);
      }
      return ok;
    });
  }
  /* वेबसाईट-निर्मात्याकडे कर नोंदी नसतात — GP ने पाठवलेली कर यादी जशीच्या तशी ठेवणे */
  function keepTax(c, opt) {
    var body = JSON.parse(opt.body), neu = unb64(body.content);
    if (!/^\s*let data\s*=\s*\[\s*\]\s*;/.test(neu)) return Promise.resolve(opt);
    return readText(c, 'tax-data.js').then(function (old) {
      var i = old ? old.indexOf('let discountCfg') : -1, j = neu.indexOf('let discountCfg');
      if (old && (i < 0 || j < 0)) throw new Error('tax-data.js ओळखता आली नाही');
      if (old) body.content = b64(old.slice(0, i) + neu.slice(j));
      return Object.assign({}, opt, { body: JSON.stringify(body) });
    });
  }
  window.fetch = function (input, opt) {
    var url = String(input && input.url || input), method = String(opt && opt.method || 'GET').toUpperCase(), c = cfg();
    if (method !== 'PUT' && method !== 'DELETE' || !ready(c) || url.indexOf(base(c)) !== 0) return rawFetch(input, opt);
    var path = url.slice(base(c).length).split('?')[0];
    var run = function (o) { pending++; return rawFetch(input, o).then(function (r) { pending--; if (r.ok && path !== 'tax-data.js') schedule(c); return r; }, function (e) { pending--; throw e; }); };
    if (path === 'tax-data.js') return window.GP_BUILDER ? keepTax(c, opt).then(run) : run(opt);
    return mayWrite(c).then(function (ok) { return ok ? run(opt) : new Response('{"message":"conflict"}', { status: 409 }); });
  };

  function apply(c, d) {
    var old = js('GP_WEBSITE'), site = restore(d.site || {}, old);
    site.github = { user: c.user, repo: c.repo, token: c.token };
    if (!site.lastPublishedAt && d.at) site.lastPublishedAt = d.at;
    localStorage.setItem('GP_WEBSITE', JSON.stringify(site));
    (state(c).pages || []).forEach(function (k) { if (!(k in (d.pages || {}))) localStorage.removeItem(k); });
    Object.keys(d.pages || {}).forEach(function (k) { if (k.indexOf('GP_PAGE_') === 0) localStorage.setItem(k, d.pages[k]); });
    var m = js('GP_MASTERS'); Object.keys(d.place || {}).forEach(function (k) { if (PLACE.indexOf(k) >= 0 && !m[k]) m[k] = d.place[k]; }); localStorage.setItem('GP_MASTERS', JSON.stringify(m));
    setState(c, d.rev, Object.keys(d.pages || {})); checked.at = 0;
    note('✅ ताजी माहिती आली. पान पुन्हा उघडत आहे…');
    setTimeout(function () { location.reload(); }, 1500);
  }

  /* 🔄 आपोआप: Token असेल तर Username व Repository शोधणे आणि मोबाईलवरून प्रकाशित झालेली माहिती आणणे */
  var busy = false, asked = '', lastSig = '', started = Date.now();
  function gh(token, path) {
    return rawFetch('https://api.github.com' + path, { cache: 'no-store', headers: { Authorization: 'token ' + token, Accept: 'application/vnd.github+json' } })
      .then(function (r) { if (!r.ok) throw new Error('GitHub ' + r.status); return r.json(); });
  }
  function discover(c) {
    return gh(c.token, '/user').then(function (u) {
      if (c.user && c.user.toLowerCase() !== u.login.toLowerCase()) return c;
      return gh(c.token, '/user/repos?affiliation=owner&visibility=public&per_page=100&sort=pushed').then(function (list) {
        return Promise.all(list.slice(0, 30).map(function (r) {
          var t = { user: u.login, repo: r.name, token: c.token };
          return remote(t).then(function (d) { return d ? t : null; }, function () { return null; });
        })).then(function (all) {
          var found = all.filter(Boolean);
          if (found.length !== 1) return c; /* एकापेक्षा जास्त वेबसाईट असतील तर अंदाज लावू नये */
          var w = js('GP_WEBSITE'); w.github = found[0]; localStorage.setItem('GP_WEBSITE', JSON.stringify(w));
          [['wb-gh-user', 'user'], ['wb-gh-repo', 'repo'], ['wb-gh-token', 'token']].forEach(function (p) { var e = document.getElementById(p[0]); if (e) e.value = found[0][p[1]]; });
          return found[0];
        });
      });
    });
  }
  function auto(fresh) {
    var c = cfg();
    if (busy || pending || !c.token) return Promise.resolve();
    busy = true;
    return (c.user && c.repo ? Promise.resolve(c) : discover(c)).then(function (c) {
      if (!ready(c)) return;
      return remote(c).then(function (d) {
        var s = state(c);
        if (!d || d.rev === s.rev) return;
        var w = js('GP_WEBSITE'), empty = !pageKeys().length && !Object.keys(w).some(function (k) { return k !== 'github' && w[k] && canon(w[k]) !== '{}' && canon(w[k]) !== '[]'; });
        var unchanged = empty || (!!s.fp && s.fp === localPrint());
        if (unchanged && fresh) return apply(c, d);
        if (asked === d.rev) return;
        asked = d.rev;
        if (confirm('मोबाईल / दुसऱ्या ठिकाणाहून वेबसाईट प्रकाशित झाली आहे (' + new Date(d.at).toLocaleString('en-GB') + ').\n\nती माहिती इथे आणायची?' + (unchanged ? '' : '\nइथले प्रकाशित न केलेले वेबसाईट बदल जातील.'))) apply(c, d);
      });
    }).catch(function () {}).then(function () { busy = false; });
  }
  /* दिवसातून एकदाच आपोआप तपासणी (लगेच हवे असल्यास "⬇ ताजी माहिती आणा" बटण) */
  setInterval(function () {
    var c = cfg(), day = new Date().toDateString();
    if (c.token.length < 20 || busy || pending) return;
    var sig = day + '|' + c.token.slice(-6) + '|' + c.user + '|' + c.repo;
    if (localStorage.getItem('GP_WEBSITE_AUTO') === sig) return;
    var fresh = !lastSig || Date.now() - started < 15000; lastSig = sig;
    localStorage.setItem('GP_WEBSITE_AUTO', sig); auto(fresh);
  }, 3000);

  /* ⬇ ताजी माहिती आणणे */
  function pull() {
    var c = cfg();
    if (!ready(c)) return alert('आधी खाली GitHub Token, Username आणि Repository भरा.');
    note('⏳ माहिती आणत आहे…');
    return remote(c).then(function (d) {
      if (!d) { note(''); return alert('या वेबसाईटवर अजून माहिती फाईल नाही. इथून एकदा प्रकाशित केल्यावर ती तयार होईल.'); }
      if (!confirm('वेबसाईटवरील माहिती (' + new Date(d.at).toLocaleString('en-GB') + ') आणायची?\n\nया संगणकावरील प्रकाशित न केलेले वेबसाईट बदल जातील.')) { note(''); return; }
      apply(c, d);
    }).catch(function (e) { note(''); alert('माहिती आणता आली नाही: ' + e.message); });
  }
  window.gpSyncPull = pull;
  setInterval(function () {
    var pg = document.getElementById('pg-website');
    if (!pg || document.getElementById('gp-sync-bar')) return;
    var d = document.createElement('div'); d.id = 'gp-sync-bar'; d.style.cssText = 'display:flex;gap:10px;align-items:center;justify-content:flex-end;flex-wrap:wrap;margin-bottom:8px';
    d.innerHTML = '<span id="gp-sync-note" style="font-size:13px;color:#14532d"></span><button type="button" class="btn btn-nv" id="gp-sync-pull">⬇ वेबसाईटवरील ताजी माहिती आणा</button>';
    pg.insertBefore(d, pg.firstChild); document.getElementById('gp-sync-pull').onclick = pull;
  }, 1000);
})();
