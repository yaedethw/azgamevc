// Trang riêng Túi Mù 1K: 1000 túi 1.000đ K001–K1000, tỉ lệ SS-SSS cao.
// Mua: đăng nhập -> trừ 1.000đ khỏi số dư -> hiện tài khoản/mật khẩu của túi.
// Tài khoản thật nằm trong Firebase tuiMu1kSecrets (admin nạp ở nap-tui-mu-1k.html),
// trạng thái còn/đã bán ở tuiMu1kStatus. Chưa nạp acc thì không bán, không trừ tiền.
const PRICE=1000;
const TUI_MU=Array.from({length:1000},(_,i)=>{
 const n=String(i+1).padStart(3,'0');
 return {id:'K'+n,banner:'🎁 TÚI MÙ 1.000Đ<br>SS-SSS CAO',cls:'b-tuimu-1k',
  title:'Túi Mù 1K SS-SSS #'+n,
  meta:'Tỉ lệ ra skin SS-SSS cao<br>Trắng thông tin · Mở là nhận ngay',
  price:PRICE,old:49000};
});
const grid=document.getElementById('tuiMuGrid'),empty=document.getElementById('emptyMsg'),
 search=document.getElementById('searchInput'),toast=document.getElementById('toast'),
 count=document.getElementById('tuiMuCount'),moreBtn=document.getElementById('moreBtn'),modal=document.getElementById('buyModal'),
 modalBody=document.getElementById('buyModalBody');
const fmt=n=>n.toLocaleString('vi-VN')+'đ';
let stock=null; // null = chưa tải xong / chưa nạp acc
const isSold=id=>!!(stock&&stock[id]&&stock[id].sold);
const hasStock=id=>!!(stock&&stock[id]);
function card(a){
 const sold=isSold(a.id);
 return `<article class="acc-card">
  <div class="acc-banner ${a.cls}"><b>${a.banner}</b></div>
  <div class="acc-body"><h3>#${a.id} · ${a.title}</h3><p class="acc-meta">${a.meta}</p>
  <div class="acc-foot"><span class="price"><s>${fmt(a.old)}</s>${fmt(a.price)}</span>
  <button class="btn-buy" data-buy="${a.id}" ${sold?'disabled':''}>${sold?'ĐÃ BÁN':'MUA NGAY'}</button></div></div></article>`;
}
let shown=120;
function render(){
 const q=search.value.trim().toLowerCase();
 const list=TUI_MU.filter(a=>!q||(a.id+' '+a.title+' '+a.meta).toLowerCase().includes(q));
 grid.innerHTML=list.slice(0,shown).map(card).join('');
 const remain=TUI_MU.filter(a=>!isSold(a.id)).length;
 if(count)count.textContent='Còn '+remain+' túi';
 empty.hidden=list.length>0;
 if(moreBtn){moreBtn.hidden=list.length<=shown;
  moreBtn.textContent='XEM THÊM TÚI ('+Math.min(shown,list.length)+'/'+list.length+')';}
}
function showToast(msg){
 toast.textContent=msg;toast.hidden=false;
 clearTimeout(showToast._t);showToast._t=setTimeout(()=>toast.hidden=true,3200);
}
function openModal(html){modalBody.innerHTML=html;modal.hidden=false;}
function closeModal(){modal.hidden=true;}
modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-close]'))closeModal();});
search.addEventListener('input',()=>{shown=120;render();});
if(moreBtn)moreBtn.addEventListener('click',()=>{shown+=240;render();});

async function buy(id){
 const user=window.azUser;
 if(!user){showToast('Đăng nhập để mua nhé!');setTimeout(()=>location.href='dang-nhap.html',900);return;}
 if(!hasStock(id)){showToast('Túi này chưa nạp acc, admin nạp xong mới bán được nhé!');return;}
 if(isSold(id)){showToast('Túi này đã bán rồi, chọn túi khác nhé!');return;}
 const snap=await azDb.ref('users/'+user.uid+'/balance').once('value');
 const balance=snap.val()||0;
 if(balance<PRICE){
  openModal(`<h3>💳 Số dư không đủ</h3>
   <p>Túi <b>#${id}</b> giá <b>${fmt(PRICE)}</b>, số dư của bạn là <b>${fmt(balance)}</b>.</p>
   <p>Nạp thêm tiền rồi quay lại mua nhé.</p>
   <div class="buy-actions"><button class="btn-cancel" data-close>Đóng</button>
   <button class="btn-confirm" onclick="location.href='nap-tien.html'">NẠP TIỀN</button></div>`);
  return;
 }
 openModal(`<h3>🎁 Mua túi #${id}?</h3>
  <div class="buy-price">${fmt(PRICE)}</div>
  <p>Số dư hiện tại: <b>${fmt(balance)}</b><br>Sau khi mua còn: <b>${fmt(balance-PRICE)}</b></p>
  <p>Mua xong hiện ngay tài khoản + mật khẩu.</p>
  <div class="buy-actions"><button class="btn-cancel" data-close>Hủy</button>
  <button class="btn-confirm" id="confirmBuy">MUA NGAY</button></div>`);
 document.getElementById('confirmBuy').onclick=async()=>{
  const btn=document.getElementById('confirmBuy');
  btn.disabled=true;btn.textContent='ĐANG XỬ LÝ...';
  try{
   // Trừ tiền + chốt túi + ghi lịch sử mua trong 1 lần ghi nguyên tử:
   // lỗi một chỗ là không trừ tiền, không mất túi.
   const now=Date.now(),updates={};
   updates['users/'+user.uid+'/balance']=balance-PRICE;
   updates['tuiMu1kStatus/'+id]={sold:true,soldTo:user.uid,soldAt:now};
   updates['purchases/'+user.uid+'/'+id]={bag:id,price:PRICE,time:now};
   await azDb.ref().update(updates);
   const secret=(await azDb.ref('tuiMu1kSecrets/'+id).once('value')).val();
   if(!secret)throw new Error('no-secret');
   await azDb.ref('purchases/'+user.uid+'/'+id).update(
    {account:secret.account,password:secret.password});
   openModal(`<h3>🎉 Mua thành công túi #${id}!</h3>
    <p>Đã trừ <b>${fmt(PRICE)}</b> · Số dư còn <b>${fmt(balance-PRICE)}</b></p>
    <div class="cred-row"><span>Tài khoản</span><b id="credAcc">${secret.account}</b><button data-copy="credAcc">Copy</button></div>
    <div class="cred-row"><span>Mật khẩu</span><b id="credPass">${secret.password}</b><button data-copy="credPass">Copy</button></div>
    <p>Đổi mật khẩu ngay sau khi đăng nhập và lưu lại thông tin này nhé.</p>
    <div class="buy-actions"><button class="btn-confirm" data-close>ĐÃ NHẬN ACC</button></div>`);
   modalBody.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{
    navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent);
    b.textContent='Đã copy';setTimeout(()=>b.textContent='Copy',1500);
   });
  }catch(err){
   console.error(err);
   openModal(`<h3>⚠️ Chưa mua được</h3>
    <p>Túi vừa có người mua trước hoặc mạng lỗi. Tiền chưa bị trừ, bạn thử túi khác nhé.</p>
    <div class="buy-actions"><button class="btn-confirm" data-close>Đóng</button></div>`);
  }
 };
}
grid.addEventListener('click',e=>{
 const btn=e.target.closest('[data-buy]');if(!btn||btn.disabled)return;
 buy(btn.dataset.buy);
});
// Trạng thái còn/đã bán cập nhật trực tiếp
azDb.ref('tuiMu1kStatus').on('value',snap=>{stock=snap.val()||{};render();},
 ()=>{stock={};render();});
render();
