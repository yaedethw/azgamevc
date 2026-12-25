// Trang riêng Túi Mù: 100 túi 49k nhân bản, mỗi túi một mã riêng TM001–TM100
const TUI_MU=Array.from({length:100},(_,i)=>{
 const n=String(i+1).padStart(3,'0');
 return {id:'TM'+n,emoji:'🎁',banner:'TÚI MÙ NHÂN PHẨM',cls:'b2',
  title:'Túi Mù GTS Siêu Phẩm #'+n,
  meta:'Cơ hội ra acc nhiều skin SSS<br>Trắng thông tin · Mở là nhận ngay',
  price:49000,old:99000};
});
const grid=document.getElementById('tuiMuGrid'),empty=document.getElementById('emptyMsg'),
 search=document.getElementById('searchInput'),toast=document.getElementById('toast'),
 count=document.getElementById('tuiMuCount');
const fmt=n=>n.toLocaleString('vi-VN')+'đ';
const card=a=>`<article class="acc-card">
  <div class="acc-banner ${a.cls}"><span class="e">${a.emoji}</span><b>${a.banner}</b></div>
  <div class="acc-body"><h3>#${a.id} · ${a.title}</h3><p class="acc-meta">${a.meta}</p>
  <div class="acc-foot"><span class="price"><s>${fmt(a.old)}</s>${fmt(a.price)}</span>
  <button class="btn-buy" data-buy="${a.id}">MUA NGAY</button></div></div></article>`;
function render(){
 const q=search.value.trim().toLowerCase();
 const list=TUI_MU.filter(a=>!q||(a.id+' '+a.title+' '+a.meta).toLowerCase().includes(q));
 grid.innerHTML=list.map(card).join('');
 count.textContent='Còn '+list.length+' túi';
 empty.hidden=list.length>0;
}
search.addEventListener('input',render);
grid.addEventListener('click',e=>{
 const btn=e.target.closest('[data-buy]');if(!btn)return;
 toast.textContent='Túi #'+btn.dataset.buy+' — đăng nhập để mua nhé!';
 toast.hidden=false;setTimeout(()=>toast.hidden=true,2600);
});
render();
