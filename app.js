const ADMIN='201000314562';
const LBL={verified:'✓ رقم متأكد منه',source:'رقم من مصدر منشور',unverified:'غير متحقق منه'};
const $=s=>document.querySelector(s);
let D=[],city='الكل',spec='الكل',query='',favOnly=false;
let favs=new Set(JSON.parse(localStorage.getItem('favs')||'[]'));
const norm=s=>(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g,' ').trim();
function lev(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>1)return 2;const p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){let prev=p[0];p[0]=i;for(let j=1;j<=n;j++){const t=p[j];p[j]=Math.min(p[j]+1,p[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}return p[n]}
const TITLES=new Set(['د','دكتور','دكتوره','دكتره','دكتر','دكاتره','الدكتور','الدكتوره']);
function match(d,q){if(!q)return true;const hay=norm([d.n,d.s,d.p,d.c,d.x].join(' '));const words=hay.split(' ');
 return q.split(' ').filter(t=>t&&!TITLES.has(t)).every(t=>hay.includes(t)||(t.length>=4&&words.some(w=>w.length>=3&&lev(w.slice(0,t.length+1),t)<=1)))}
const id=d=>d.n+'|'+d.c;
function wa(d){let t=d.t.replace(/\D/g,'');return /^01\d{9}$/.test(t)?'https://wa.me/2'+t:null}
function share(d){const txt=d.n+'\n'+d.s+'\n'+(d.p?d.p+'\n':'')+(d.t?'📞 '+d.t+'\n':'')+'من دليل «دكتوري بطامية»\n'+location.origin+location.pathname;
 if(navigator.share)navigator.share({text:txt}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent(txt))}
function mapUrl(d){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([d.n,d.p,d.c,'الفيوم'].filter(Boolean).join(' '))}
function fixUrl(d){return 'https://wa.me/'+ADMIN+'?text='+encodeURIComponent('تصحيح بيانات في دليل دكتوري بطامية\nالدكتور: '+d.n+'\nالتصحيح: ')}
function buildChips(){
 const cs=['الكل',...[...new Set(D.map(d=>d.c))].sort((a,b)=>D.filter(x=>x.c===b).length-D.filter(x=>x.c===a).length)];
 $('#cities').innerHTML=cs.map(c=>`<button class="chip ${c===city?'on':''}" data-c="${c}">${c==='الكل'?'كل المراكز':c}</button>`).join('')+`<button class="chip fav ${favOnly?'on':''}" id="favb">♥ مفضلاتي (${favs.size})</button>`;
 const pool=D.filter(d=>city==='الكل'||d.c===city);const base=s=>s.split(' ')[0];
 const cnt={};pool.forEach(d=>{const k=base(d.s||'غير محدد');cnt[k]=(cnt[k]||0)+1});
 const ss=['الكل',...Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])];
 $('#specs').innerHTML=ss.map(s=>`<button class="chip ${s===spec?'on':''}" data-s="${s}">${s}${s==='الكل'?'':' ('+cnt[s]+')'}</button>`).join('');
}
function render(){
 const q=norm(query);let n=0;
 const list=D.filter(d=>(city==='الكل'||d.c===city)&&(spec==='الكل'||(d.s||'غير محدد').split(' ')[0]===spec)&&(!favOnly||favs.has(id(d)))&&match(d,q));
 $('#cnt').textContent=list.length?(list.length===1?'نتيجة واحدة':list.length+' نتيجة'):'مفيش نتائج';
 $('#list').innerHTML=list.length?list.map(d=>{const i=D.indexOf(d),w=wa(d);return `<div class="card"><div class="row"><div class="av">${(d.n.replace(/^(دكتورة|دكتور|د\.)\s*/,'')[0]||'د')}</div>
 <div class="info"><h3>${esc(d.n)}</h3><div class="spec">${esc(d.s||'')}</div><div class="meta">${d.p?esc(d.p)+'<br>':''}${d.h?'🕒 '+esc(d.h)+'<br>':''}${d.x?esc(d.x)+'<br>':''}<span>المركز: ${esc(d.c)}</span>${d.t?' · '+esc(d.t):''}</div>
 <span class="badge b-${d.k}">${LBL[d.k]}${d.k==='unverified'&&!d.t?' (مفيش رقم)':''}</span>${d.k==='source'&&d.src?`<div class="srcline">المصدر: ${d.u?`<a href="${esc(d.u)}" target="_blank" rel="noopener" style="color:inherit">${esc(d.src)}</a>`:esc(d.src)}</div>`:''}</div>
 <button class="heart ${favs.has(id(d))?'on':''}" data-f="${i}" aria-label="مفضلة">${favs.has(id(d))?'♥':'♡'}</button></div>
 <div class="acts"><a class="call ${d.t?'':'off'}" href="${d.t?'tel:'+d.t:'#'}">اتصال</a>${d.t2?`<a class="call" href="tel:${esc(d.t2)}">اتصال بالرقم التاني</a>`:''}<a class="wa ${w?'':'off'}" href="${w||'#'}" target="_blank" rel="noopener">واتساب</a>
 <a href="${mapUrl(d)}" target="_blank" rel="noopener">الخريطة</a><button data-sh="${i}">مشاركة</button></div>
 <a class="fix" href="${fixUrl(d)}" target="_blank" rel="noopener">اقترح تصحيح لبيانات الدكتور</a></div>`}).join(''):'<div class="empty">مفيش نتائج. جرّب اسم تاني أو اختار «كل المراكز».</div>';
}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;
 if(t.dataset.c){city=t.dataset.c;spec='الكل';buildChips();render()}
 else if(t.dataset.s){spec=t.dataset.s;buildChips();render()}
 else if(t.id==='favb'){favOnly=!favOnly;buildChips();render()}
 else if(t.dataset.f){const d=D[+t.dataset.f],k=id(d);favs.has(k)?favs.delete(k):favs.add(k);localStorage.setItem('favs',JSON.stringify([...favs]));buildChips();render()}
 else if(t.dataset.sh){share(D[+t.dataset.sh])}
 else if(t.id==='sug'){openSug()}
 else if(t.id==='adm'){e.preventDefault();window.open('https://wa.me/'+ADMIN)}
});
$('#q').addEventListener('input',e=>{query=e.target.value;render()});
fetch('data.json').then(r=>r.json()).then(j=>{
 const order={طامية:0};D=j.filter(x=>x.z!=='1'&&x.z!==1&&x.z!==true).sort((a,b)=>(order[a.c]??1)-(order[b.c]??1));const P=new URLSearchParams(location.search);city=P.get('city')||'طامية';query=P.get('q')||'';$('#q').value=query;buildChips();render()});
let dp;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;$('#ins').style.display='inline-block'});
$('#ins').onclick=()=>{if(dp){dp.prompt();dp=null;$('#ins').style.display='none'}};
if(/iphone|ipad/i.test(navigator.userAgent)&&!navigator.standalone)$('#iosnote').style.display='block';
function showUpd(){if(document.getElementById('updbar'))return;const b=document.createElement('button');b.id='updbar';b.className='updbar';b.textContent='فيه تحديث جديد للتطبيق، اضغط هنا للتحديث';b.onclick=()=>location.reload();document.body.insertBefore(b,document.body.firstChild)}
if('serviceWorker' in navigator){let had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)showUpd();had=true})}
window.__showUpd=showUpd;

/* anonymous counters: no ids, no names. Once per device per day for visits, every tap for the download button. */
function hit(k){try{fetch('https://abacus.jasoncameron.dev/hit/tamiya-doctors/'+k,{keepalive:true}).catch(()=>{})}catch(e){}}
function dayStr(){const d=new Date();return ''+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')}
(function(){try{const ds=dayStr(),pwa=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true,k=pwa?'pwa-open':'web-visit',mk='cnt_'+k;if(localStorage.getItem(mk)!==ds){localStorage.setItem(mk,ds);hit(k+'-total');hit(k+'-'+ds)}}catch(e){}})();
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#dl');if(a){hit('apk-click-total');hit('apk-click-'+dayStr())}});

(function(){const n=document.getElementById('newdocs');if(!n)return;fetch('config.json?'+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(c=>{const t=(c.banner||'').trim();if(!t)return;let k='nd_'+t.length+'_'+t.charCodeAt(5)+t.charCodeAt(t.length-3);try{if(localStorage.getItem(k))return}catch(e){}document.getElementById('nd-t').textContent=t;n.style.display='flex';document.getElementById('nx').onclick=()=>{n.style.display='none';try{localStorage.setItem(k,'1')}catch(e){}}}).catch(()=>{})})();

/* suggest-a-doctor form: nothing is stored, the message opens in WhatsApp for the user to send */
function openSug(){const m=document.getElementById('sugm');document.getElementById('sugf').style.display='block';document.getElementById('sugok').style.display='none';document.getElementById('sugerr').textContent='';m.style.display='flex';setTimeout(()=>{const f=document.getElementById('sg-n');if(f)f.focus()},50)}
function closeSug(){document.getElementById('sugm').style.display='none'}
(function(){const m=document.getElementById('sugm');if(!m)return;
document.getElementById('sgx').onclick=closeSug;document.getElementById('sgok').onclick=()=>{closeSug();document.getElementById('sugf').reset()};
m.addEventListener('click',e=>{if(e.target===m)closeSug()});
document.getElementById('sugf').addEventListener('submit',e=>{e.preventDefault();
const v=id=>document.getElementById(id).value.trim();const n=v('sg-n'),s=v('sg-s'),ad=v('sg-a'),p=v('sg-p');
const err=document.getElementById('sugerr');
if(!n||!s){err.textContent='اكتب اسم الدكتور والتخصص الأول';return}
err.textContent='';
const txt='اقتراح دكتور لدليل دكتوري بطامية\nاسم الدكتور: '+n+'\nالتخصص: '+s+'\nالعنوان: '+ad+'\nرقم العيادة: '+p;
window.open('https://wa.me/'+ADMIN+'?text='+encodeURIComponent(txt),'_blank');
document.getElementById('sugf').style.display='none';document.getElementById('sugok').style.display='block'})})();
