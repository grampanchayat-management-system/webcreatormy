(function(){
var S=[['🏠 मुखपृष्ठ','marquee-text home-text home-photo-preview logo-preview'],['ℹ️ पंचायत','panch-text'],['📜 योजना','schemes-list'],['📢 सूचना','notices-list notice-pdfs-list'],['📋 सनद','charter-list'],['⚖️ माहिती अधिकार','rti-officer rti-desig rti-phone rti-email rti-appellate rti-appellate-contact rti-addr'],['🏗️ सुविधा','infra-grid'],['👥 लोकसंख्या','pop-grid'],['🧑‍💼 पदाधिकारी','people-list committee-tbl'],['🚧 प्रकल्प','pj-list'],['🖼️ गॅलरी','gallery-grid'],['📞 संपर्क','contact-phone contact-email contact-addr']];
var $=function(i){return document.getElementById('wb-'+i)};
function score(e){if(!e)return null;if(e.tagName==='IMG')return e.getAttribute('src')&&e.style.display!=='none'?1:0;
 if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName))return e.value.trim()?1:0;
 var f=e.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=hidden]):not([type=button]),textarea');
 if(f.length)return [].filter.call(f,function(x){return x.value.trim()}).length/f.length;
 return e.querySelector('img,button,a')?1:0}
function copy(t){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}
function tokens(){['gh-token','complaint-token'].forEach(function(id){var i=$(id);if(!i||i.dataset.cp)return;i.dataset.cp=1;var d=document.createElement('div');
 [['📋 टोकन कॉपी',function(b){if(!i.value)return;copy(i.value);b.textContent='✅ कॉपी झाले';setTimeout(function(){b.textContent='📋 टोकन कॉपी'},1500)}],['👁 दाखवा/लपवा',function(){i.type=i.type==='password'?'text':'password'}]].forEach(function(x){var b=document.createElement('button');b.type='button';b.className='btn btn-out';b.textContent=x[0];b.style.margin='4px 6px 0 0';b.onclick=function(){x[1](b)};d.appendChild(b)});
 i.insertAdjacentElement('afterend',d)})}
function dash(){var pg=document.getElementById('pg-website');if(!pg)return;tokens();var d=document.getElementById('gp-dash');
 if(!d){d=document.createElement('div');d.id='gp-dash';var m={};try{m=JSON.parse(localStorage.getItem('GP_MASTERS'))||{}}catch(e){}
  var h=document.createElement('div');h.style.cssText='background:#eef4ff;border-radius:10px;padding:10px;font-weight:700;margin-bottom:8px;user-select:none';h.textContent='📍 गाव: '+(m['s-gp']||'-')+' | तालुका: '+(m['s-tal']||'-')+' | जिल्हा: '+(m['s-dist']||'-');d.appendChild(h);
  var g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px;margin-bottom:14px';
  S.forEach(function(s){var p=s[0].indexOf(' '),b=document.createElement('button');b.type='button';b.style.cssText='border:0;background:#fff;color:#111;border-radius:16px;box-shadow:0 1px 5px #0003;padding:10px 6px;font-family:inherit';
   b.innerHTML='<div style="font-size:30px">'+s[0].slice(0,p)+'</div><div style="font-size:12px;min-height:32px">'+s[0].slice(p+1)+'</div><div style="height:7px;background:#e5e7eb;border-radius:4px;overflow:hidden"><i style="display:block;height:100%"></i></div><small></small>';
   b.onclick=function(){var e=$(s[1].split(' ')[0]);if(e)(e.closest('.card')||e.parentElement).scrollIntoView({behavior:'smooth'})};g.appendChild(b)});
  d.appendChild(g);pg.insertBefore(d,pg.firstChild)}
 d.lastChild.childNodes.forEach(function(b,n){var v=S[n][1].split(' ').map(function(i){return score($(i))}).filter(function(x){return x!==null}),p=v.length?Math.round(100*v.reduce(function(a,c){return a+c},0)/v.length):0,bar=b.querySelector('i');
  bar.style.width=p+'%';bar.style.background=p<40?'#dc2626':p<75?'#eab308':'#16a34a';b.querySelector('small').textContent=p+'%'})}
setInterval(dash,1500)})();

/* नागरिकांची सनद: ७ दाखले आधीपासून भरलेले (वापरकर्ता बदलू शकतो) */
(function(){
var N=['जन्म दाखला','मृत्यू दाखला','विवाह नोंदणी दाखला','नमुना ८ उतारा','येणे बाकी नाही (ना-थकबाकी) दाखला','दारिद्र्य रेषेखालील (BPL) दाखला','निराधार दाखला'];
var V={days:'७ दिवस',fee:'२०',officer:'ग्रामपंचायत अधिकारी'};
function fill(){var d=loadWebsiteData(),l=d.charter||[];
 N.forEach(function(n){var r=l.filter(function(x){return String(x.service||'').trim()===n})[0];if(!r){r={service:n};l.push(r)}
  for(var k in V)if(!String(r[k]||'').trim())r[k]=V[k]});
 d.charter=l;saveWebsiteData(d);wbRenderList('charter',l)}
window.wbCharterDefaults=fill;
var t=setInterval(function(){var e=document.getElementById('wb-charter-list');
 if(!e||!e.offsetParent||typeof loadWebsiteData!=='function')return;clearInterval(t);
 var n=e.parentElement.querySelector('.note-s');if(n&&n.textContent.indexOf('आपोआप')>-1)n.textContent='७ दाखले कालावधी, शुल्क व अधिकाऱ्यासह आधीच भरलेले आहेत. हवे तसे बदलू शकता.';
 if(!localStorage.getItem('GP_CHARTER7')){fill();localStorage.setItem('GP_CHARTER7','1')}},1000)})();

/* नोटीस बोर्ड: प्रत्येक सूचनेसोबत PDF किंवा फोटो */
(function(){
var MB=1048576,esc=function(s){return String(s||'').replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})};
function set(i,att){var d=loadWebsiteData();if(!d.notices||!d.notices[i])return;if(att)d.notices[i].att=att;else delete d.notices[i].att;saveWebsiteData(d);wbRenderList('notices',d.notices)}
function pick(i,f){if(!f)return;var r=new FileReader();
 if(/^image\//.test(f.type)){r.onload=function(){var m=new Image();m.onload=function(){var k=Math.min(1,1200/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.round(m.width*k);c.height=Math.round(m.height*k);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);set(i,{name:f.name,data:c.toDataURL('image/jpeg',0.75)})};m.onerror=function(){showToast('⚠️ हा फोटो उघडता आला नाही')};m.src=r.result};r.readAsDataURL(f)}
 else if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){if(f.size>2*MB)return showToast('⚠️ PDF २ MB पेक्षा लहान हवी');r.onload=function(){set(i,{name:f.name,data:'data:application/pdf;base64,'+String(r.result).split(',')[1]})};r.readAsDataURL(f)}
 else showToast('⚠️ फक्त PDF किंवा फोटो निवडा')}
setInterval(function(){var l=document.getElementById('wb-notices-list');if(!l||!l.querySelector('[data-wb-list="notices"]')||typeof loadWebsiteData!=='function')return;
 var n=loadWebsiteData().notices||[];Array.prototype.forEach.call(l.children,function(row,i){if(row.querySelector('.gp-att')||!n[i])return;
  var d=document.createElement('div');d.className='gp-att';d.style.marginTop='6px';var a=n[i].att;
  d.innerHTML='<label>📎 PDF / फोटो</label> <input type="file" accept="application/pdf,image/*">'+(a?'<div>✅ '+esc(a.name)+' <button type="button" class="btn btn-out">✖ काढा</button></div>':'');
  d.querySelector('input').onchange=function(){pick(i,this.files[0])};if(a)d.querySelector('button').onclick=function(){set(i)};row.appendChild(d)})},1000);
/* वेबसाईटवर: त्या सूचनेच्या कार्डमध्ये फोटो / PDF */
if(typeof window.wbBuildPages==='function'){var build=window.wbBuildPages;
 var add=function(out){var h=out&&out.pages&&out.pages['notices.html'];if(!h)return out;var n=loadWebsiteData().notices||[],at=0;
  n.forEach(function(x){var s=h.indexOf('<div class="notice-card">',at);if(s<0)return;var e=h.indexOf('</p></div>',s);if(e<0)return;e+=4;at=e;var a=x.att;if(!a||!/^data:(image\/jpeg|application\/pdf);base64,[A-Za-z0-9+\/=]+$/.test(a.data))return;
   var t=a.data.indexOf('data:image')===0?'<img src="'+a.data+'" alt="'+esc(a.name)+'" style="max-width:100%;height:auto;margin-top:8px">':'<div style="margin-top:8px"><a href="'+a.data+'" download="'+esc(a.name)+'">📄 '+esc(a.name)+' (PDF डाउनलोड)</a></div>';
   h=h.slice(0,e)+t+h.slice(e);at=e+t.length});out.pages['notices.html']=h;return out};
 window.wbBuildPages=function(){var o=build.apply(this,arguments);return o&&o.then?o.then(add):add(o)}}
})();
/* GP V2 सारखी रंगसंगती: नेव्ही-हिरवी पट्टी, केशरी बटणे, पांढरी कार्डे */
(function(){
var H='linear-gradient(135deg,#0D2B5E,#1a3d7c 50%,#1a5c2a)',SF='linear-gradient(135deg,#FF6B00,#FF8C42)';
var s=document.createElement('style');s.textContent=
'body{font-family:Mangal,"Nirmala UI","Noto Sans Devanagari",Arial,sans-serif!important;background:#eef2f7!important;color:#424242}'+
'header,#gp-app-top,#bar{background:'+H+'!important;color:#fff!important;border-bottom:3px solid #D4A017!important;box-shadow:0 4px 20px rgba(0,0,0,.3)}'+
'.box,.card,.pn,#ab,details{background:#fff!important;border:1px solid #E8E8E8!important;border-radius:12px!important;box-shadow:0 2px 8px rgba(0,0,0,.08)}'+
'.box h2,.pn h2,.card h2,.card h3,summary{color:#0D2B5E!important;font-weight:700}'+
'.box button,.card button,#ab button,details button,.pn button{background:'+SF+'!important;color:#fff!important;border:0!important;border-radius:7px!important;font-weight:700;cursor:pointer}'+
'.box button.alt,#l button{background:#fff!important;color:#0D2B5E!important;border:1px solid #E8E8E8!important;border-left:5px solid #FF6B00!important;text-align:left;box-shadow:0 2px 8px rgba(0,0,0,.08)}'+
'input,select,textarea{border:1px solid #c9d1e0;border-radius:7px}input:focus,select:focus,textarea:focus{outline:2px solid #1a3d7c}'+
'.mn button{background:#fff!important;color:#0D2B5E!important;border:1px solid #E8E8E8!important;border-bottom:4px solid #D4A017!important;border-radius:10px!important;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.08)}'+
'.mn button.on{background:'+H+'!important;color:#fff!important}'+
'.pn th{background:#0D2B5E;color:#fff}.pn tr:nth-child(even) td{background:#FFF8F0}'+
'#gp-app-top button.on{color:#0D2B5E!important}#bar button{background:#ffffff2b;color:#fff;border:1px solid #ffffff55;border-radius:7px;padding:6px 14px;font-weight:700}'+
'#gp-dash>div:first-child{background:#fff!important;border-left:5px solid #FF6B00;color:#0D2B5E}#gp-dash button{border:1px solid #E8E8E8!important;border-top:4px solid #0D2B5E!important;border-radius:12px!important;color:#0D2B5E!important}';
document.head.appendChild(s)})();

/* वेबसाईटवर 🎬 व्हिडिओ मेनू: फक्त YouTube लिंक + नाव */
(function(){
var esc=function(s){return String(s||'').replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})};
var vid=function(u){var m=String(u||'').match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);return m?m[1]:''};
function list(){return loadWebsiteData().videos||[]}
function save(v){var d=loadWebsiteData();d.videos=v;saveWebsiteData(d);draw()}
function draw(){var l=document.getElementById('gp-vlist');if(!l)return;l.innerHTML='';list().forEach(function(x,i){var r=document.createElement('div');r.style.cssText='display:flex;gap:8px;align-items:center;margin-top:8px';
 r.innerHTML='<img src="https://i.ytimg.com/vi/'+vid(x.url)+'/default.jpg" style="width:80px;border-radius:6px"><span style="flex:1">'+esc(x.title)+'</span><button type="button" class="btn btn-out">✖ काढा</button>';
 r.lastChild.onclick=function(){var v=list();v.splice(i,1);save(v)};l.appendChild(r)})}
setInterval(function(){var a=document.getElementById('wb-notices-list');if(!a||document.getElementById('gp-video')||typeof loadWebsiteData!=='function')return;
 var b=document.createElement('div');b.id='gp-video';b.style.cssText='margin:16px 0;padding:12px;border:1px solid #ddd;border-radius:10px';
 b.innerHTML='<div class="section-hdr">🎬 व्हिडिओ</div><input id="gp-vurl" type="url" placeholder="YouTube व्हिडिओची लिंक पेस्ट करा" style="width:100%;margin-bottom:6px"><input id="gp-vtitle" type="text" placeholder="व्हिडिओ कशाचा आहे ते लिहा" style="width:100%;margin-bottom:6px"><button type="button" class="btn btn-sf">+ व्हिडिओ जोडा</button><div id="gp-vlist"></div>';
 a.insertAdjacentElement('afterend',b);
 b.querySelector('button').onclick=function(){var u=document.getElementById('gp-vurl'),t=document.getElementById('gp-vtitle');if(!vid(u.value))return showToast('⚠️ योग्य YouTube लिंक टाका');var v=list();v.unshift({url:u.value.trim(),title:t.value.trim()});save(v);u.value=t.value='';showToast('✅ व्हिडिओ जोडला. वेबसाईट प्रकाशित करा.')};draw()},1000);
if(typeof window.wbBuildPages!=='function')return;var build=window.wbBuildPages;
function add(out){var p=out&&out.pages,v=list().filter(function(x){return vid(x.url)});if(!p||!p['notices.html']||!v.length)return out;
 var cards=v.map(function(x){var i=vid(x.url);return'<a class="vcard" href="https://www.youtube.com/watch?v='+i+'" target="_blank" rel="noopener"><div class="vimg"><img loading="lazy" src="https://i.ytimg.com/vi/'+i+'/hqdefault.jpg" alt=""><span>▶</span></div><b>'+esc(x.title)+'</b></a>'}).join('');
 var css='<style>.vgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:20px}@media(max-width:900px){.vgrid{grid-template-columns:repeat(2,1fr)}}@media(max-width:500px){.vgrid{grid-template-columns:1fr}}.vcard{text-decoration:none;color:#111;display:block}.vimg{position:relative;aspect-ratio:16/9;overflow:hidden;border-radius:12px;background:#000}.vimg img{width:100%;height:100%;object-fit:cover}.vimg span{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(204,0,0,.9);color:#fff;border-radius:10px;padding:5px 16px}.vcard b{display:block;margin-top:8px;line-height:1.4}</style>';
 var h=p['notices.html'],s=h.indexOf('<div class="container">'),e=h.indexOf('<!-- 🌦️',s);if(e<0)e=h.indexOf('<div class="section">',s);if(s<0||e<0)return out;s+='<div class="container">'.length;
 var w=h.indexOf('const apiKey',e),a=w<0?-1:h.lastIndexOf('<script',w),b=a<0?-1:h.indexOf('</'+'script>',w);if(b<0)return out;
 h=h.slice(0,s)+css+'<h2>🎬 व्हिडिओ</h2><div class="vgrid">'+cards+'</div>\n</div>\n'+h.slice(b+9);p['videos.html']=h.replace(/– नोटीस बोर्ड/g,'– व्हिडिओ');
 Object.keys(p).forEach(function(k){if(typeof p[k]==='string'&&p[k].indexOf('href="videos.html"')<0)p[k]=p[k].replace(/(<a[^>]*href="notices\.html"[^>]*>[^<]*<\/a>)/,'$1\n    <a href="videos.html">व्हिडिओ</a>')});return out}
window.wbBuildPages=function(){var o=build.apply(this,arguments);return o&&o.then?o.then(add):add(o)};
})();

/* वेबसाईट मेनू: प्रत्येक बटणाला बॉर्डर, उघडलेल्या पानाला वेगळा रंग */
(function(){
if(typeof window.wbBuildPages!=='function')return;var build=window.wbBuildPages;
var css='<style id="gp-nav">.menu{gap:6px!important;padding:6px!important}.menu a{border:1px solid currentColor!important;border-radius:8px!important;margin:0!important;padding:8px 12px!important}.menu a.gp-on{background:#FF6B00!important;color:#fff!important;border-color:#fff!important;font-weight:700!important}</style>';
var js='<'+'script>(function(){function f(u){return u.pathname.split("/").pop()||"index.html"}function m(){document.querySelectorAll(".menu a").forEach(function(a){a.classList.toggle("gp-on",f(a)===f(location)&&a.search===location.search)})}m();addEventListener("load",function(){m();setTimeout(m,800)})})();</'+'script>';
function add(out){var p=out&&out.pages;if(p)Object.keys(p).forEach(function(k){var h=p[k];if(!/\.html$/.test(k)||typeof h!=='string'||h.indexOf('id="gp-nav"')>=0)return;var i=h.lastIndexOf('</body>');if(i>=0)p[k]=h.slice(0,i)+css+js+'\n'+h.slice(i)});return out}
window.wbBuildPages=function(){var o=build.apply(this,arguments);return o&&o.then?o.then(add):add(o)};
})();
