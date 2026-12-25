// Reg Liên Quân: 100 acc REG001–REG100, thông số skin/giá khác nhau từng acc
const REG_EMOJIS=['🎮','💎','⭐','🔥','⚔️','👑','🛡️','🎁'];
const REG_BANNERS=['REG LIÊN QUÂN','REG NHIỀU SKIN','REG GIÁ RẺ','REG SIÊU PHẨM'];
const REG_CLS=['b-reg','b3','b1','b4','b2'];
const REG_RANKS=['Kim Cương','Tinh Anh','Cao Thủ','Bạch Kim'];
// Sinh cố định (không random mỗi lần tải): skin 30–180, giá theo skin, làm tròn nghìn
const REGS=Array.from({length:100},(_,i)=>{
 const n=i+1;
 const skin=30+((n*37)%151);
 const tuong=20+((n*23)%71);
 const ss=(n*7)%9, sss=n%5===0?1+(n%3):0;
 const price=Math.round((29000+skin*900)/1000)*1000;
 return {
  id:'REG'+String(n).padStart(3,'0'),
  emoji:REG_EMOJIS[i%REG_EMOJIS.length],
  banner:REG_BANNERS[i%REG_BANNERS.length],
  cls:REG_CLS[i%REG_CLS.length],
  title:'Acc Reg Liên Quân '+skin+' Skin',
  meta:'Rank: '+REG_RANKS[i%REG_RANKS.length]+' · '+tuong+' Tướng · Skin '+skin+(sss?' · SSS x'+sss:'')+(ss?' · SS x'+ss:'')+'<br>Trắng thông tin · Giao tự động',
  price, old:price*2
 };
});
const grid=document.getElementById('regGrid'),count=document.getElementById('regCount'),
 empty=document.getElementById('emptyMsg'),search=document.getElementById('searchInput'),toast=document.getElementById('toast');
const fmt=n=>n.toLocaleString('vi-VN')+'đ';
function render(){
 const q=search.value.trim().toLowerCase();
 const list=REGS.filter(a=>!q||(a.id+' '+a.title+' '+a.meta+' '+a.price).toLowerCase().includes(q));
 grid.innerHTML=list.map(a=>`<article class="acc-card">
  <div class="acc-banner ${a.cls}"><span class="e">${a.emoji}</span><b>${a.banner}</b></div>
  <div class="acc-body"><h3>#${a.id} · ${a.title}</h3><p class="acc-meta">${a.meta}</p>
  <div class="acc-foot"><span class="price"><s>${fmt(a.old)}</s>${fmt(a.price)}</span>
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
