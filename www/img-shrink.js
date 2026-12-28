/* वेबसाईटवर (GitHub) जाणारा प्रत्येक फोटो आपोआप लहान करणे: कमाल १२०० px, साधारण १५० KB च्या आत */
(function(){
if(window.__gpShrink)return;window.__gpShrink=1;
var MAX=1200,TARGET=150*1024,SKIP=100*1024,raw=window.fetch;
function load(src){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i)};i.onerror=no;i.src=src})}
function clear(c){var d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(var i=3;i<d.length;i+=16)if(d[i]<250)return true;return false}
/* data URL → लहान data URL (लहान होत नसेल तर तोच) */
function shrink(url){
  if(url.length*0.75<=SKIP)return Promise.resolve(url);
  return load(url).then(function(img){
    var side=MAX,q=0.75,out=url;
    for(var n=0;n<6;n++){
      var k=Math.min(1,side/Math.max(img.width,img.height)),c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      var png=/^data:image\/png/.test(url)&&clear(c),d=c.toDataURL(png?'image/png':'image/jpeg',q);
      if(d.length<out.length)out=d;
      if(out.length*0.75<=TARGET)break;
      side=Math.round(side*0.85);q=Math.max(0.55,q-0.07);
    }
    return out;
  }).catch(function(){return url});
}
window.gpShrinkImage=shrink;
/* पानाच्या मजकुरात (HTML/JS/JSON) साठवलेले फोटोही लहान करणे */
function inside(b64){
  var text=new TextDecoder().decode(Uint8Array.from(atob(b64),function(c){return c.charCodeAt(0)}));
  var found=text.match(/data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+\/=]{130000,}/g);
  if(!found)return Promise.resolve(null);
  return found.reduce(function(p,old){return p.then(function(){return shrink(old).then(function(d){if(d!==old)text=text.split(old).join(d)})})},Promise.resolve()).then(function(){
    var b=new TextEncoder().encode(text),s='';for(var i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s)});
}
window.fetch=function(u,o){
  var self=this,args=arguments,path=String(u&&u.url||u).match(/api\.github\.com\/repos\/.+\/contents\/([^?]+)/);
  var m=path&&path[1].match(/\.(jpe?g|png|webp|html|js|json)$/i);
  if(!m||!o||String(o.method).toUpperCase()!=='PUT'||typeof o.body!=='string')return raw.apply(self,args);
  var body;try{body=JSON.parse(o.body)}catch(e){return raw.apply(self,args)}
  var ext=m[1].toLowerCase(),c=String(body.content||'').replace(/\s/g,''),job;
  if(/^(html|js|json)$/.test(ext))job=Promise.resolve().then(function(){return inside(c)});
  else job=shrink('data:image/'+(ext==='png'?'png':ext==='webp'?'webp':'jpeg')+';base64,'+c).then(function(d){return d.slice(d.indexOf(',')+1)});
  return job.catch(function(){return null}).then(function(n){
    if(!n)return raw.apply(self,args);
    body.content=n;return raw.call(self,u,Object.assign({},o,{body:JSON.stringify(body)}));
  });
};
})();
