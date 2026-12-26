window.GPRegister=function(box,DIR,mc,open,activate){
 var P=window.GP_PAY||{},upi='upi://pay?pa='+encodeURIComponent(P.upi)+'&pn='+encodeURIComponent(P.name)+'&am='+P.amount+'&cu=INR';
 box.innerHTML='<div class="box"><h2>📝 वेबसाईट ॲप नोंदणी</h2><select id="r-s"></select><select id="r-d"></select><select id="r-t"></select><select id="r-v"></select><input id="r-w" inputmode="numeric" maxlength="10" placeholder="WhatsApp नंबर (आवश्यक)"><p>Mobile / Machine Code: <b style="user-select:all">'+mc+'</b></p><button id="r-go">Submit करा</button><div id="r-pay" hidden><p style="text-align:center">रक्कम ₹'+P.amount+'<br><img src="'+P.qr+'" style="max-width:220px;width:100%"><br>UPI: <b>'+P.upi+'</b></p><button id="r-upi">📲 UPI ॲपने पैसे भरा</button><input id="r-u" inputmode="numeric" maxlength="12" placeholder="12 अंकी UTR / Transaction ID"><button id="r-send">📤 पेमेंट तपशील WhatsApp वर पाठवा</button></div><p>Key मिळाल्यावर इथे पेस्ट करा:</p><textarea id="r-k" rows="3" placeholder="APP3-..."></textarea><button id="r-act">✅ सक्रिय करा</button><div id="r-e" style="color:#c62828"></div></div>';
 var $=function(i){return document.getElementById('r-'+i)},ids=['s','d','t','v'],lab=['राज्य','जिल्हा','तालुका','गाव'];
 function fill(n){var o=DIR;for(var j=0;j<n;j++)o=o&&o[$(ids[j]).value];var l=!o?[]:n<3?Object.keys(o):o.filter(function(x){return x[2]}).map(function(x){return x[0]});
  $(ids[n]).innerHTML='';$(ids[n]).add(new Option(lab[n]+' निवडा',''));l.sort().forEach(function(k){$(ids[n]).add(new Option(k,k))});for(var m=n+1;m<4;m++){$(ids[m]).innerHTML='';$(ids[m]).add(new Option(lab[m]+' निवडा',''))}}
 fill(0);ids.slice(0,3).forEach(function(i,n){$(i).onchange=function(){fill(n+1)}});
 function ok(){var e=ids.some(function(i){return !$(i).value})?'राज्य, जिल्हा, तालुका, गाव निवडा.':!/^[6-9]\d{9}$/.test($('w').value)?'योग्य 10 अंकी WhatsApp नंबर टाका.':'';$('e').textContent=e;return !e}
 $('go').onclick=function(){if(ok())$('pay').hidden=false};
 $('upi').onclick=function(){open(upi)};
 $('send').onclick=function(){if(!ok())return;if(!/^\d{12}$/.test($('u').value)){$('e').textContent='12 अंकी UTR टाका.';return}
  open('https://wa.me/'+P.whatsapp+'?text='+encodeURIComponent('नवीन Web App नोंदणी\nगाव: '+$('v').value+'\nतालुका: '+$('t').value+'\nजिल्हा: '+$('d').value+'\nराज्य: '+$('s').value+'\nWhatsApp: '+$('w').value+'\nMachine Code: '+mc+'\nरक्कम: ₹'+P.amount+'\nUTR: '+$('u').value))};
 $('act').onclick=function(){if(!activate($('k').value))$('e').textContent='❌ Key चुकीची आहे किंवा दुसऱ्या उपकरणाची आहे.'};
};
