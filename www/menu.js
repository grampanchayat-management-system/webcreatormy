/* Master मेनू: डॅशबोर्ड, ग्रामपंचायत जोडा, जोडलेल्या, रिपोर्ट */
window.GPMenu=function(o){
var M=['जानेवारी','फेब्रुवारी','मार्च','एप्रिल','मे','जून','जुलै','ऑगस्ट','सप्टेंबर','ऑक्टोबर','नोव्हेंबर','डिसेंबर'];
var el=function(h){var d=document.createElement('div');d.innerHTML=h;return d},esc=function(s){return String(s||'').replace(/[&<>"]/g,function(c){return'&#'+c.charCodeAt(0)+';'})};
var st=document.createElement('style');st.textContent='.fh{display:none!important}.mn{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}.mn button{flex:1;min-width:130px;padding:10px;border:0;border-radius:8px;background:#e2e8f0;color:#111;font:inherit}.mn button.on{background:#14532d;color:#fff}.pn{background:#fff;color:#111;border-radius:10px;padding:12px;margin-bottom:10px;overflow-x:auto}.pn select{width:auto;margin:3px;padding:7px}.pn table{width:100%;border-collapse:collapse}.pn td,.pn th{border:1px solid #999;padding:5px;text-align:left}';document.head.appendChild(st);
var nav=el(''),dash=el(''),flt=el(''),rep=el('');nav.className='mn';dash.className=flt.className=rep.className='pn';
var first=o.add[0];first.parentNode.insertBefore(nav,first);nav.after(dash,flt,rep);
var F={},data=[],tab='dash',rows=[];
[['dist','सर्व जिल्हे'],['tal','सर्व तालुके'],['y','सर्व वर्षे'],['m','सर्व महिने']].forEach(function(f){var s=document.createElement('select');s.all=f[1];F[f[0]]=s;flt.appendChild(s);s.onchange=draw});
function when(g){var d=new Date(parseInt(g.id,36));return isNaN(d)?null:d}
function opts(k,vals,label){var s=F[k],v=s.value;s.innerHTML='';s.add(new Option(s.all,''));Array.from(new Set(vals)).sort().forEach(function(x){s.add(new Option(label?label(x):x,x))});s.value=v;if(s.selectedIndex<0)s.value=''}
function table(h,r){return'<table><tr>'+h.map(function(x){return'<th>'+x+'</th>'}).join('')+'</tr>'+r.map(function(a){return'<tr>'+a.map(function(x){return'<td>'+esc(x)+'</td>'}).join('')+'</tr>'}).join('')+'</table>'}
function draw(){
 opts('dist',data.map(function(g){return g.dist}));opts('tal',data.filter(function(g){return!F.dist.value||g.dist===F.dist.value}).map(function(g){return g.tal}));
 opts('y',data.filter(when).map(function(g){return String(when(g).getFullYear())}));opts('m',M.map(function(x,i){return String(i+10)}),function(x){return M[x-10]});
 var isRep=tab==='rep';F.y.hidden=F.m.hidden=!isRep;
 var ok=data.map(function(g){var d=when(g);return(!F.dist.value||g.dist===F.dist.value)&&(!F.tal.value||g.tal===F.tal.value)&&(!isRep||((!F.y.value||d&&d.getFullYear()==F.y.value)&&(!F.m.value||d&&d.getMonth()==F.m.value-10)))});
 o.cards().forEach(function(c,i){c.classList.toggle('fh',!ok[i])});
 rows=data.filter(function(g,i){return ok[i]}).map(function(g,i){var d=when(g);return[i+1,g.name||g.v,g.tal||g.t,g.dist||g.d,d?d.toLocaleDateString('en-GB'):'-']});
 var by={};data.forEach(function(g){by[g.dist]=(by[g.dist]||0)+1});
 dash.innerHTML='<h2>एकूण जोडलेल्या ग्रामपंचायती: '+data.length+'</h2>'+table(['जिल्हा','ग्रामपंचायती'],Object.keys(by).map(function(k){return[k,by[k]]}));
 rep.innerHTML='<p><b>एकूण: '+rows.length+'</b> <button id="pdf">⬇️ PDF डाउनलोड</button></p>'+table(H,rows);
 rep.querySelector('#pdf').onclick=function(){var t=['dist','tal','y','m'].map(function(k){return F[k].value?F[k].selectedOptions[0].text:''}).filter(Boolean).join(' | ');
  o.pdf('<!DOCTYPE html><meta charset="utf-8"><style>body{font-family:"Nirmala UI","Noto Sans Devanagari",sans-serif}table{width:100%;border-collapse:collapse}td,th{border:1px solid #000;padding:5px;text-align:left}</style><h2>ग्रामपंचायत अहवाल</h2><p>'+esc(t||'सर्व')+' — एकूण: '+rows.length+'</p>'+table(H,rows))}}
var H=['अ.क्र.','ग्रामपंचायत','तालुका','जिल्हा','जोडल्याची तारीख'];
function show(){o.add.forEach(function(e){e.classList.toggle('fh',tab!=='add')});o.list.forEach(function(e){e.classList.toggle('fh',tab!=='list')});dash.classList.toggle('fh',tab!=='dash');rep.classList.toggle('fh',tab!=='rep');flt.classList.toggle('fh',tab!=='list'&&tab!=='rep');
 Array.from(nav.children).forEach(function(b){b.className=b.dataset.t===tab?'on':''});draw()}
[['dash','📊 डॅशबोर्ड'],['add','➕ ग्रामपंचायत जोडा'],['list','🏛️ जोडलेल्या ग्रामपंचायती'],['rep','📄 रिपोर्ट']].forEach(function(t){var b=document.createElement('button');b.type='button';b.textContent=t[1];b.dataset.t=t[0];b.onclick=function(){tab=t[0];show()};nav.appendChild(b)});
function load(){Promise.resolve(o.items()).then(function(l){data=l;show()})}
load();return{reload:load,go:function(t){tab=t;show()}};
};
