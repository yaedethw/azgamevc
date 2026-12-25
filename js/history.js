// Dữ liệu mẫu để xem giao diện — khi nối Firebase sẽ thay bằng giao dịch thật của tài khoản.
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
const PAGE_SIZE=6;
const STATUS={ok:['Thành công','ok'],pending:['Đang xử lý','pending'],fail:['Thất bại','fail']};
const fmt=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toLocaleString('vi-VN')+'đ';
const fmtPlain=n=>n.toLocaleString('vi-VN')+'đ';
const body=document.getElementById('txBody'),empty=document.getElementById('emptyState'),
 search=document.getElementById('searchInput'),summary=document.getElementById('txSummary'),
 pager=document.getElementById('pager'),modal=document.getElementById('txModal');
let type='all',page=1;

function stats(){
 const ok=TRANSACTIONS.filter(t=>t.status==='ok');
 const totalIn=ok.filter(t=>t.type==='nap').reduce((s,t)=>s+t.amount,0);
 const totalOut=Math.abs(ok.filter(t=>t.type==='mua').reduce((s,t)=>s+t.amount,0));
 const balance=ok.length?ok[0].balance:0;
 document.getElementById('statBalance').textContent=fmtPlain(balance);
 document.getElementById('statIn').textContent=fmtPlain(totalIn);
 document.getElementById('statOut').textContent=fmtPlain(totalOut);
 document.getElementById('statCount').textContent=TRANSACTIONS.length;
 document.getElementById('statCountSub').textContent=ok.length+' thành công · '+TRANSACTIONS.filter(t=>t.status==='pending').length+' đang xử lý';
 const guestBalance=document.querySelector('.guest small');
 if(guestBalance)guestBalance.textContent=fmtPlain(balance).replace('đ',' đ');
}
function filtered(){
 const q=search.value.trim().toLowerCase();
 return TRANSACTIONS.filter(t=>(type==='all'||t.type===type)&&
  (!q||(t.code+' '+t.title+' '+t.sub+' '+t.method).toLowerCase().includes(q)));
}
function render(){
 const list=filtered(),pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
 if(page>pages)page=pages;
 const rows=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
 body.innerHTML=rows.map(t=>`<tr>
  <td class="tx-code">#${t.code}</td>
  <td class="tx-time">${t.time.replace(' · ','<br>')}</td>
  <td><div class="tx-desc"><span class="tx-ic ${t.type}">${t.icon}</span><span>${t.title}<small>${t.sub}</small></span></div></td>
  <td class="tx-method">${t.method}</td>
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
 const t=TRANSACTIONS.find(x=>x.code===btn.dataset.detail);if(!t)return;
 document.getElementById('modalTitle').textContent=t.title;
 document.getElementById('modalBody').innerHTML=`
  <div class="detail-row"><span>Mã giao dịch</span><b>#${t.code}</b></div>
  <div class="detail-row"><span>Thời gian</span><b>${t.time}</b></div>
  <div class="detail-row"><span>Phương thức</span><b>${t.method}</b></div>
  <div class="detail-row"><span>Số tiền</span><b class="tx-amount ${t.amount>=0?'plus':'minus'}">${fmt(t.amount)}</b></div>
  <div class="detail-row"><span>Số dư sau giao dịch</span><b>${fmtPlain(t.balance)}</b></div>
  <div class="detail-row"><span>Trạng thái</span><b><span class="badge ${STATUS[t.status][1]}">${STATUS[t.status][0]}</span></b></div>
  <div class="detail-row"><span>Ghi chú</span><b>${t.sub}</b></div>`;
 modal.hidden=false;
});
const closeModal=()=>modal.hidden=true;
document.getElementById('modalClose').addEventListener('click',closeModal);
document.getElementById('modalOk').addEventListener('click',closeModal);
modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
stats();render();
