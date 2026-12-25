// Giao dịch mua thật lấy từ Firebase purchases/<uid> (kèm tài khoản/mật khẩu acc đã mua),
// hiện trên cùng; các dòng dưới là dữ liệu mẫu giao diện.
const TRANSACTIONS=[
 {code:'GD25122510',time:'25/12/2026 · 12:05',type:'nap',icon:'💳',title:'Nạp tiền chuyển khoản',sub:'Ngân hàng · Nội dung AZGAMEVC',method:'Chuyển khoản',amount:200000,balance:703000,status:'pending'},
 {code:'GD25122509',time:'25/12/2026 · 11:42',type:'mua',icon:'🛡️',title:'Mua acc #AZ003 · Log 112 Tướng - 210 Skin',sub:'Giao nick tự động · Bảo hành 100%',method:'Số dư tài khoản',amount:-349000,balance:703000,status:'ok'},
 {code:'GD25122508',time:'25/12/2026 · 11:30',type:'nap',icon:'🏦',title:'Nạp tiền chuyển khoản',sub:'Ngân hàng · Cộng tự động',method:'Chuyển khoản',amount:1000000,balance:1052000,status:'ok'},
 {code:'GD25122407',time:'24/12/2026 · 21:16',type:'mua',icon:'⚔️',title:'Mua acc #AZ001 · Acc Rank Cao Thủ - 98 Tướng',sub:'Giao nick tự động · Bảo hành 100%',method:'Số dư tài khoản',amount:-499000,balance:52000,status:'ok'},
 {code:'GD25122406',time:'24/12/2026 · 20:03',type:'hoan',icon:'↩️',title:'Hoàn tiền bảo hành Túi Mù GTS',sub:'Acc lỗi thông tin · Hoàn về số dư',method:'Số dư tài khoản',amount:49000,balance:551000,status:'ok'},
 {code:'GD25122405',time:'24/12/2026 · 19:48',type:'mua',icon:'🎁',title:'Mua #AZ002 · Túi Mù GTS Siêu Phẩm',sub:'Mở túi mù · Nhận acc ngay',method:'Số dư tài khoản',amount:-49000,balance:502000,status:'ok'},
 {code:'GD25122404',time:'24/12/2026 · 18:20',type:'nap',icon:'🎫',title:'Nạp thẻ cào Viettel',sub:'Mệnh giá 200.000đ · Không chiết khấu',method:'Thẻ cào',amount:200000,balance:551000,status:'ok'},
 {code:'GD25122303',time:'23/12/2026 · 22:11',type:'mua',icon:'💎',title:'Mua acc #AZ004 · Acc Reg Kẹp 86 Skin',sub:'Giao nick tự động · Bảo hành 100%',method:'Số dư tài khoản',amount:-149000,balance:351000,status:'ok'},
 {code:'GD25122302',time:'23/12/2026 · 21:57',type:'nap',icon:'📱',title:'Nạp ví MoMo',sub:'Ví điện tử · Cộng tự động',method:'MoMo',amount:500000,balance:500000,status:'ok'},
 {code:'GD25122301',time:'23/12/2026 · 21:40',type:'nap',icon:'🎫',title:'Nạp thẻ cào Vinaphone',sub:'Thẻ sai mệnh giá · Không cộng tiền',method:'Thẻ cào',amount:100000,balance:0,status:'fail'},
];
let REAL=[]; // giao dịch thật từ Firebase: mua acc + nạp tiền (ATM/ví/thẻ cào)
let REAL_BUYS=[],REAL_DEPOSITS=[];
const mergeReal=()=>{REAL=REAL_BUYS.concat(REAL_DEPOSITS).sort((a,b)=>(b.ts||0)-(a.ts||0));stats();render();};
const allTx=()=>REAL.concat(TRANSACTIONS);
const PAGE_SIZE=6;
const STATUS={ok:['Thành công','ok'],pending:['Đang xử lý','pending'],fail:['Thất bại','fail']};
const fmt=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toLocaleString('vi-VN')+'đ';
const fmtPlain=n=>n.toLocaleString('vi-VN')+'đ';
const body=document.getElementById('txBody'),empty=document.getElementById('emptyState'),
 search=document.getElementById('searchInput'),summary=document.getElementById('txSummary'),
 pager=document.getElementById('pager'),modal=document.getElementById('txModal');
let type='all',page=1;

function stats(){
 const ok=allTx().filter(t=>t.status==='ok');
 const totalIn=ok.filter(t=>t.type==='nap').reduce((s,t)=>s+t.amount,0);
 const totalOut=Math.abs(ok.filter(t=>t.type==='mua').reduce((s,t)=>s+t.amount,0));
 const balance=(window.azProfile&&typeof window.azProfile.balance==='number')?window.azProfile.balance:(ok.length?ok[0].balance:0);
 document.getElementById('statBalance').textContent=fmtPlain(balance);
 document.getElementById('statIn').textContent=fmtPlain(totalIn);
 document.getElementById('statOut').textContent=fmtPlain(totalOut);
 document.getElementById('statCount').textContent=allTx().length;
 document.getElementById('statCountSub').textContent=ok.length+' thành công · '+allTx().filter(t=>t.status==='pending').length+' đang xử lý';
 const guestBalance=document.querySelector('.guest small');
 if(guestBalance)guestBalance.textContent=fmtPlain(balance).replace('đ',' đ');
}
function filtered(){
 const q=search.value.trim().toLowerCase();
 return allTx().filter(t=>(type==='all'||t.type===type)&&
  (!q||(t.code+' '+t.title+' '+t.sub+' '+t.method+' '+(t.account||'')).toLowerCase().includes(q)));
}
function render(){
 const list=filtered(),pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
 if(page>pages)page=pages;
 const rows=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
 body.innerHTML=rows.map(t=>`<tr>
  <td class="tx-code">#${t.code}</td>
  <td class="tx-time">${t.time.replace(' · ','<br>')}</td>
  <td><div class="tx-desc"><span class="tx-ic ${t.type}">${t.icon}</span><span>${esc(t.title)}<small>${t.account?'Tài khoản: '+esc(t.account)+' · Mật khẩu: '+esc(t.password||'')+' — bấm Chi tiết để copy':esc(t.sub)}</small></span></div></td>
  <td class="tx-method">${esc(t.method)}</td>
  <td class="num"><span class="tx-amount ${t.amount>=0?'plus':'minus'}">${fmt(t.amount)}</span></td>
  <td class="num tx-balance">${fmtPlain(t.balance)}</td>
  <td><span class="badge ${STATUS[t.status][1]}">${STATUS[t.status][0]}</span></td>
  <td><button class="btn-detail" data-detail="${t.code}">Chi tiết</button></td>
 </tr>`).join('');
 empty.hidden=list.length>0;
 document.querySelector('.tx-table').style.display=list.length?'':'none';
 summary.textContent=list.length?`Hiển thị ${rows.length} / ${list.length} giao dịch`:'';
 pager.innerHTML=pages>1?Array.from({length:pages},(_,i)=>
  `<button class="${i+1===page?'active':''}" data-page="${i+1}">${i+1}</button>`).join(''):'';
}
document.getElementById('typeChips').addEventListener('click',e=>{
 const btn=e.target.closest('[data-type]');if(!btn)return;
 type=btn.dataset.type;page=1;
 document.querySelectorAll('#typeChips .chip').forEach(c=>c.classList.toggle('active',c===btn));
 render();
});
search.addEventListener('input',()=>{page=1;render();});
pager.addEventListener('click',e=>{
 const btn=e.target.closest('[data-page]');if(!btn)return;
 page=+btn.dataset.page;render();
});
body.addEventListener('click',e=>{
 const btn=e.target.closest('[data-detail]');if(!btn)return;
 const t=allTx().find(x=>x.code===btn.dataset.detail);if(!t)return;
 document.getElementById('modalTitle').textContent=t.title;
 document.getElementById('modalBody').innerHTML=`
  <div class="detail-row"><span>Mã giao dịch</span><b>#${t.code}</b></div>
  <div class="detail-row"><span>Thời gian</span><b>${t.time}</b></div>
  <div class="detail-row"><span>Phương thức</span><b>${esc(t.method)}</b></div>
  <div class="detail-row"><span>Số tiền</span><b class="tx-amount ${t.amount>=0?'plus':'minus'}">${fmt(t.amount)}</b></div>
  <div class="detail-row"><span>Số dư sau giao dịch</span><b>${fmtPlain(t.balance)}</b></div>
  <div class="detail-row"><span>Trạng thái</span><b><span class="badge ${STATUS[t.status][1]}">${STATUS[t.status][0]}</span></b></div>
  <div class="detail-row"><span>Ghi chú</span><b>${esc(t.sub)}</b></div>
  ${t.account?`<div class="cred-box"><p>🎮 Thông tin acc đã mua</p>
   <div class="cred-row"><span>Tài khoản</span><b id="histAcc">${esc(t.account)}</b><button data-copy="histAcc">Copy</button></div>
   <div class="cred-row"><span>Mật khẩu</span><b id="histPass">${esc(t.password||'')}</b><button data-copy="histPass">Copy</button></div>
   <small>Đổi mật khẩu ngay sau khi đăng nhập và lưu lại thông tin này nhé.</small></div>`:''}`;
 modal.hidden=false;
});
const closeModal=()=>modal.hidden=true;
document.getElementById('modalClose').addEventListener('click',closeModal);
document.getElementById('modalOk').addEventListener('click',closeModal);
modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});

const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.getElementById('modalBody').addEventListener('click',e=>{
 const b=e.target.closest('[data-copy]');if(!b)return;
 navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent);
 b.textContent='Đã copy';setTimeout(()=>b.textContent='Copy',1500);
});
// Mua thật: purchases/<uid>/<mã túi> {bag,price,time,account,password}
function fmtTime(ms){const d=new Date(ms),p=n=>String(n).padStart(2,'0');
 return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' · '+p(d.getHours())+':'+p(d.getMinutes());}
async function loadReal(user){
 if(!user){REAL=[];REAL_BUYS=[];REAL_DEPOSITS=[];stats();render();return;}
 // Nạp thật: depositRequests/<uid> — chờ duyệt / đã duyệt cộng tiền / bị từ chối
 azDb.ref('depositRequests/'+user.uid).on('value',snap=>{
  const data=snap.val()||{};
  REAL_DEPOSITS=Object.keys(data).map(id=>{
   const r=data[id]||{};
   const isCard=r.method==='card',isWallet=r.method==='wallet';
   const status=r.status==='approved'?'ok':(r.status==='rejected'?'fail':'pending');
   const shownAmount=status==='ok'?(r.creditedAmount||r.amount||0):(r.amount||0);
   return {code:'NAP-'+id.slice(-6).toUpperCase(),ts:r.approvedAt||r.rejectedAt||r.createdAt||0,
    time:fmtTime(r.approvedAt||r.rejectedAt||r.createdAt||Date.now()),type:'nap',
    icon:isCard?'🎫':(isWallet?'👛':'🏦'),
    title:isCard?('Nạp thẻ cào '+(r.telco||'')):(isWallet?('Nạp ví '+(r.wallet||'ZaloPay')):('Nạp ATM '+(r.bank||'MB Bank'))),
    sub:status==='ok'?'Đã duyệt · Đã cộng vào số dư':(status==='fail'?('Bị từ chối'+(r.adminNote?' · '+r.adminNote:'')):'Đang chờ admin duyệt'),
    method:isCard?'Thẻ cào':(isWallet?'Ví ZaloPay':'Chuyển khoản'),
    amount:shownAmount,balance:(r.balanceAfter!=null?r.balanceAfter:((window.azProfile&&window.azProfile.balance)||0)),status};
  });
  mergeReal();
 },()=>{});
 azDb.ref('purchases/'+user.uid).on('value',async snap=>{
  const data=snap.val()||{};
  const items=Object.values(data).sort((a,b)=>(b.time||0)-(a.time||0));
  // Thiếu tk/mk trong purchases thì lấy từ kho bí mật của đúng túi (chỉ người mua đọc được)
  await Promise.all(items.map(async it=>{
   if(it.account)return;
   const branch=String(it.bag||'').startsWith('K')?'tuiMu1kSecrets/':'tuiMuSecrets/';
   try{const sec=(await azDb.ref(branch+it.bag).once('value')).val();
    if(sec){it.account=sec.account;it.password=sec.password;}}catch(e){}
  }));
  REAL_BUYS=items.map(it=>({code:'MUA-'+it.bag,ts:it.time||0,time:fmtTime(it.time||Date.now()),type:'mua',icon:'🎁',
   title:'Mua '+(String(it.bag).startsWith('K')?'Túi Mù 1K SS-SSS':'Túi Mù GTS Siêu Phẩm')+' #'+it.bag,
   sub:'Giao nick tự động · Bảo hành 100%',method:'Số dư tài khoản',
   amount:-(it.price||0),balance:(window.azProfile&&window.azProfile.balance)||0,status:'ok',
   account:it.account||'',password:it.password||''}));
  mergeReal();
 },()=>{});
}
if(window.azAuth||typeof azAuth!=='undefined')azAuth.onAuthStateChanged(loadReal);
stats();render();
