/* वेबसाईट मेनू (ॲप): 🏠 होम (icon ने माहिती भरा) आणि 🌐 वेबसाईट (पूर्वीचे पूर्ण पान) */
(function(){
var $=function(i){return document.getElementById(i)},page=null,pageSave=null,tab='home',cur=null,hidden=[];
var el=function(t,h,css){var e=document.createElement(t);e.innerHTML=h||'';if(css)e.style.cssText=css;return e};
var card=function(){var h=$('wb-gh-token');while(h&&!(h.classList&&h.classList.contains('card')))h=h.parentElement;return h};
function groups(){var c=card(),out=[],g=null;if(!c)return out;
 Array.prototype.forEach.call(c.children,function(x){
  if(x.classList.contains('section-hdr')||x.id==='gp-video'){var t=x.id==='gp-video'?'🎬 व्हिडिओ':(x.childNodes[0].textContent||x.textContent).trim();
   var p=t.indexOf(' '),n=t.slice(p+1).split('(')[0].split('—')[0].trim();g={key:t,icon:t.slice(0,p),name:t.indexOf('माहिती अधिकार —')>0?'माहिती अधिकार PDF':n||'माहिती',els:[x]};out.push(g)}
  else if(g&&x.tagName!=='HR'&&x.id!=='wb-publish-status'&&!x.querySelector('[id=wb-pay-btn]'))g.els.push(x)});
 return out}
function percent(g){var n=0,d=0;g.els.forEach(function(x){
  var f=[].slice.call(x.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=hidden]),textarea'));
  if(/^(INPUT|TEXTAREA)$/.test(x.tagName))f.push(x);if(x.id==='gp-video'){d++;if((loadWebsiteData().videos||[]).length)n++;return}
  f.forEach(function(i){d++;if(i.value.trim())n++});
  if(!f.length&&/-(list|gallery-grid)/.test(x.id)){d++;if(x.querySelector('img,button'))n++}
  if(x.tagName==='IMG'||x.querySelector('input[type=file]')&&x.querySelector('img[src]')){d++;n++}});
 return d?Math.round(100*n/d):null}
function btn(t,bg,fn,id){var b=el('button',t,'flex:1;border:0;border-radius:6px;padding:7px 12px;font-size:12px;font-weight:700;color:#fff;font-family:inherit;cursor:pointer;background:'+bg);b.type='button';if(id)b.id=id;b.onclick=fn;return b}
function restore(){hidden.forEach(function(e){e.style.display=e.dataset.gpd||''});hidden=[]}
function hide(e){if(hidden.indexOf(e)<0){e.dataset.gpd=e.style.display;hidden.push(e)}else if(e.style.display!=='none')e.dataset.gpd=e.style.display;e.style.display='none'}
var tabs=el('div','','display:flex;gap:8px;margin-bottom:10px'),home=el('div'),bar=el('div','','position:sticky;bottom:0;z-index:998;display:none;gap:8px;padding:10px;background:#fff;box-shadow:0 -2px 10px #0003');
var th=btn('🏠 होम','#0D2B5E',function(){go('home')},'gpw-home'),tw=btn('🌐 वेबसाईट','#0D2B5E',function(){go('web')},'gpw-web');tabs.append(th,tw);[th,tw].forEach(function(b){b.style.flex='0 0 auto';b.style.minWidth='120px'});
bar.append(btn('⬅ होम','#64748b',function(){drop();cur=null;draw();apply()}),btn('💾 जतन करा','#FF6B00',function(){if(cur==='@page')pageSave();else window.wbSave()}));
function tile(icon,name,extra,fn){var b=el('button','<span style="font-size:18px;line-height:1">'+icon+'</span><span style="flex:1;min-width:0;text-align:left;font-size:12px;font-weight:600;line-height:1.35"></span>'+extra,'display:flex;align-items:center;gap:8px;min-height:46px;padding:6px 10px;border:1px solid #dfe3ea;border-left:3px solid #0D2B5E;background:#fff;color:#0D2B5E;border-radius:8px;font-family:inherit;cursor:pointer');b.type='button';b.children[1].textContent=name;b.onclick=fn;$('gpw-grid').appendChild(b)}
/* होम पानावर वरती: वेबसाईट उघडा (डावीकडे) व लिंक कॉपी (उजवीकडे) */
function siteUrl(){var g={};try{g=loadWebsiteData().github||{}}catch(e){}if(!g.user||!g.repo)return'';var u=g.user.toLowerCase();return'https://'+u+'.github.io/'+(g.repo.toLowerCase()===u+'.github.io'?'':g.repo+'/')}
function withUrl(f){var u=siteUrl();if(u)f(u);else if(window.showToast)window.showToast('⚠️ आधी GitHub माहिती भरून वेबसाईट प्रकाशित करा')}
function openSite(){withUrl(function(u){window.open(u,window.Capacitor?'_system':'_blank')})}
function copySite(){withUrl(function(u){var a=document.createElement('textarea');a.value=u;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();if(window.showToast)window.showToast('✅ लिंक कॉपी झाली')})}
function draw(){
 home.innerHTML='<div id="gpw-pub" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;margin-bottom:10px"></div><div id="gpw-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px"></div>';
 $('gpw-pub').appendChild(btn('🔗 वेबसाईट उघडा','#0D2B5E',openSite,'gp-link-open'));$('gpw-pub').appendChild(btn('🚀 वेबसाईट प्रकाशित करा','#FF6B00',function(){window.wbPublish()},'gpw-publish'));$('gpw-publish').style.cssText+=';flex:0 0 auto;padding:8px 20px';$('gpw-pub').appendChild(btn('📋 लिंक कॉपी','#0D2B5E',copySite,'gp-link-copy'));['gp-link-open','gp-link-copy'].forEach(function(i){$(i).style.flex='0 0 auto'});
 groups().forEach(function(g){var p=percent(g),col=p<40?'#dc2626':p<75?'#eab308':'#16a34a';
  tile(g.icon,g.name,p===null?'':'<small style="color:'+col+';font-weight:700">'+p+'%</small>',function(){cur=g.key;apply();window.scrollTo(0,0)})});
 [['pb-news','📰','बातमीपत्र'],['pb-tv','📺','न्यूज चॅनेल']].forEach(function(a){if($(a[0]))tile(a[1],a[2],'',function(){$(a[0]).click()})})}
function apply(keep){if(!keep)restore();var pg=$('pg-website'),c=card();if(!pg||!c)return;
 th.style.background=tab==='home'?'#FF6B00':'#94a3b8';tw.style.background=tab==='web'?'#FF6B00':'#94a3b8';
 home.style.display=tab==='home'&&!cur?'':'none';bar.style.display=tab==='home'&&cur?'flex':'none';
 if(tab==='web')return;
 if(cur==='@page'){Array.prototype.forEach.call(pg.children,function(x){if(x!==tabs&&x!==page&&x!==bar)hide(x)});return}
 if(!cur){Array.prototype.forEach.call(pg.children,function(x){if(x!==tabs&&x!==home)hide(x)});return}
 var g=groups().filter(function(x){return x.key===cur})[0];if(!g)return;
 Array.prototype.forEach.call(c.children,function(x){if(g.els.indexOf(x)<0)hide(x)});
 for(var e=c;e&&e!==pg;e=e.parentElement)Array.prototype.forEach.call(e.parentElement.children,function(s){if(s!==e&&s!==tabs&&s!==bar)hide(s)})}
/* उशिरा load होणारे भाग आले की होम पान आपोआप पुन्हा लावणे */
var last='';
function sig(){return groups().map(function(g){return g.key+percent(g)}).join()+!!$('pb-news')+!!$('pb-tv')}
function sync(){if(tab!=='home'||home.parentNode!==$('pg-website'))return;if(!cur){var s=sig();if(s!==last){last=s;draw()}}apply(true)}
function drop(){if(page){if(pageSave)pageSave();page.remove();page=null}}
/* बातमीपत्र / न्यूज चॅनेल: इतर icon प्रमाणे याच पानात उघडणे */
window.gpWebPage=function(node,save){restore();drop();page=node;pageSave=save;tab='home';cur='@page';$('pg-website').insertBefore(node,bar);apply();window.scrollTo(0,0)};
function go(t){drop();tab=t;cur=null;restore();if(t==='home')draw();apply()}
window.gpWebTab=go;
/* होम/वेबसाईट बटणे सर्वात वर; कृती बटणे एका ओळीत */
var row=el('div','','display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-bottom:10px');
function arrange(){var pg=$('pg-website');if(!pg||tabs.parentNode!==pg)return;
 if(pg.firstElementChild!==tabs)pg.insertBefore(tabs,pg.firstChild);
 if(tabs.nextSibling!==row)pg.insertBefore(row,tabs.nextSibling);
 ['gp-sync-pull','pb-news','pb-tv','pb-open'].forEach(function(i){var b=$(i);if(b&&b.parentNode!==row)row.appendChild(b)})}
setInterval(function(){arrange();sync()},300);
var timer=setInterval(function(){var pg=$('pg-website');if(!pg||!card()||typeof window.showPg!=='function')return;clearInterval(timer);
 pg.insertBefore(home,pg.firstChild);pg.insertBefore(tabs,home);pg.appendChild(bar);arrange();
 var old=window.showPg;window.showPg=function(p){var r=old.apply(this,arguments);if(p==='website')setTimeout(function(){go('home')},0);return r};
 go('home')},400);
})();
