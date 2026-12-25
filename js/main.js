// 100 túi mù 49k nhân bản, mỗi túi một mã riêng TM001–TM100
const TUI_MU=Array.from({length:100},(_,i)=>{
 const n=String(i+1).padStart(3,'0');
 return {id:'TM'+n,cat:'tuimu',emoji:'🎁',banner:'TÚI MÙ NHÂN PHẨM',cls:'b2',
  title:'Túi Mù GTS Siêu Phẩm #'+n,
  meta:'Cơ hội ra acc nhiều skin SSS<br>Trắng thông tin · Mở là nhận ngay',
  price:49000,old:99000};
});
const ACCS=[
 {id:'AZ001',cat:'rank',emoji:'⚔️',banner:'ACC RANK CAO THỦ',cls:'b1',title:'Acc Rank Cao Thủ - 98 Tướng',meta:'Rank: Cao Thủ 32 sao · Skin: 145<br>Trắng thông tin · Bảo hành 100%',price:499000,old:799000},
 {id:'AZ005',cat:'rank',emoji:'🏆',banner:'ACC THÁCH ĐẤU',cls:'b3',title:'Acc Thách Đấu - Full Tướng',meta:'Rank: Thách Đấu · Skin: 260<br>Trắng thông tin · Bảo hành 100%',price:1299000,old:1999000},
 ...TUI_MU,
 {id:'AZ003',cat:'log',emoji:'🛡️',banner:'LOG NHIỀU SKIN',cls:'b3',title:'Log 112 Tướng - 210 Skin',meta:'Rank: Tinh Anh · Ngọc 90<br>Trắng thông tin · Bảo hành 100%',price:349000,old:599000},
 {id:'AZ007',cat:'log',emoji:'🔥',banner:'LOG SIÊU PHẨM',cls:'b1',title:'Log 105 Tướng - 178 Skin',meta:'Rank: Cao Thủ · Ngọc 90<br>Trắng thông tin · Bảo hành 100%',price:429000,old:699000},
 {id:'AZ004',cat:'kep',emoji:'💎',banner:'ACC KẸP SKIN',cls:'b4',title:'Acc Reg Kẹp 86 Skin Giá Rẻ',meta:'Rank: Kim Cương · Skin SS x4<br>Trắng thông tin · Giao tự động',price:149000,old:299000},
 {id:'AZ008',cat:'kep',emoji:'⭐',banner:'ACC KẸP GIÁ RẺ',cls:'b2',title:'Acc Kẹp 64 Skin - Rank Tốt',meta:'Rank: Bạch Kim · Skin S x9<br>Trắng thông tin · Giao tự động',price:99000,old:199000},
];
const empty=document.getElementById('emptyMsg'),search=document.getElementById('searchInput'),toast=document.getElementById('toast');
const fmt=n=>n.toLocaleString('vi-VN')+'đ';
const card=a=>`<article class="acc-card">
  <div class="acc-banner ${a.cls}"><span class="e">${a.emoji}</span><b>${a.banner}</b></div>
  <div class="acc-body"><h3>#${a.id} · ${a.title}</h3><p class="acc-meta">${a.meta}</p>
  <div class="acc-foot"><span class="price"><s>${fmt(a.old)}</s>${fmt(a.price)}</span>
  <button class="btn-buy" data-buy="${a.id}">MUA NGAY</button></div></div></article>`;
let activeCat='all';
function render(){
 const q=search.value.trim().toLowerCase();
 let total=0;
 document.querySelectorAll('[data-grid]').forEach(grid=>{
  const cat=grid.dataset.grid;
  const list=(activeCat!=='all'&&cat!==activeCat)?[]:ACCS.filter(a=>a.cat===cat&&(!q||(a.id+' '+a.title+' '+a.meta).toLowerCase().includes(q)));
  grid.innerHTML=list.map(card).join('');
  total+=list.length;
  const room=grid.closest('.room');
  room.hidden=list.length===0;
  const badge=room.querySelector('[data-count]');
  if(badge)badge.textContent='Còn '+list.length+(cat==='tuimu'?' túi':' acc');
 });
 empty.hidden=total>0;
}
function showRoom(cat,scroll=true){
 activeCat=cat;
 document.querySelectorAll('.chip[data-room]').forEach(c=>c.classList.toggle('active',c.dataset.room===cat));
 render();
 if(scroll){
  const el=cat==='all'?document.getElementById('acc'):document.getElementById('room-'+cat);
  if(el)setTimeout(()=>el.scrollIntoView({behavior:'smooth'}),30);
 }
}
document.querySelectorAll('[data-room]').forEach(b=>b.addEventListener('click',e=>{
 e.preventDefault();
 showRoom(b.dataset.room);
 history.replaceState(null,'',b.getAttribute('href'));
}));
document.querySelectorAll('.cat-card[data-cat]').forEach(cardEl=>cardEl.addEventListener('click',e=>{
 if(e.target.closest('a'))return;
 showRoom(cardEl.dataset.cat);
 history.replaceState(null,'','#room-'+cardEl.dataset.cat);
}));
search.addEventListener('input',render);
document.querySelector('main').addEventListener('click',e=>{
 const btn=e.target.closest('[data-buy]');if(!btn)return;
 toast.textContent='Acc #'+btn.dataset.buy+' — đăng nhập để mua nhé!';
 toast.hidden=false;setTimeout(()=>toast.hidden=true,2600);
});
const hashCat=location.hash.replace('#room-','');
if(['rank','tuimu','log','kep'].includes(hashCat))showRoom(hashCat,false);else render();
