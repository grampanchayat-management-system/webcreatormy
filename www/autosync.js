/* Master संगणक ⇄ मोबाईल: खाजगी GitHub repository द्वारे आपोआप sync (यादी पानावर) */
window.GPSync=function(A,host){
var G=function(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}},S=function(k,v){localStorage.setItem(k,JSON.stringify(v))};
var box=document.createElement('details');box.style.cssText='background:#fff;color:#111;border-radius:10px;padding:10px;margin-bottom:10px';
box.innerHTML='<summary>🔄 आपोआप Sync <span></span></summary><input placeholder="GitHub Username"><input placeholder="खाजगी (Private) Repository नाव"><input type="password" placeholder="GitHub Token"><input type="password" placeholder="Sync पासवर्ड (दोन्हीकडे तोच)"><button type="button">आत्ता Sync करा</button>';
host.parentNode.insertBefore(box,host);
var I=box.querySelectorAll('input'),msg=box.querySelector('span'),c=G('GP_SYNC_CFG',{}),busy=false;I[0].value=c.u||'';I[1].value=c.r||'';I[2].value=c.t||'';I[3].value=c.p||'';
box.querySelector('button').onclick=function(){c={u:I[0].value.trim(),r:I[1].value.trim(),t:I[2].value.trim(),p:I[3].value};S('GP_SYNC_CFG',c);run(true)};
async function api(path,opt,raw){var r=await fetch('https://api.github.com/repos/'+c.u+'/'+c.r+path,Object.assign({cache:'no-store',headers:{Authorization:'Bearer '+c.t,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'}},opt));
 if(r.status===404&&!opt&&path)return null;if(!r.ok)throw new Error('GitHub '+r.status);return r.json()}
async function sha1(t){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(t)))).map(function(x){return('0'+x.toString(16)).slice(-2)}).join('')}
function b64(t){var u=new TextEncoder().encode(t),s='';for(var i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
/* Token कधीही ऑनलाइन पाठवायचे नाहीत */
function strip(o){if(!o||typeof o!=='object')return o;var n=Array.isArray(o)?[]:{};Object.keys(o).sort().forEach(function(k){if(!/token/i.test(k))n[k]=strip(o[k])});return n}
function keep(n,old){if(old&&n&&typeof old==='object')Object.keys(old).forEach(function(k){if(/token/i.test(k)){if(!n[k])n[k]=old[k]}else if(typeof old[k]==='object'&&n[k])keep(n[k],old[k])});return n}
function parse(s){try{return JSON.parse(s)||{}}catch(e){return{}}}
var name=function(g){return sha1([g.state,g.dist,g.tal,g.name].join('|')).then(function(h){return h+'.json'})};
async function key(){var e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(c.p),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:e.encode('gp-sync|'+c.r),iterations:200000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function lock(t){var iv=crypto.getRandomValues(new Uint8Array(12)),x=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},await key(),new TextEncoder().encode(t))),s='';[iv,x].forEach(function(u){for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i])});return btoa(s)}
async function unlock(t){var u=Uint8Array.from(atob(t),function(x){return x.charCodeAt(0)});try{return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},await key(),u.subarray(12)))}catch(e){throw new Error('Sync पासवर्ड जुळत नाही')}}
function unpack(s){var o=parse(s);if(o.GP_WEBSITE)o.GP_WEBSITE=parse(o.GP_WEBSITE);return o}
function pack(o){var n=Object.assign({},o);if(n.GP_WEBSITE)n.GP_WEBSITE=JSON.stringify(n.GP_WEBSITE);return JSON.stringify(n)}
/* आपोआप: दिवसातून एकदा; manual=true: लगेच */
async function run(manual){
 if(busy||!c.u||!c.r||!c.t||!c.p||A.editing())return;
 if(manual!==true&&Date.now()-G('GP_SYNC_LAST',0)<864e5){msg.textContent='शेवटचा: '+new Date(G('GP_SYNC_LAST',0)).toLocaleString('en-GB');return}
 busy=true;busy=true;msg.textContent='⏳';var changed=false;
 try{
  var repo=await api('');if(!repo.private)throw new Error('Repository Private करा');
  var files={};((await api('/contents/gps'))||[]).forEach(function(f){files[f.name]=f.sha});
  var st=G('GP_SYNC_STATE',{}),gone=G('GP_SYNC_GONE',[]),local={},list=await A.list();
  for(var g of list){var fn=await name(g);local[fn]=g;gone=gone.filter(function(x){return x!==fn})}
  Object.keys(st).forEach(function(fn){if(!local[fn]&&gone.indexOf(fn)<0)gone.push(fn)});
  for(var fn2 in files){if(local[fn2]||gone.indexOf(fn2)>=0)continue;
   var d=await api('/contents/gps/'+fn2,null,true),id=await A.add(d.meta);local[fn2]=Object.assign({id:id},d.meta);delete st[fn2];changed=true}
  for(var f in local){
   var m=local[f],web=unpack(await A.read(m.id)),mine=JSON.stringify(strip(web)),full=JSON.stringify(web),h=await sha1(full),was=st[f]||{},empty=full==='{}';
   var up=!files[f]?!empty:(!empty&&h!==was.hash),down=!!files[f]&&(files[f]!==was.sha||empty);
   if(down){var rem=await api('/contents/gps/'+f,null,true),theirs=rem.enc?JSON.parse(await unlock(rem.enc)):{GP_WEBSITE:rem.web},same=JSON.stringify(strip(theirs))===mine;
    if(!same&&up&&!confirm(m.name+': दोन्हीकडे वेगवेगळी माहिती आहे.\nOK = ऑनलाइन माहिती घ्या\nCancel = या उपकरणातील माहिती ठेवा'))down=false;
    else{var sent=JSON.stringify(theirs),next=keep(theirs,web),nt=JSON.stringify(next);
     if(nt!==full){if(!await A.write(m.id,pack(next)))continue;changed=true}
     st[f]={sha:files[f],hash:await sha1(sent)};if(nt===sent)continue;web=next;h=await sha1(nt);up=true}}
   if(up){var meta={name:m.name,tal:m.tal,dist:m.dist,state:m.state};
    var r=await api('/contents/gps/'+f,{method:'PUT',body:JSON.stringify({message:'sync',sha:files[f],content:b64(JSON.stringify({meta:meta,enc:await lock(JSON.stringify(web))}))})});st[f]={sha:r.content.sha,hash:h}}
   else if(!st[f]&&!files[f])st[f]={}}
  S('GP_SYNC_STATE',st);S('GP_SYNC_GONE',gone);S('GP_SYNC_LAST',Date.now());msg.textContent='✅ '+new Date().toLocaleTimeString('en-GB');
  if(changed)A.done()
 }catch(e){msg.textContent='❌ '+e.message}
 busy=false}
run();setInterval(run,3600000);return run};
