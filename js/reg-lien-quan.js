// Reg Liên Quân: 100 acc REG001–REG100 — Billow Thiên Tướng Độ Ách, giá 399.000đ
const REGS=Array.from({length:100},(_,i)=>{
 const n=i+1;
 return {
  id:'REG'+String(n).padStart(3,'0'),
  banner:'BILLOW THIÊN TƯỚNG ĐỘ ÁCH',
  cls:'b-reg-billow',
  title:'Acc Reg Billow Thiên Tướng Độ Ách',
  meta:'Skin: Billow Thiên Tướng Độ Ách<br>Trắng thông tin · Giao tự động',
  price:399000, old:399000
 };
});
const grid=document.getElementById('regGrid'),count=document.getElementById('regCount'),
 empty=document.getElementById('emptyMsg'),search=document.getElementById('searchInput'),toast=document.getElementById('toast');
const fmt=n=>n.toLocaleString('vi-VN')+'đ';
function render(){
 const q=search.value.trim().toLowerCase();
 const list=REGS.filter(a=>!q||(a.id+' '+a.title+' '+a.meta+' '+a.price).toLowerCase().includes(q));
 grid.innerHTML=list.map(a=>`<article class="acc-card">
  <div class="acc-banner ${a.cls}"><b>${a.banner}</b></div>
  <div class="acc-body"><h3>#${a.id} · ${a.title}</h3><p class="acc-meta">${a.meta}</p>
  <div class="acc-foot"><span class="price">${a.old>a.price?`<s>${fmt(a.old)}</s>`:''}${fmt(a.price)}</span>
  <button class="btn-buy" data-buy="${a.id}">MUA NGAY</button></div></div></article>`).join('');
 count.textContent='Còn '+list.length+' acc';
 empty.hidden=list.length>0;
}
search.addEventListener('input',render);
document.querySelector('main').addEventListener('click',e=>{
 const btn=e.target.closest('[data-buy]');if(!btn)return;
 toast.textContent='Acc #'+btn.dataset.buy+' — đăng nhập để mua nhé!';
 toast.hidden=false;setTimeout(()=>toast.hidden=true,2600);
});
render();
