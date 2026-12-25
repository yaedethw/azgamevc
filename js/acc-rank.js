// 89 acc rank — mỗi acc thông số tướng/skin/rank/giá riêng (sinh cố định, không đổi mỗi lần tải)
const RANKS=[
 {name:'Thách Đấu',emoji:'🏆',banner:'ACC THÁCH ĐẤU',cls:'b3',minHero:105,minSkin:210},
 {name:'Cao Thủ',emoji:'⚔️',banner:'ACC RANK CAO THỦ',cls:'b1',minHero:88,minSkin:130},
 {name:'Tinh Anh',emoji:'⭐',banner:'ACC TINH ANH',cls:'b2',minHero:76,minSkin:92},
 {name:'Kim Cương',emoji:'💎',banner:'ACC KIM CƯƠNG',cls:'b4',minHero:64,minSkin:58},
];
// PRNG cố định để thông số ổn định giữa các lần tải trang
let seed=20261225;
const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
const ri=(min,max)=>min+Math.floor(rnd()*(max-min+1));
const used=new Set();
const ACCS=Array.from({length:89},(_,i)=>{
 // Phân bổ rank: 9 Thách Đấu, 34 Cao Thủ, 27 Tinh Anh, 19 Kim Cương
 const r=RANKS[i<9?0:i<43?1:i<70?2:3];
 let heroes,skins,key;
 do{
  heroes=ri(r.minHero,124);
  skins=ri(r.minSkin,r.minSkin+115);
  key=heroes+'-'+skins;
 }while(used.has(key));
 used.add(key);
 const sss=ri(0,Math.max(1,Math.round(skins/55)));
 const ss=ri(2,Math.max(3,Math.round(skins/16)));
 const s=ri(5,Math.max(8,Math.round(skins/6)));
 const ngoc=[90,90,90,80,70][ri(0,4)];
 const star=r.name==='Cao Thủ'?' '+ri(1,68)+' sao':r.name==='Tinh Anh'?' '+ri(1,5):r.name==='Kim Cương'?' '+ri(1,5):'';
 // Giá theo tướng + skin + rank, làm tròn đuôi 9.000đ
 const base=heroes*1800+skins*2600+(r.name==='Thách Đấu'?420000:r.name==='Cao Thủ'?190000:r.name==='Tinh Anh'?70000:0);
 const price=Math.round(base/10000)*10000-1000;
 const old=Math.round(price*1.55/10000)*10000-1000;
 return{
  id:'RK'+String(i+1).padStart(3,'0'),rank:r.name,emoji:r.emoji,banner:r.banner,cls:r.cls,
  title:'Acc '+r.name+' - '+heroes+' Tướng · '+skins+' Skin',
  meta:'Rank: '+r.name+star+' · Tướng: '+heroes+' · Skin: '+skins+'<br>SSS x'+sss+' · SS x'+ss+' · S x'+s+' · Ngọc '+ngoc+'<br>Trắng thông tin · Bảo hành 100%',
  price,old
 };
});
const grid=document.getElementById('rankGrid'),empty=document.getElementById('emptyMsg'),
 search=document.getElementById('searchInput'),toast=document.getElementById('toast'),
 count=document.getElementById('rankCount');
const fmt=n=>n.toLocaleString('vi-VN')+'đ';
let activeRank='all';
function render(){
 const q=search.value.trim().toLowerCase();
 const list=ACCS.filter(a=>(activeRank==='all'||a.rank===activeRank)&&
  (!q||(a.id+' '+a.title+' '+a.meta.replace(/<br>/g,' ')).toLowerCase().includes(q)));
 grid.innerHTML=list.map(a=>`<article class="acc-card">
  <div class="acc-banner rank-cover"><img src="images/acc-rank/${a.id.toLowerCase()}.jpg?v=11" alt="Bìa ${a.title}" loading="lazy"></div>
  <div class="acc-body"><h3>#${a.id} · ${a.title}</h3><p class="acc-meta">${a.meta}</p>
  <div class="acc-foot"><span class="price"><s>${fmt(a.old)}</s>${fmt(a.price)}</span>
  <button class="btn-buy" data-buy="${a.id}">MUA NGAY</button></div></div></article>`).join('');
 count.textContent='Còn '+list.length+' acc';
 empty.hidden=list.length>0;
}
document.getElementById('rankChips').addEventListener('click',e=>{
 const btn=e.target.closest('[data-rank]');if(!btn)return;
 activeRank=btn.dataset.rank;
 document.querySelectorAll('[data-rank]').forEach(c=>c.classList.toggle('active',c===btn));
 render();
});
search.addEventListener('input',render);
grid.addEventListener('click',e=>{
 const btn=e.target.closest('[data-buy]');if(!btn)return;
 toast.textContent='Acc #'+btn.dataset.buy+' — đăng nhập để mua nhé!';
 toast.hidden=false;setTimeout(()=>toast.hidden=true,2600);
});
render();
