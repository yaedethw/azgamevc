const ACCS=[
 {id:'AZ001',cat:'rank',emoji:'⚔️',banner:'ACC RANK CAO THỦ',cls:'b1',title:'Acc Rank Cao Thủ - 98 Tướng',meta:'Rank: Cao Thủ 32 sao · Skin: 145<br>Trắng thông tin · Bảo hành 100%',price:499000,old:799000},
 {id:'AZ002',cat:'tuimu',emoji:'🎁',banner:'TÚI MÙ NHÂN PHẨM',cls:'b2',title:'Túi Mù GTS Siêu Phẩm',meta:'Cơ hội ra acc nhiều skin SSS<br>Trắng thông tin · Mở là nhận ngay',price:49000,old:99000},
 {id:'AZ003',cat:'log',emoji:'🛡️',banner:'LOG NHIỀU SKIN',cls:'b3',title:'Log 112 Tướng - 210 Skin',meta:'Rank: Tinh Anh · Ngọc 90<br>Trắng thông tin · Bảo hành 100%',price:349000,old:599000},
 {id:'AZ004',cat:'kep',emoji:'💎',banner:'ACC KẸP SKIN',cls:'b4',title:'Acc Reg Kẹp 86 Skin Giá Rẻ',meta:'Rank: Kim Cương · Skin SS x4<br>Trắng thông tin · Giao tự động',price:149000,old:299000},
 {id:'AZ005',cat:'rank',emoji:'🏆',banner:'ACC THÁCH ĐẤU',cls:'b3',title:'Acc Thách Đấu - Full Tướng',meta:'Rank: Thách Đấu · Skin: 260<br>Trắng thông tin · Bảo hành 100%',price:1299000,old:1999000},
 {id:'AZ006',cat:'tuimu',emoji:'🧧',banner:'TÚI MÙ MAY MẮN',cls:'b4',title:'Túi Mù Về Bùa Nhân Phẩm',meta:'Cơ hội ra acc rank + skin hiếm<br>Trắng thông tin · Mở là nhận ngay',price:29000,old:59000},
 {id:'AZ007',cat:'log',emoji:'🔥',banner:'LOG SIÊU PHẨM',cls:'b1',title:'Log 105 Tướng - 178 Skin',meta:'Rank: Cao Thủ · Ngọc 90<br>Trắng thông tin · Bảo hành 100%',price:429000,old:699000},
 {id:'AZ008',cat:'kep',emoji:'⭐',banner:'ACC KẸP GIÁ RẺ',cls:'b2',title:'Acc Kẹp 64 Skin - Rank Tốt',meta:'Rank: Bạch Kim · Skin S x9<br>Trắng thông tin · Giao tự động',price:99000,old:199000},
];
const grid=document.getElementById('accGrid'),empty=document.getElementById('emptyMsg'),search=document.getElementById('searchInput'),toast=document.getElementById('toast');
let filter='all';
const fmt=n=>n.toLocaleString('vi-VN')+'đ';
function render(){
 const q=search.value.trim().toLowerCase();
 const list=ACCS.filter(a=>(filter==='all'||a.cat===filter)&&(!q||(a.id+' '+a.title+' '+a.meta).toLowerCase().includes(q)));
 grid.innerHTML=list.map(a=>`<article class="acc-card">
  <div class="acc-banner ${a.cls}"><span class="e">${a.emoji}</span><b>${a.banner}</b></div>
  <div class="acc-body"><h3>#${a.id} · ${a.title}</h3><p class="acc-meta">${a.meta}</p>
  <div class="acc-foot"><span class="price"><s>${fmt(a.old)}</s>${fmt(a.price)}</span>
  <button class="btn-buy" data-buy="${a.id}">MUA NGAY</button></div></div></article>`).join('');
 empty.hidden=list.length>0;
}
function setFilter(f){
 filter=f;
 document.querySelectorAll('.chip').forEach(c=>c.classList.toggle('active',c.dataset.filter===f));
 render();
}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{
 setFilter(b.dataset.filter);
 document.getElementById('acc').scrollIntoView({behavior:'smooth'});
}));
search.addEventListener('input',render);
grid.addEventListener('click',e=>{
 const btn=e.target.closest('[data-buy]');if(!btn)return;
 toast.textContent='Acc #'+btn.dataset.buy+' — đăng nhập để mua nhé!';
 toast.hidden=false;setTimeout(()=>toast.hidden=true,2600);
});
render();
