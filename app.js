{
const {Q,C,T}=window.GIS, D=864e5, $=s=>document.querySelector(s), M=$('#m');
const byId=Object.fromEntries(Q.map(q=>[q.id,q])), cById=Object.fromEntries(C.map(c=>[c.id,c]));
const SHORT=['','Khái niệm GIS','Cơ sở định vị','Dữ liệu không gian','Cấu trúc dữ liệu','Truy vấn','Thống kê, phân tích','Hiển thị','Ứng dụng','Ngoài sách'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])).replace(/([xy])\u0304/g,'<span class="ov">$1</span>');
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const cq=c=>Q.filter(q=>q.c===c), num=n=>n.toLocaleString('vi-VN');
const ic={map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',book:'<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>',quiz:'<path d="M4 6l1.500 1.500L8 5M4 12l1.500 1.500L8 11M4 18l1.500 1.500L8 17M12 6h9M12 12h9M12 18h9"/>',card:'<rect x="3" y="7" width="14" height="13" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v10"/>',note:'<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4l3 2"/>',save:'<path d="M6 3h12v18l-6-4.500L6 21z"/>',list:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>'};
const svg=(k,on)=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${on?' style="fill:currentColor"':''}>${ic[k]}</svg>`;

/* ---------- chuyển động ---------- */
// Mọi chuyển động chạy sau khi nội dung mới đã hiện đủ, nên bấm nhanh không phải chờ. Máy bật "giảm chuyển động" thì bỏ qua hết
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches, OUT='cubic-bezier(.2,.8,.2,1)';
const anim=(e,k,ms=260,o={})=>{if(!e||calm())return;const a=e.animate(k,{duration:ms,easing:OUT,...o});
 // trình duyệt có thể ngưng chuyển động ở khung bị ẩn: sau hạn này thì nhảy thẳng tới trạng thái cuối
 setTimeout(()=>a.playState!=='finished'&&a.finish(),(o.delay||0)+ms+300)};
const rise=(es,y=14,gap=35,d0=0)=>[...es].forEach((e,i)=>anim(e,[{opacity:0,translate:`0 ${y}px`},{opacity:1,translate:'0 0'}],280,{delay:d0+Math.min(i,8)*gap,fill:'backwards'}));
const grow=(e,from=0)=>e&&anim(e,[{width:typeof from==='number'?from+'%':from},{width:e.style.width}],600);
let drawn=false;
function enter(h){const r=M.firstElementChild;if(!r)return;
 if(h==='ban-do'){rise(M.querySelectorAll('#hero h1,#hero .lead,#hero .row'),10);const st=M.querySelectorAll('.st'),n=drawn?0:1;
  st.forEach((e,i)=>{anim(e.querySelector('i'),[{scale:n?.2:.85,opacity:0},{scale:1.08,opacity:1,offset:.7},{scale:1,opacity:1}],n?380:220,{delay:n*(120+i*140),fill:'backwards'});anim(e.querySelector('span'),[{opacity:0},{opacity:1}],240,{delay:n*(220+i*140),fill:'backwards'})});
  if(n)anim(M.querySelector('#rv'),[{strokeDashoffset:1},{strokeDashoffset:0}],1250,{delay:100,easing:'linear',fill:'backwards'});drawn=true;return}
 if(h==='lam-bai'){if(S&&!S.done)slide(1);else{const b=M.querySelector('.score b');if(b)count(b);rise(M.querySelectorAll('.score p,.pg>.row'),10,60,120);M.querySelectorAll('.cb .bar i').forEach(e=>grow(e))}return}
 if(h.startsWith('chuong')){rise(M.querySelectorAll('article>h1,article>.row,article>.gist,article>section:first-of-type'),12);return}
 rise(r.children,12);if(h==='so-on')M.querySelectorAll('.cb .bar i').forEach(e=>grow(e))}
const slide=d=>{[M.querySelector('.qt'),...M.querySelectorAll('.op'),M.querySelector('.ex')].forEach((e,i)=>anim(e,[{opacity:0,translate:`${d*26}px 0`},{opacity:1,translate:'0 0'}],230,{delay:i*22,fill:'backwards'}))};
function count(b){const m=b.textContent.match(/^(\d+)(\/\d+)$/),t0=performance.now();if(!m||calm()||!+m[1])return;const f=t=>{if(!b.isConnected)return;const k=Math.min(1,Math.max(0,(t-t0)/700));b.textContent=Math.round(m[1]*(1-(1-k)**3))+m[2];if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>b.textContent=m[0],900)}

/* ---------- lưu tiến độ ---------- */
// P.q[id]=[hộp,lúc làm,đúng,sai,lần cuối đúng]  P.c[id]=[hộp,lúc xem]  P.b[id]=[đã lưu,lúc]  P.r[chương]=[1,lúc]  P.z=mốc xóa
const empty=()=>({q:{},c:{},b:{},r:{},z:0,last:0,lt:0});
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let P={...empty(),...read('gis.tien-do')}, S=read('gis.bai'), F=read('gis.the');
const GAP=[0,1,3,7,16,35];
const due=r=>r&&r[1]+GAP[r[0]]*D<=Date.now()+(r[0]?6*36e5:0);
const save=()=>{write('gis.tien-do',P);push()}, saveS=()=>write('gis.bai',S), saveF=()=>write('gis.the',F);
// Đúng lần đầu: lên hộp 2. Đúng khi đã đến hạn: lên một hộp. Đúng khi chưa đến hạn: giữ hộp, để làm đi làm lại trong một ngày không bị tính là đã thuộc lâu
const nextBox=(r,ok)=>!ok?0:!r[1]?2:due(r)?Math.min(5,r[0]+1):r[0];
function record(id,ok){const r=P.q[id]||[0,0,0,0,0];P.q[id]=[nextBox(r,ok),Date.now(),r[2]+(ok?1:0),r[3]+(ok?0:1),ok?1:0];save()}
// gộp hai bản tiến độ: mục nào mới hơn thì giữ. Trả về true nếu bản ở máy này có điều bản kia chưa có
function merge(o){let newer=false;const z=Math.max(P.z||0,o.z||0);if((P.z||0)>(o.z||0))newer=true;P.z=z;
 for(const k of 'qcbr'){const a=P[k],b=o[k]||{};for(const i in b)if(!a[i]||b[i][1]>a[i][1])a[i]=b[i];for(const i in a){if(a[i][1]<=z)delete a[i];else if(!b[i]||a[i][1]>b[i][1])newer=true}}
 if((o.lt||0)>(P.lt||0)){P.last=o.last;P.lt=o.lt}else if((P.lt||0)>(o.lt||0))newer=true;return newer}
// Hai tab cùng mở: tab này nhận phần mới của tab kia
addEventListener('storage',e=>{if(e.key==='gis.tien-do'&&e.newValue)try{merge(JSON.parse(e.newValue))}catch{}});
let doc=null,ready=false,busy=false,again=false,tm=0,sync='';
function push(){if(!doc||!ready)return;clearTimeout(tm);tm=setTimeout(async()=>{if(busy){again=true;return}busy=true;try{await doc.set({j:JSON.stringify(P)});setSync('Tiến độ đã lưu vào tài khoản của bạn, mở máy khác vẫn thấy.')}catch{setSync('Chưa đồng bộ được. Tiến độ vẫn lưu trên máy này.')}busy=false;if(again){again=false;push()}},2500)}
function setSync(s){sync=s;const e=$('#sync');if(e)e.textContent=s}
(async()=>{try{if(!window.claude?.use)return;const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
 doc=db.doc('data/users/'+id+'/tien-do');
 doc.onSnapshot(s=>{if(s.metadata?.fromCache)return;let o={};try{o=s.exists?JSON.parse(s.data().j):{}}catch{}const before=JSON.stringify(P),n=merge(o);ready=true;const ch=before!==JSON.stringify(P);write('gis.tien-do',P);setSync('Tiến độ đã lưu vào tài khoản của bạn, mở máy khác vẫn thấy.');if(n)push();if(ch&&/^(ban-do|so-on|)$/.test(location.hash.slice(1)))render(true)},()=>setSync('Chưa đồng bộ được. Tiến độ vẫn lưu trên máy này.'))}catch{}})();

/* ---------- điều hướng ---------- */
const NAV=[['ban-do','Lộ trình','map'],['ly-thuyet','Lý thuyết','book'],['trac-nghiem','Trắc nghiệm','quiz'],['the-nho','Thẻ nhớ','card'],['so-on','Sổ ôn','note']];
let jump=null,hide=false,setup={c:[1],b:'',w:'all',n:20,o:'seq',...read('gis.chon')},exam={c:[],n:40,m:1,...read('gis.chon-thi')},fsel=read('gis.chon-the')||0,term='';
const go=h=>{if(location.hash==='#'+h)render();else location.hash=h};
const VIEWS={'trac-nghiem':()=>vSetup(),'thi-thu':()=>vExam(),'lam-bai':()=>vSession(),'the-nho':()=>vCards(),'so-on':()=>vNotes(),'tim':()=>vFind(),'ban-do':()=>vHome()};
let lastH='';
function render(keep){let h=location.hash.slice(1),m;const y=scrollY;clearInterval(tick);
 if(h==='ly-thuyet')h='chuong-'+(P.last||1);
 if(!VIEWS[h]&&!/^chuong-[1-9]$/.test(h))h='ban-do';
 expire();if(h==='the-nho'&&lastH!==h&&F&&F.i>=F.ids.length&&cPool().some(c=>!P.c[c.id]||due(P.c[c.id])))F=null;
 document.body.classList.toggle('ses',h==='lam-bai'&&!!S&&!S.done);
 const tab=h.startsWith('chuong')?'ly-thuyet':h==='lam-bai'||h==='thi-thu'?'trac-nghiem':h;
 if(!$('#nav').children.length)$('#nav').innerHTML=NAV.map(([k,t,i])=>`<a href="#${k}">${svg(i)}${t}</a>`).join('');
 NAV.forEach(([k],i)=>{const a=$('#nav').children[i];k===tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(m=h.match(/^chuong-([1-9])$/))theory(+m[1]);else VIEWS[h]();
 const same=lastH===h;lastH=h;if(keep!==true&&!same)enter(h);
 if(jump!=null){const e=document.getElementById(jump);jump=null;if(e){e.scrollIntoView();return}}
 if(keep===true)scrollTo(0,y);else{scrollTo(0,0);const e=M.querySelector('h1');if(e){e.tabIndex=-1;e.focus({preventScroll:true})}}}
addEventListener('hashchange',()=>render());

/* ---------- trang chủ ---------- */
const stat=c=>{const a=c?cq(c):Q;let ok=0,no=0;for(const q of a){const r=P.q[q.id];if(r)r[4]?ok++:no++}return{n:a.length,ok,no,done:ok+no}};
const dueQ=()=>Q.filter(q=>due(P.q[q.id])), dueC=()=>C.filter(c=>due(P.c[c.id]));
function vHome(){const all=stat(),dq=dueQ().length,dc=dueC().length;
 let cur=P.last||0;if(!cur||cur>8||stat(cur).done===stat(cur).n)cur=[1,2,3,4,5,6,7,8].find(c=>stat(c).done<stat(c).n)||1;
 const open=S&&!S.done&&S.ids.length,left=open?S.ids.length-Object.keys(S.a).length:0;
 M.innerHTML=`<div id="hero"><div class="w"><div><h1>Lộ trình ôn 8 chương</h1><p class="lead" style="margin-bottom:0">${all.done?`Bạn đã làm ${num(all.done)} trên ${Q.length} câu, đang nắm đúng ${num(all.ok)} câu.`:`Lý thuyết 8 chương, ${Q.length} câu trắc nghiệm có giải thích và ${C.length} thẻ nhớ. Chọn một chặng trên bản đồ để bắt đầu.`}</p></div>
 <div class="row">${open?`<a class="b b1" href="#lam-bai">Làm tiếp, còn ${left} câu</a>`:S?.done&&S.kind==='exam'&&!S.seen?`<a class="b b1" href="#lam-bai">Xem kết quả thi</a>`:`<a class="b b1" href="#chuong-${cur}">Học chương ${cur}</a>`}<a class="b b2" href="#thi-thu">Thi thử</a></div></div></div>
 <div id="map" role="navigation" aria-label="Lộ trình 8 chương"><canvas></canvas><svg class="rt" aria-hidden="true"></svg>${[1,2,3,4,5,6,7,8].map(c=>{const s=stat(c);return`<a class="st${c===cur?' now':''}" href="#chuong-${c}" style="--v:${s.ok/s.n*100}"><i>${c}</i><span>${SHORT[c]}<small>${s.done?`đúng ${s.ok}/${s.n} câu`:`${s.n} câu`}</small></span></a>`}).join('')}</div>
 <div class="w"><section class="bl"><h2>Hôm nay nên làm</h2><div class="cols">
 <div class="todo"><b class="n">${dq}</b><p>${dq?'câu trắc nghiệm đến lúc ôn lại, gồm cả câu bạn vừa làm sai.':'câu cần ôn lại. Câu làm sai và câu sắp quên sẽ tự hiện ở đây.'}</p><button class="b b2" data-a="due"${dq?'':' disabled'}>Ôn lại câu cũ</button></div>
 <div class="todo"><b class="n">${dc||C.filter(c=>!P.c[c.id]).length}</b><p>${dc?'thẻ nhớ đến lúc lật lại.':'thẻ nhớ bạn chưa xem. Mỗi ngày 15 thẻ là vừa sức.'}</p><a class="b b2" href="#the-nho">Lật thẻ nhớ</a></div>
 <div class="todo"><b class="n">${Q.length-all.done}</b><p>${Q.length-all.done?'câu bạn chưa làm lần nào.':'câu chưa làm. Bạn đã đi hết ngân hàng câu hỏi.'}</p><button class="b b2" data-a="fresh"${all.done===Q.length?' disabled':''}>Làm 20 câu mới</button></div></div></section>
 <section class="bl"><h2>Cách học một chương</h2><ol class="lead"><li><b>Đọc đoạn mở đầu của từng mục</b> để hiểu ý chính, rồi mới đọc bảng chi tiết.</li><li><b>Bấm "Che từ khóa"</b>, tự nhớ lại chỗ bị che rồi chạm để kiểm tra. Tự nhớ lại giúp nhớ lâu hơn đọc nhiều lần.</li><li><b>Làm trắc nghiệm của chương.</b> Câu sai sẽ quay lại ngay, câu đúng quay lại sau 3, 7, 16 ngày.</li></ol></section>
 <div class="warn"><p><b>Đáp án chưa phải bản chính thức.</b> Claude tự giải dựa trên giáo trình "GIS – Hệ thống thông tin địa lý" (ĐH Thủ Dầu Một, 2018). Câu có nhãn "Ngoài giáo trình" dựa vào kiến thức chung. Gặp câu còn ngờ, bạn hãy hỏi giảng viên.</p></div></div>`;
 drawMap()}
const land=(()=>{let s=7;const g=Array.from({length:4096},()=>{s=(s*16807)%2147483647;return s/2147483647});const at=(x,y)=>g[((x&63)+(y&63)*64)&4095],sm=t=>t*t*(3-2*t);const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v};return(x,y)=>n(x,y)*.62+n(x*2.1+9,y*2.1+4)*.27+n(x*4.3+3,y*4.3+17)*.11})();
let ro=null;
function drawMap(){const box=$('#map'),cv=box.querySelector('canvas');
 const paint=()=>{const W=box.clientWidth,H=box.clientHeight;if(!W||!box.isConnected)return;const tall=W<700,k=Math.min(devicePixelRatio||1,2),st=[...box.querySelectorAll('.st')];
  const pts=tall?st.map((_,i)=>[i%2?W-46:46,52+i*(H-100)/7]):st.map((_,i)=>[W*(.075+i*.85/7),i%2?H*.66:H*.24]);
  st.forEach((e,i)=>{e.style.left=pts[i][0]+'px';e.style.top=pts[i][1]+'px';e.classList.toggle('rt',tall&&i%2===1)});
  let d=`M${pts[0]}`;for(let i=0;i<7;i++){const a=pts[i-1]||pts[i],b=pts[i],c=pts[i+1],e=pts[i+2]||c;d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c}`}
  const sv=box.querySelector('svg.rt');if(!sv.children.length)sv.innerHTML='<mask id="rm" maskUnits="userSpaceOnUse" x="0" y="0" width="5000" height="5000"><path id="rv" stroke="#fff" stroke-width="14" pathLength="1" stroke-dasharray="1"/></mask><g mask="url(#rm)"></g>';
  sv.querySelector('#rv').setAttribute('d',d);sv.querySelector('g').innerHTML=`<path d="${d}" stroke="var(--bg)" stroke-width="9"/><path d="${d}" stroke="var(--acc)" stroke-width="3.500" stroke-dasharray="1 9"/>`;
  const dark=getComputedStyle(document.documentElement).colorScheme==='dark'||(getComputedStyle(document.documentElement).colorScheme!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches);
  const w=cv.width=Math.round(W*k),h=cv.height=Math.round(H*k),x=cv.getContext('2d'),im=x.createImageData(w,h),px=im.data,g=6,gw=Math.ceil(W/g)+3,gh=Math.ceil(H/g)+3,z=new Float32Array(gw*gh);
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const X=i*g,Y=j*g;const sea=tall?Math.max(0,(X/W-.72))*.5+Math.max(0,Y/H-.8)*.6:Math.max(0,Y/H-.62)*.85+Math.max(0,X/W-.86)*.9;z[j*gw+i]=land(X/185+3.2,Y/185+1.4)-sea*.8}
  const col=dark?[[16,46,57],[20,52,63],[21,44,43],[27,53,47],[35,61,50],[45,68,52],[56,75,54],[66,80,57]]:[[176,217,232],[196,228,238],[232,242,218],[219,235,200],[240,240,208],[245,232,196],[241,219,180],[233,203,163]],ln=dark?[150,112,78]:[186,120,72],s0=.3,dz=.075;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=i/k/g,Y=j/k/g,a=X|0,b=Y|0,u=X-a,v=Y-b,o=b*gw+a,z0=z[o],z1=z[o+1],z2=z[o+gw],z3=z[o+gw+1],q=(z0*(1-u)+z1*u)*(1-v)+(z2*(1-u)+z3*u)*v,gx=((z1-z0)*(1-v)+(z3-z2)*v)/g/k,gy=((z2-z0)*(1-u)+(z3-z1)*u)/g/k,gr=Math.hypot(gx,gy)+1e-6,l=(q-s0)/dz,B=Math.max(0,Math.min(7,Math.floor(l)+2)),c=col[B],lf=l*2,di=Math.abs(lf-Math.round(lf))*dz/2/gr,major=Math.round(lf)%4===0;let m=q>s0-.004?Math.max(0,1-di/k/(major?1.100:.7))*(major?.7:.38):0;const sh=q>s0?Math.max(-16,Math.min(16,(gx+gy)*k*-1900)):0,e=(j*w+i)*4;for(let t=0;t<3;t++)px[e+t]=(c[t]+sh)*(1-m)+ln[t]*m;px[e+3]=255}
  x.putImageData(im,0,0)};
 paint();ro?.disconnect();let sz=box.clientWidth+'x'+box.clientHeight;ro=new ResizeObserver(()=>{const n=box.clientWidth+'x'+box.clientHeight;if(n!==sz){sz=n;paint()}});ro.observe(box)}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>$('#map')&&drawMap());
new MutationObserver(()=>$('#map')&&drawMap()).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

/* ---------- lý thuyết ---------- */
const labelCells=r=>r.querySelectorAll('.stack').forEach(t=>{const h=[...t.tHead.rows[0].cells].map(c=>c.textContent);[...t.tBodies[0].rows].forEach(r=>[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||''))});
function theory(c){if(P.last!==c){P.last=c;P.lt=Date.now();save()}const t=T[c-1],qs=chQ(c),n=qs.length,todo=qs.filter(q=>!P.q[q.id]).length;
 M.innerHTML=`<div class="w pg"><div class="tabs" role="navigation" aria-label="Chọn chương">${T.map(x=>`<a href="#chuong-${x.n}"${x.n===c?' aria-current="page"':''}>${x.n<9?x.n+'. ':''}${SHORT[x.n]}</a>`).join('')}</div>
 <div class="th"><nav class="toc" aria-label="Các mục">${t.s.map((s,i)=>`<a href="#chuong-${c}" data-a="jump" data-i="${i}">${s.t}</a>`).join('')}</nav>
 <article class="${hide?'hide':''}"><h1>${c<9?`Chương ${c}. `:''}${esc(t.t)}</h1><div class="row" style="margin:18px 0"><button class="chip" data-a="hide" aria-pressed="${hide}">Che từ khóa để tự nhớ</button><button class="chip" data-a="read" aria-pressed="${!!P.r[c]?.[0]}">Đã đọc xong</button></div>
 <div class="gist"><p>${esc(t.g)}</p></div>${t.i?`<div class="dt" style="margin-top:18px">${t.i}</div>`:''}
 ${t.s.map((s,i)=>`<section id="s${i}"><h2>${s.t}</h2>${s.p?`<span class="pgn">Giáo trình ${s.p}</span>`:''}<p class="ez">${esc(s.e)}</p>${s.f}<div class="dt">${s.h}</div>${s.m?`<div class="mem"><b>Mẹo nhớ</b><p style="margin:2px 0 0">${esc(s.m)}</p></div>`:''}</section>`).join('')}
 ${t.x?`<div class="easy2"><h3>Chỗ dễ nhầm</h3><ul>${t.x}</ul></div>`:''}
 <section class="bl" style="border:0"><h2>Kiểm tra xem đã nhớ chưa</h2><div class="row" style="margin-top:16px">${todo&&todo<n?`<button class="b b1" data-a="chnew" data-c="${c}">Làm tiếp ${todo} câu chưa làm</button><button class="b b2" data-a="ch" data-c="${c}">Làm lại cả ${n} câu</button>`:`<button class="b b1" data-a="ch" data-c="${c}">${todo?'Làm':'Làm lại'} ${n} câu ${c<9?'chương này':'ngoài giáo trình'}</button>`}<button class="b b2" data-a="cards" data-c="${c}">Lật ${C.filter(x=>x.c===c).length} thẻ nhớ</button>${c<9?`<a class="b b2" href="#chuong-${c+1}">${c<8?'Sang chương '+(c+1):'Xem phần ngoài sách'}</a>`:''}</div></section></article></div></div>`;
 labelCells(M);if(hide)maskKeys();M.querySelector('.tabs [aria-current]').scrollIntoView({block:'nearest',inline:'center'});labs();spy()}
let io=null;
function spy(){io?.disconnect();const l=[...M.querySelectorAll('.toc a')],on=i=>l.forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));on(0);io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)on(+e.target.id.slice(1))}),{rootMargin:'-90px 0px -75% 0px'});M.querySelectorAll('article>section[id]').forEach(e=>io.observe(e))}
const chQ=c=>c<9?cq(c):Q.filter(q=>q.p==='*');
const maskKeys=()=>M.querySelectorAll('.dt b,.mem p').forEach(b=>{b.tabIndex=0;b.setAttribute('role','button');b.setAttribute('aria-label','Từ khóa đang che, bấm để xem')});

const LAB={
 zone:[`<h3>Thử tính múi chiếu UTM</h3><label>Kinh độ Đông: <strong id="lz"></strong><input id="lab-zone" type="range" min="100" max="118" step="0.1" value="106.7"></label><output></output>`,(e,o)=>{const v=+e.querySelector('input').value,z=Math.floor((v+180)/6)+1;e.querySelector('#lz').textContent=v.toLocaleString('vi-VN')+'°';o.innerHTML=`Múi <strong>${z}</strong>, kinh tuyến trung tâm <strong>${6*z-183}°</strong><br>⌊(${num(v)} + 180) ÷ 6⌋ + 1 = ${z}. &nbsp;6 × ${z} − 183 = ${6*z-183}.`}],
 raster:[`<h3>Thử tính dung lượng raster</h3><label>Vùng vuông 100 km × 100 km, mỗi ô 1 byte. Cỡ ô: <strong id="lr"></strong><input id="lab-raster" type="range" min="0" max="4" step="1" value="2"></label><output></output>`,(e,o)=>{const m=[100,50,10,5,1][+e.querySelector('input').value],n=1e5/m;e.querySelector('#lr').textContent=m+' m';o.innerHTML=`Dung lượng <strong>${num(n*n/1e6)} MB</strong><br>${num(n)} × ${num(n)} = ${num(n*n)} ô. So với ô 100 m: ô nhỏ đi ${num(100/m)} lần, dung lượng tăng ${num((100/m)**2)} lần.`}],
 rle:[`<h3>Thử nén run-length</h3><label>Gõ một hàng giá trị<input id="lab-rle" type="text" value="AAABBBBBCA" maxlength="40" autocomplete="off" autocapitalize="characters"></label><output></output>`,(e,o)=>{const v=e.querySelector('input').value.replace(/\s/g,''),r=v.match(/(.)\1*/gu)||[];o.innerHTML=r.length?`<strong>${r.map(x=>`(${[...x].length},${esc([...x][0])})`).join(' ')}</strong><br>${[...v].length} ô ghi thành ${r.length} cặp, tức ${r.length*2} giá trị. ${r.length*2<[...v].length?'Gọn hơn bản gốc.':r.length*2===[...v].length?'Không lợi gì.':'Phình to hơn bản gốc, vì giá trị đổi quá nhiều.'}`:'Hãy gõ vài chữ, ví dụ AAABB.'}],
 stats:[`<h3>Thử tính thống kê</h3><label>Gõ các số, cách nhau bằng dấu cách<input id="lab-stats" type="text" inputmode="text" value="10 12 14" autocomplete="off"></label><output></output>`,(e,o)=>{const a=e.querySelector('input').value.split(/[\s;]+/).map(x=>x.replace(',','.')).filter(Boolean).map(Number);if(a.length<2||a.some(x=>!isFinite(x)))return o.textContent='Hãy gõ ít nhất hai số, ví dụ 10 12 14.';const n=a.length,m=a.reduce((s,x)=>s+x,0)/n,s=[...a].sort((x,y)=>x-y),me=n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2,ss=a.reduce((t,x)=>t+(x-m)**2,0),f=x=>x.toLocaleString('vi-VN',{maximumFractionDigits:2});o.innerHTML=`Trung bình <strong>${f(m)}</strong>, trung vị <strong>${f(me)}</strong>, độ lệch chuẩn <strong>${f(Math.sqrt(ss/(n-1)))}</strong><br>M.A.D. = ${f(a.reduce((t,x)=>t+Math.abs(x-m),0)/n)}. Tổng bình phương độ lệch = ${f(ss)}, chia (${n} − 1) được phương sai ${f(ss/(n-1))}. Miền trị = ${f(s[n-1]-s[0])}.`}],
 rgb:[`<h3>Thử pha màu RGB</h3><div class="sw"></div>${[['Đỏ (R)',255],['Xanh lục (G)',255],['Xanh lam (B)',0]].map(([l,v],i)=>`<label>${l}<input id="lab-rgb${i}" type="range" min="0" max="255" value="${v}"></label>`).join('')}<output></output>`,(e,o)=>{const [r,g,b]=[...e.querySelectorAll('input')].map(i=>+i.value),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;e.querySelector('.sw').style.background=`rgb(${r},${g},${b})`;let h=d?M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4:0;h=Math.round(h*60)%360;const nm=!d?(M<40?'đen':M>215?'trắng':'xám'):M<40?'gần đen':d<40?'nhạt, gần xám':h<20||h>=340?'đỏ':h<45?'cam':h<75?'vàng (đỏ + lục)':h<160?'xanh lục':h<200?'lục lam (lục + lam)':h<260?'xanh lam':h<290?'tím':'hồng (đỏ + lam)';o.innerHTML=`<strong>${nm}</strong><br>(${r}, ${g}, ${b}). Màu sắc H ${d?'khoảng '+h+'°':'không xác định vì là màu xám'}, cường độ I khoảng ${Math.round((r+g+b)/7.65)}%, độ bão hòa S khoảng ${r+g+b?Math.round((1-3*m/(r+g+b))*100):0}%.`}]};
function labs(){M.querySelectorAll('.lab').forEach(e=>{const [h,f]=LAB[e.dataset.lab];e.innerHTML=h;const o=e.querySelector('output');f(e,o);e.addEventListener('input',()=>f(e,o))})}

/* ---------- chọn bài ---------- */
const chip=(g,v,l,on)=>`<button class="chip" data-a="set" data-g="${g}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
function pool(){let a=Q.filter(q=>(!setup.c.length||setup.c.includes(q.c))&&(!setup.b||q.b===setup.b));const w=setup.w;
 if(w==='new')a=a.filter(q=>!P.q[q.id]);if(w==='bad')a=a.filter(q=>P.q[q.id]&&!P.q[q.id][4]);if(w==='mark')a=a.filter(q=>P.b[q.id]?.[0]);if(w==='out')a=a.filter(q=>q.p==='*');return a}
function chapChips(g,sel){return chip(g,0,'Tất cả',!sel.length)+[1,2,3,4,5,6,7,8].map(c=>chip(g,c,`${c}. ${SHORT[c]}`,sel.includes(c))).join('')}
function vSetup(){const n=pool().length,k=setup.n?Math.min(n,setup.n):n,open=S&&!S.done;
 M.innerHTML=`<div class="w pg"><h1>Trắc nghiệm</h1><p class="lead">Chọn đáp án là thấy ngay vì sao đúng và vì sao ba phương án kia sai. Muốn làm như thi thật, vào <a href="#thi-thu">Thi thử</a>.</p>
 ${open?`<p class="row"><a class="b b2" href="#lam-bai">Làm tiếp bài đang dở: ${esc(S.title)}</a></p>`:''}
 <div style="margin-top:28px"><fieldset><legend>Chương</legend><div class="chips">${chapChips('c',setup.c)}</div></fieldset>
 <fieldset><legend>Loại câu</legend><div class="chips">${[['all','Mọi câu'],['new','Chưa làm'],['bad','Đang sai'],['mark','Đã lưu'],['out','Ngoài giáo trình']].map(([v,l])=>chip('w',v,l,setup.w===v)).join('')}</div></fieldset>
 <fieldset><legend>Bộ đề</legend><div class="chips">${chip('b','','Cả hai bộ',!setup.b)}${chip('b','A','Bộ GIS (2), 205 câu',setup.b==='A')}${chip('b','B','Bộ GIS(1), 321 câu',setup.b==='B')}</div></fieldset>
 <fieldset><legend>Số câu</legend><div class="chips">${[[10,'10 câu'],[20,'20 câu'],[40,'40 câu'],[0,'Hết']].map(([v,l])=>chip('n',v,l,setup.n===v)).join('')}</div></fieldset>
 <fieldset><legend>Thứ tự</legend><div class="chips">${chip('o','seq','Như đề gốc',setup.o==='seq')}${chip('o','mix','Xáo trộn',setup.o==='mix')}</div></fieldset></div>
 <div class="row"><button class="b b1" data-a="start"${n?'':' disabled'}>${n?`Bắt đầu ${k} câu`:'Không có câu phù hợp'}</button><span class="mute">${n?`Có ${n} câu phù hợp.${setup.w==='all'&&setup.n&&setup.o==='seq'&&k<n?' Câu chưa làm được xếp trước.':''}`:'Hãy đổi chương hoặc loại câu.'}</span></div></div>`}
function vExam(){const n=(exam.c.length?Q.filter(q=>exam.c.includes(q.c)):Q).length,k=Math.min(n,exam.n);
 M.innerHTML=`<div class="w pg"><h1>Thi thử</h1><p class="lead">Câu được bốc ngẫu nhiên, chia đều theo tỉ lệ số câu của từng chương. Nộp bài xong mới thấy đáp án. Hết giờ thì bài tự nộp.</p>
 <div style="margin-top:28px"><fieldset><legend>Phạm vi</legend><div class="chips">${chapChips('ec',exam.c)}</div></fieldset>
 <fieldset><legend>Số câu</legend><div class="chips">${[20,40,60,100].map(v=>chip('en',v,v+' câu',exam.n===v)).join('')}</div></fieldset>
 <fieldset><legend>Thời gian</legend><div class="chips">${[[1,Math.ceil(k)+' phút'],[1.5,Math.ceil(k*1.5)+' phút'],[0,'Không giới hạn']].map(([v,l])=>chip('em',v,l,exam.m===v)).join('')}</div></fieldset></div>
 <button class="b b1" data-a="exam">Vào thi ${k} câu</button><p class="mute sm" style="margin-top:14px">Số câu và thời gian do bạn chọn, không phải cấu trúc đề thi của trường.</p></div>`}
function begin(ids,title,kind='practice',end=0){const f=()=>{S={kind,title,ids,i:0,a:{},end,done:false,t0:Date.now()};saveS();lastH='';go('lam-bai')};
 if(S&&!S.done&&Object.keys(S.a).length)ask('Bỏ bài đang làm dở?',`Bài "${S.title}" đã làm ${Object.keys(S.a).length}/${S.ids.length} câu. ${S.kind==='exam'?'Bài thi chưa nộp sẽ không được chấm và không ghi vào tiến độ.':'Các câu đã làm vẫn được ghi vào tiến độ.'}`,'Bắt đầu bài mới',f);else f()}
function pick(chs,n){const g=(chs.length?chs:[1,2,3,4,5,6,7,8]).map(c=>shuffle(cq(c))),tot=g.reduce((s,x)=>s+x.length,0),k=Math.min(n,tot),q=g.map(x=>k*x.length/tot),t=q.map(Math.floor);let r=k-t.reduce((a,b)=>a+b,0);q.map((v,i)=>[v-t[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,r).forEach(([,i])=>t[i]++);return shuffle(g.flatMap((x,i)=>x.slice(0,t[i]))).map(q=>q.id)}

/* ---------- làm bài ---------- */
const src=q=>`Bộ ${q.b==='A'?'GIS (2)':'GIS(1)'}, chương ${q.c}${q.u?` phần ${q.u}`:''}, câu ${q.n}`;
const tags=q=>(q.p==='*'?'<span class="tg">Ngoài giáo trình</span>':'')+(q.p==='!'?'<span class="tg">Đề chưa rõ</span>':'')+(q.p==='-'?'<span class="tg">Suy luận từ sách</span>':'');
function explain(q,a){return `<div class="ex">${a!==undefined?`<div class="res" role="status">${a===q.a?`Đúng rồi, đáp án ${q.a}`:a?`Bạn chọn ${a}, đáp án là ${q.a}`:`Bạn bỏ trống, đáp án là ${q.a}`}</div>`:''}<h3>Vì sao ${q.a} đúng</h3><p>${esc(q.w)}</p><h3>Vì sao các phương án kia sai</h3><ul>${Object.entries(q.x).map(([k,v])=>`<li><b>${k}</b><span>${esc(v)}</span></li>`).join('')}</ul>${q.k&&q.k!==q.w?`<div class="mem"><b>Tóm lại</b><p style="margin:2px 0 0">${esc(q.k)}</p></div>`:''}<p class="row" style="margin-top:16px">${tags(q)}${/^\d/.test(q.p)?`<span class="mute sm">Giáo trình trang ${q.p}</span>`:''}${q.s?`<button class="b b2" style="min-height:44px;padding:8px 18px;font-size:16px" data-a="sec" data-c="${q.s[0]}" data-i="${q.s[1]}">Đọc lại mục: ${T[q.s[0]-1].s[q.s[1]].t}</button>`:''}</p></div>`}
const opts=(q,a,lock,blind)=>'ABCD'.split('').map((k,i)=>{const g=lock&&!blind&&k===q.a,b=lock&&!blind&&k===a&&k!==q.a;return`<button class="op${g?' good':b?' bad':a===k?' sel':''}" data-a="ans" data-k="${k}"${lock&&!blind?' disabled':''}${blind?` aria-pressed="${a===k}"`:''}><b>${k}</b><span>${esc(q.o[i])}</span>${g?'<em>Đúng</em>':b?'<em>Sai</em>':''}</button>`}).join('');
const saveBtn=(q,c='')=>{const on=!!P.b[q.id]?.[0];return`<button class="ib ${c}" data-a="mark" data-id="${q.id}" aria-pressed="${on}" aria-label="${on?'Bỏ lưu câu này':'Lưu câu này'}" title="${on?'Bỏ lưu':'Lưu câu'} (S)">${svg('save',on)}</button>`};
let tick=0;
const left=()=>Math.max(0,Math.ceil((S.end-Date.now())/1000)), mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function palette(){const ex=S.kind==='exam';return S.ids.map((id,i)=>{const a=S.a[id],q=byId[id];return`<button data-a="goto" data-i="${i}" class="${a?ex?'d':a===q.a?'g':'r':''}"${i===S.i?' aria-current="true"':''} aria-label="Câu ${i+1}${a?ex?', đã chọn':a===q.a?', đúng':', sai':', chưa làm'}">${i+1}</button>`}).join('')}
function vSession(){if(!S||!S.ids?.length||!S.ids.every(i=>byId[i]))return go('trac-nghiem');if(S.done)return vResult();
 const id=S.ids[S.i],q=byId[id],a=S.a[id],ex=S.kind==='exam',n=S.ids.length,done=Object.keys(S.a).length;
 M.innerHTML=`<div class="w quiz"><div><div class="qh"><span><b>Câu ${S.i+1}</b> trên ${n}</span>${S.end?`<span class="tm" id="tm" role="timer">${mmss(left())}</span>`:''}${saveBtn(q)}<button class="ib only" data-a="pal" aria-label="Danh sách câu">${svg('list')}</button></div><div class="bar" role="progressbar" aria-label="Đã làm" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${done}"><i style="width:${done/n*100}%"></i></div>
 <h1 class="qt">${esc(q.t)}</h1>${opts(q,a,!!a,ex)}${a&&!ex?explain(q,a):''}
 <div class="act">${S.i?'<button class="b b2" data-a="prev">Câu trước</button>':''}${S.i<n-1?`<button class="b ${a||ex?'b1':'b2'} nx" data-a="next">Câu sau</button>`:`<button class="b b1 nx" data-a="finish">${ex?'Nộp bài':'Xem kết quả'}</button>`}</div>
 <p class="kb">Phím tắt: A B C D hoặc 1 2 3 4 để chọn, mũi tên để chuyển câu, S để lưu câu.</p><p class="mute sm" style="margin-top:12px">${src(q)}</p></div>
 <aside class="pal"><h3 style="margin-bottom:10px">${esc(S.title)}</h3><div class="gr">${palette()}</div><button class="b b2" style="margin-top:16px" data-a="finish">${ex?'Nộp bài':'Kết thúc bài'}</button></aside></div>`;
 const cur=M.querySelector('.gr [aria-current]'),gr=M.querySelector('.gr');if(cur&&gr)gr.scrollTop=cur.offsetTop-gr.offsetTop-100;
 clearInterval(tick);if(S.end)tick=setInterval(()=>{const l=left(),e=$('#tm');if(e)e.textContent=mmss(l);if(!l)submit()},500)}
function answer(k){const id=S.ids[S.i],ex=S.kind==='exam';if(!ex&&S.a[id])return;const y=scrollY;if(ex&&S.a[id]===k)delete S.a[id];else S.a[id]=k;saveS();const bar0=M.querySelector('.bar i').getBoundingClientRect().width+'px';if(!ex)record(id,k===byId[id].a);vSession();scrollTo(0,y);grow(M.querySelector('.bar i'),bar0);if(!ex){
 const g=M.querySelector('.op.good'),w=M.querySelector('.op.bad');if(w)anim(w,[{translate:'0'},{translate:'-7px'},{translate:'6px'},{translate:'-4px'},{translate:'0'}],320,{easing:'ease-out'});anim(g,[{scale:1},{scale:1.018},{scale:1}],320,{delay:w?160:0});anim(g.querySelector('b'),[{scale:.6},{scale:1.2,offset:.6},{scale:1}],340,{delay:w?160:0});rise(M.querySelector('.ex').children,10,40,w?160:60);
 const e=M.querySelector('.ex'),r=e.getBoundingClientRect(),room=innerHeight-(innerWidth<900?90:20);if(r.top+130>room)scrollBy({top:Math.min(r.top+190-room,M.querySelector('.op').getBoundingClientRect().top-80>0?r.top+190-room:0),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});M.querySelector('.nx').focus({preventScroll:true})}else M.querySelector(`[data-k="${k}"]`).focus({preventScroll:true})}
function step(d){const i=S.i+d;if(i<0||i>=S.ids.length)return;S.i=i;saveS();render();slide(d)}
function expire(){if(S&&!S.done&&S.end&&Date.now()>=S.end){close();toast('Hết giờ, bài thi đã tự nộp')}}
function close(){S.done=true;S.used=Math.round((Math.min(Date.now(),S.end||Infinity)-S.t0)/1000);if(S.kind==='exam')for(const id in S.a)record(id,S.a[id]===byId[id].a);saveS()}
function submit(){clearInterval(tick);if(!S.done)close();$('#dlg').close();lastH='';go('lam-bai')}
function finish(){const n=S.ids.length-Object.keys(S.a).length,ex=S.kind==='exam';if(n)ask(ex?'Nộp bài?':'Kết thúc bài?',ex?`Còn ${n} câu chưa chọn. Câu bỏ trống tính là sai.`:`Còn ${n} câu chưa làm. Kết quả chỉ tính các câu đã làm.`,ex?'Nộp bài':'Kết thúc bài',submit);else submit()}
const qRow=(q,a,l,c)=>`<details class="q" data-q="${q.id}"${a!==undefined?` data-s="${a}"`:''}><summary><span style="color:var(--${c||'mute'})">${l}</span><span>${esc(q.t)}</span></summary><div class="in"></div></details>`;
function fill(d){const e=d.querySelector('.in');if(e.innerHTML)return;const q=byId[d.dataset.q],a=d.dataset.s;e.innerHTML=opts(q,a,true,false)+explain(q,a)+`<div class="row">${saveBtn(q)}<span class="mute sm">${src(q)}</span></div>`}
function chBars(rows){return rows.map(([l,ok,n])=>`<div class="cb"><span>${l}</span><div class="bar"><i style="width:${n?ok/n*100:0}%"></i></div><span>${ok}/${n}</span></div>`).join('')}
function vResult(){if(!S.seen){S.seen=1;saveS()}const ex=S.kind==='exam',qs=S.ids.map(i=>byId[i]).filter(q=>ex||S.a[q.id]),ok=qs.filter(q=>S.a[q.id]===q.a).length,bad=qs.filter(q=>S.a[q.id]!==q.a),ch=[...new Set(qs.map(q=>q.c))].sort();
 M.innerHTML=`<div class="w pg"><h1>Kết quả</h1>${qs.length?`<div class="score"><b>${ok}/${qs.length}</b><p style="margin:0">${ex?`Quy ra thang 10: <strong>${(ok/qs.length*10).toLocaleString('vi-VN',{maximumFractionDigits:2})}</strong> điểm<br>`:''}${bad.length?`${bad.length} câu cần xem lại. Câu chọn sai đã vào Sổ ôn.`:'Đúng hết. Bạn có thể sang phần khác.'}<br><span class="mute">Thời gian làm ${mmss(S.used||0)}</span></p></div>`:'<p class="lead">Bạn chưa làm câu nào trong bài này.</p>'}
 <div class="row">${bad.length?'<button class="b b1" data-a="redo">Làm lại câu sai</button>':''}<a class="b ${bad.length?'b2':'b1'}" href="#${ex?'thi-thu':'trac-nghiem'}">${ex?'Thi bài khác':'Chọn bài khác'}</a></div>
 ${ch.length>1?`<section class="bl"><h2>Theo chương</h2><div style="max-width:780px;margin-top:12px">${chBars(ch.map(c=>{const z=qs.filter(q=>q.c===c);return[`${c}. ${SHORT[c]}`,z.filter(q=>S.a[q.id]===q.a).length,z.length]}))}</div></section>`:''}
 ${qs.length?`<section class="bl"><h2>Xem lại từng câu</h2><p class="mute">Bấm vào câu để xem đáp án và giải thích. Câu sai xếp trước.</p>${[...bad,...qs.filter(q=>S.a[q.id]===q.a)].map(q=>{const a=S.a[q.id]||'',g=a===q.a;return qRow(q,a,g?'Đúng':a?'Sai':'Bỏ trống',g?'ok':'no')}).join('')}</section>`:''}</div>`}

/* ---------- thẻ nhớ ---------- */
const cPool=()=>C.filter(c=>!fsel||c.c===fsel);
function deal(all){const p=cPool(),d=p.filter(c=>due(P.c[c.id])),n=p.filter(c=>!P.c[c.id]);F={sel:fsel,ids:(all?shuffle(p):[...shuffle(d),...n]).slice(0,all?999:15).map(c=>c.id),i:0,back:false,ok:0,n:0};F.total=F.ids.length;saveF()}
function vCards(){if(!F||F.sel!==fsel||!F.ids.every(i=>cById[i]))deal();const c=cById[F.ids[F.i]],p=cPool(),known=p.filter(x=>P.c[x.id]?.[0]>=2).length;
 M.innerHTML=`<div class="w pg"><h1>Thẻ nhớ</h1><div class="tabs" style="margin-top:14px">${chip('f',0,'Tất cả',!fsel)}${T.map(t=>chip('f',t.n,`${t.n<9?t.n+'. ':''}${SHORT[t.n]}`,fsel===t.n)).join('')}</div><div class="card">
 ${c?`<div class="qh" style="margin:14px 0 0"><span>Còn ${F.ids.length-F.i} thẻ trong lượt này</span><span class="mute">Đã thuộc ${known}/${p.length}</span></div>
 <button class="fc${F.back?' bk':''}" data-a="flip"><span><small>${F.back?esc(c.f):'Chương '+(c.c<9?c.c+', ':'')+SHORT[c.c]}</small>${esc(F.back?c.k:c.f)}</span></button>
 ${F.back?'<div class="two"><button class="b b2" data-a="fno">Chưa nhớ</button><button class="b b1" data-a="fyes">Nhớ rồi</button></div>':'<div class="two" style="grid-template-columns:1fr"><button class="b b1" data-a="flip">Lật thẻ</button></div>'}
 <p class="mute sm" style="margin-top:16px">Tự trả lời trong đầu trước khi lật. Thẻ chưa nhớ sẽ quay lại cuối lượt.</p><p class="kb" style="margin-top:0">Phím tắt: phím cách để lật, 1 là chưa nhớ, 2 là nhớ rồi.</p>`
 :`<div class="fc"><span>${F.total?`Xong ${F.total} thẻ của lượt này`:'Không còn thẻ nào đến hạn'}<small style="margin:12px 0 0">Đã thuộc ${known}/${p.length} thẻ. Thẻ sẽ tự quay lại đúng ngày cần ôn.</small></span></div><div class="row" style="justify-content:center">${p.some(x=>!P.c[x.id]||due(P.c[x.id]))?'<button class="b b1" data-a="deal">Lấy thêm thẻ</button>':''}<button class="b b2" data-a="dealall">Lật lại tất cả ${p.length} thẻ</button></div>`}</div></div>`;
 M.querySelector('.tabs [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'center'})}
function grade(ok){const c0=M.querySelector('.fc'),r0=c0.getBoundingClientRect(),b={width:c0.offsetWidth,height:c0.offsetHeight,left:r0.left+(r0.width-c0.offsetWidth)/2,top:r0.top+(r0.height-c0.offsetHeight)/2},gh=calm()?null:c0.cloneNode(true);const id=F.ids[F.i],r=P.c[id]||[0,0];P.c[id]=[nextBox(r,ok),Date.now()];if(!ok)F.ids.push(id);F.i++;F.back=false;save();saveF();vCards();const n=M.querySelector('.fc');n.focus?.({preventScroll:true});anim(n,[{opacity:0,scale:.94},{opacity:1,scale:1}],260);
 if(gh){gh.removeAttribute('data-a');gh.setAttribute('aria-hidden','true');gh.tabIndex=-1;Object.assign(gh.style,{position:'fixed',left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px',margin:0,zIndex:10,pointerEvents:'none'});document.body.append(gh);const x=ok?1:-1;gh.animate([{translate:'0 0',rotate:'0deg',opacity:1},{translate:`${x*70}% 20px`,rotate:`${x*9}deg`,opacity:0}],{duration:300,easing:'ease-in',fill:'forwards'});setTimeout(()=>gh.remove(),310)}}

/* ---------- sổ ôn ---------- */
let nt='bad';
function vNotes(){const bad=Q.filter(q=>P.q[q.id]&&!P.q[q.id][4]),mk=Q.filter(q=>P.b[q.id]?.[0]),d=dueQ(),s=stat(),l=nt==='bad'?bad:mk;
 M.innerHTML=`<div class="w pg"><h1>Sổ ôn</h1><p class="lead">Câu sai, câu đã lưu và lịch ôn đều nằm ở đây.</p>
 <div class="row" style="margin:20px 0 0"><button class="b b1" data-a="due"${d.length?'':' disabled'}>${d.length?d.length>40?`Ôn 40 trong ${d.length} câu đến hạn`:`Ôn ${d.length} câu đến hạn`:'Chưa có câu đến hạn'}</button>${l.length?`<button class="b b2" data-a="list">Làm lại ${l.length} câu ${nt==='bad'?'đang sai':'đã lưu'}</button>`:''}</div>
 <section class="bl"><h2>Tiến độ từng chương</h2><p class="mute">Số câu đang nắm đúng trên tổng số câu. Tổng cộng ${s.ok}/${s.n}.</p><div style="max-width:780px">${chBars([1,2,3,4,5,6,7,8].map(c=>[`${c}. ${SHORT[c]}`,stat(c).ok,stat(c).n]))}</div></section>
 <section class="bl"><div class="chips" style="margin-bottom:12px">${chip('nt','bad',`Đang sai (${bad.length})`,nt==='bad')}${chip('nt','mark',`Đã lưu (${mk.length})`,nt==='mark')}</div>
 ${l.length?l.map(q=>qRow(q,undefined,`Chương ${q.c}`)).join(''):`<p>${nt==='bad'?'Chưa có câu nào sai. Khi bạn trả lời sai, câu đó tự vào đây và ra khỏi danh sách khi bạn làm đúng.':'Chưa lưu câu nào. Bấm biểu tượng dấu trang ở góc câu hỏi để lưu lại.'}</p>`}</section>
 <section class="bl"><h2>Lưu tiến độ</h2><p id="sync" class="lead">${sync||'Tiến độ được lưu trong trình duyệt của máy này. Xóa dữ liệu trình duyệt thì tiến độ cũng mất.'}</p><button class="b b2" data-a="reset">Xóa tiến độ, học lại từ đầu</button></section></div>`}

/* ---------- tìm kiếm ---------- */
const strip=h=>h.replace(/<svg.*?<\/svg>/gs,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ');
let idx=null;
function vFind(){M.innerHTML=`<div class="w pg"><h1>Tìm kiếm</h1><label class="sm" style="display:block;margin:16px 0 24px;max-width:640px">Gõ từ khóa, có dấu hay không dấu đều được<input class="inp" id="find" type="search" value="${esc(term)}" placeholder="Ví dụ: vn2000, buffer, cay tu phan" autocomplete="off" enterkeyhint="search"></label><div id="out" aria-live="polite"></div></div>`;
 idx??={q:Q.map(q=>fold([q.t,...q.o,q.w,q.k].join(' '))),c:C.map(c=>fold(c.f+' '+c.k)),t:T.flatMap(t=>t.s.map((s,i)=>({t,s,i,x:fold(s.t+' '+s.e+' '+s.m+' '+strip(s.h))})))};
 const i=$('#find');i.addEventListener('input',()=>{term=i.value;found()});found();if(innerWidth>899)i.focus()}
function found(){const w=fold(term).split(/\s+/).filter(Boolean),o=$('#out'),hit=s=>w.every(x=>s.includes(x));if(fold(term).trim().length<2)return o.innerHTML='<p class="mute">Kết quả gồm lý thuyết, thẻ nhớ và câu trắc nghiệm.</p>';
 const t=idx.t.filter(e=>hit(e.x)),c=C.filter((_,i)=>hit(idx.c[i])),q=Q.filter((_,i)=>hit(idx.q[i]));
 o.innerHTML=t.length+c.length+q.length?`${t.length?`<h2>Lý thuyết</h2><ul style="list-style:none;padding:0;margin:8px 0 28px">${t.slice(0,12).map(e=>`<li><button data-a="sec" data-c="${e.t.n}" data-i="${e.i}" style="min-height:44px;color:var(--acc);font-weight:700;text-decoration:underline">${e.t.n<9?'Chương '+e.t.n+': ':''}${e.s.t}</button></li>`).join('')}</ul>`:''}${c.length?`<h2>Thẻ nhớ</h2><div style="margin:8px 0 28px">${c.slice(0,12).map(x=>`<p><b>${esc(x.f)}</b><br>${esc(x.k)}</p>`).join('')}</div>`:''}${q.length?`<h2>${q.length} câu trắc nghiệm</h2>${q.slice(0,50).map(x=>qRow(x,undefined,`Chương ${x.c}`)).join('')}${q.length>50?'<p class="mute" style="margin-top:12px">Đang hiện 50 câu đầu. Gõ thêm từ để thu hẹp.</p>':''}`:''}`:'<p>Không tìm thấy. Hãy thử từ ngắn hơn, ví dụ "raster" hoặc "ellipsoid".</p>'}

/* ---------- hộp thoại, thông báo ---------- */
let yes=null;const dlg=$('#dlg');
function ask(t,p,b,f){yes=f;dlg.innerHTML=`<h2>${t}</h2><p>${esc(p)}</p><div class="row"><button class="b b1" data-a="yes">${b}</button><button class="b b2" data-a="close">Quay lại</button></div>`;dlg.showModal()}
let tt=0;function toast(s){const e=$('#toast');e.textContent=s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1800)}
function mark(id){const on=P.b[id]?.[0]?0:1;P.b[id]=[on,Date.now()];save();toast(on?'Đã lưu vào Sổ ôn':'Đã bỏ lưu');document.querySelectorAll(`[data-a=mark][data-id="${id}"]`).forEach(b=>{b.outerHTML=saveBtn(byId[id])});document.querySelectorAll(`[data-a=mark][data-id="${id}"] svg`).forEach(e=>anim(e,[{scale:.5},{scale:1.3,offset:.55},{scale:1}],320))}
const chT=c=>c<9?`Chương ${c}: ${SHORT[c]}`:'Câu ngoài giáo trình';
const ACT={
 due:()=>begin(shuffle(dueQ()).slice(0,40).map(q=>q.id),'Ôn lại câu cũ'),
 fresh:()=>{const a=Q.filter(q=>!P.q[q.id]),c=a.filter(q=>q.c===(P.last||1));begin((c.length>=20?c:[...c,...a.filter(q=>!c.includes(q))]).slice(0,20).map(q=>q.id),'20 câu mới')},
 ch:e=>{const c=+e.dataset.c;begin(chQ(c).map(q=>q.id),chT(c))},
 chnew:e=>{const c=+e.dataset.c;begin(chQ(c).filter(q=>!P.q[q.id]).map(q=>q.id),chT(c)+', câu chưa làm')},
 cards:e=>{fsel=+e.dataset.c;write('gis.chon-the',fsel);go('the-nho')},
 jump:e=>{document.getElementById('s'+e.dataset.i).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})},
 sec:e=>{jump='s'+e.dataset.i;go('chuong-'+e.dataset.c)},
 hide:e=>{hide=!hide;const a=M.querySelector('article');a.classList.toggle('hide',hide);e.setAttribute('aria-pressed',hide);if(hide){maskKeys();toast('Chạm vào ô đen để mở')}else M.querySelectorAll('.dt b,.mem p').forEach(b=>{b.classList.remove('on');b.removeAttribute('tabindex');b.removeAttribute('role');b.removeAttribute('aria-label')})},
 read:e=>{const c=P.last,on=P.r[c]?.[0]?0:1;P.r[c]=[on,Date.now()];save();e.setAttribute('aria-pressed',!!on)},
 set:e=>{const {g,v}=e.dataset,tg=(a,n)=>!n?[]:a.includes(n)?a.filter(x=>x!==n):[...a,n].sort();
  if(g==='c')setup.c=tg(setup.c,+v);if(g==='b')setup.b=v;if(g==='w')setup.w=v;if(g==='n')setup.n=+v;if(g==='o')setup.o=v;if(g==='ec')exam.c=tg(exam.c,+v);if(g==='en')exam.n=+v;if(g==='em')exam.m=+v;if(g==='nt')nt=v;if(g==='f'){fsel=+v;write('gis.chon-the',fsel)}
  write('gis.chon',setup);write('gis.chon-thi',exam);render(true);M.querySelector(`[data-g="${g}"][data-v="${v}"]`)?.focus({preventScroll:true})},
 start:()=>{let a=pool();if(setup.o==='mix')a=shuffle(a);else if(setup.n&&setup.w==='all')a=[...a.filter(q=>!P.q[q.id]),...a.filter(q=>P.q[q.id])];if(setup.n)a=a.slice(0,setup.n);const c=setup.c;begin(a.map(q=>q.id),c.length===1?`Chương ${c[0]}: ${SHORT[c[0]]}`:c.length?`Chương ${c.join(', ')}`:'Tất cả các chương')},
 exam:()=>{const ids=pick(exam.c,exam.n);begin(ids,`Thi thử ${ids.length} câu`,'exam',exam.m?Date.now()+Math.ceil(ids.length*exam.m)*6e4:0)},
 ans:e=>{if(M.contains(e)&&S&&!S.done&&location.hash==='#lam-bai')answer(e.dataset.k)},prev:()=>step(-1),next:()=>step(1),finish,goto:e=>{dlg.close();const d=+e.dataset.i-S.i;S.i=+e.dataset.i;saveS();render();if(d)slide(Math.sign(d))},
 pal:()=>{dlg.innerHTML=`<h2>${esc(S.title)}</h2><div class="gr">${palette()}</div><div class="row"><button class="b b1" data-a="finish">${S.kind==='exam'?'Nộp bài':'Kết thúc bài'}</button><button class="b b2" data-a="close">Đóng</button></div>`;dlg.showModal();dlg.querySelector('[aria-current]')?.scrollIntoView({block:'center'})},
 mark:e=>mark(e.dataset.id),
 redo:()=>begin(S.ids.filter(i=>S.a[i]!==byId[i].a&&(S.kind==='exam'||S.a[i])),'Làm lại câu sai'),
 list:()=>begin(Q.filter(q=>nt==='bad'?P.q[q.id]&&!P.q[q.id][4]:P.b[q.id]?.[0]).map(q=>q.id),nt==='bad'?'Câu đang sai':'Câu đã lưu'),
 flip:()=>{F.back=!F.back;saveF();vCards();anim(M.querySelector('.fc'),[{transform:`perspective(1200px) rotateY(${F.back?-90:90}deg)`},{transform:'perspective(1200px) rotateY(0)'}],340);M.querySelector(F.back?'[data-a=fyes]':'.fc').focus({preventScroll:true})},fno:()=>grade(false),fyes:()=>grade(true),deal:()=>{deal();vCards()},dealall:()=>{deal(true);vCards()},
 reset:()=>ask('Xóa toàn bộ tiến độ?','Kết quả từng câu, thẻ nhớ và câu đã lưu sẽ mất, không khôi phục được.','Xóa tiến độ',()=>{P={...empty(),z:Date.now()};S=F=null;saveS();saveF();save();render();toast('Đã xóa tiến độ')}),
 yes:()=>{const f=yes;yes=null;dlg.close();f?.()},close:()=>dlg.close()};
document.addEventListener('click',e=>{const k=e.target.closest('.hide .dt b,.hide .mem p');if(k){k.classList.toggle('on');k.setAttribute('aria-label',k.classList.contains('on')?k.textContent:'Từ khóa đang che, bấm để xem');return}
 const b=e.target.closest('[data-a]');if(b&&!b.disabled){if(b.tagName==='A')e.preventDefault();ACT[b.dataset.a](b)}else if(e.target===dlg)dlg.close()});
document.addEventListener('toggle',e=>{if(e.target.matches?.('details.q')&&e.target.open){fill(e.target);anim(e.target.querySelector('.in'),[{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}],240)}},true);
document.addEventListener('keydown',e=>{const t=e.target,h=location.hash.slice(1);if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||dlg.open||/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;
 if(hide&&(e.key==='Enter'||e.key===' ')&&t.matches('.dt b,.mem p')){e.preventDefault();t.click();return}
 if(e.key==='/'){e.preventDefault();go('tim');return}
 if(h==='lam-bai'&&S&&!S.done){const k=e.key.toUpperCase(),i='1234'.indexOf(k),a=i>=0?'ABCD'[i]:k.length===1&&'ABCD'.includes(k)?k:'';if(a){e.preventDefault();answer(a)}else if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);else if(k==='S')mark(S.ids[S.i])}
 if(h==='the-nho'&&F&&F.ids[F.i]){if(e.key===' '){e.preventDefault();ACT.flip()}else if(F.back&&e.key==='1')grade(false);else if(F.back&&e.key==='2')grade(true)}});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({P,S,F,term}));
const boot=d=>{if(d?.P){merge(d.P);S??=d.S;F??=d.F;term=d.term||''}render()};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
