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
 // Thông tin đẹp/xấu cố định theo acc (không dùng rnd để không xê dịch thông số/bìa đã ghép)
 const info=((i*37+heroes)%10<6)?'dep':'xau';
 return{
  id:'RK'+String(i+1).padStart(3,'0'),rank:r.name,emoji:r.emoji,banner:r.banner,cls:r.cls,
  heroes,skins,sss,ss,splus:s,info,
  title:'Acc '+r.name+' - '+heroes+' Tướng · '+skins+' Skin',
  meta:'Rank: '+r.name+star+' · Tướng: '+heroes+' · Skin: '+skins+'<br>SSS x'+sss+' · SS x'+ss+' · S+ x'+s+' · Ngọc '+ngoc+'<br>'+(info==='dep'?'✨ Thông tin đẹp':'⚠️ Thông tin xấu')+' · Bảo hành 100%',
  price,old
 };
});
const grid=document.getElementById('rankGrid'),empty=document.getElementById('emptyMsg'),
 search=document.getElementById('searchInput'),toast=document.getElementById('toast'),
 priceFilter=document.getElementById('priceFilter'),priceSort=document.getElementById('priceSort'),
 sssFilter=document.getElementById('sssFilter'),ssFilter=document.getElementById('ssFilter'),
 splusFilter=document.getElementById('splusFilter'),infoFilter=document.getElementById('infoFilter'),
 filterCount=document.getElementById('filterCount'),pagination=document.getElementById('pagination');
const PAGE_SIZE=20;let page=1;
const fmt=n=>n.toLocaleString('vi-VN')+'đ';
let activeRank='all';
function render(){
 const q=search.value.trim().toLowerCase();
 const [pMin,pMax]=priceFilter.value==='all'?[0,Infinity]:priceFilter.value.split('-').map(Number);
 let list=ACCS.filter(a=>(activeRank==='all'||a.rank===activeRank)&&
  a.price>=pMin&&a.price<pMax&&
  a.sss>=+sssFilter.value&&a.ss>=+ssFilter.value&&a.splus>=+splusFilter.value&&
  (infoFilter.value==='all'||a.info===infoFilter.value)&&
  (!q||(a.id+' '+a.title+' '+a.meta.replace(/<br>/g,' ')+' '+(a.info==='dep'?'thông tin đẹp':'thông tin xấu')).toLowerCase().includes(q)));
 if(priceSort.value==='asc')list=[...list].sort((a,b)=>a.price-b.price);
 if(priceSort.value==='desc')list=[...list].sort((a,b)=>b.price-a.price);
 filterCount.textContent='Hiện '+list.length+'/'+ACCS.length+' acc';
 const totalPages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
 if(page>totalPages)page=totalPages;
 const pageList=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
 pagination.innerHTML=list.length?'<button data-page="prev" '+(page===1?'disabled':'')+'>← Trước</button>'+
  Array.from({length:totalPages},(_,i)=>'<button data-page="'+(i+1)+'" class="'+(i+1===page?'active':'')+'">'+(i+1)+'</button>').join('')+
  '<button data-page="next" '+(page===totalPages?'disabled':'')+'>Sau →</button>':'';
 grid.innerHTML=pageList.map(a=>`<article class="acc-card">
  <div class="acc-banner rank-cover"><img src="images/acc-rank/${a.id.toLowerCase()}.jpg?v=11" alt="Bìa ${a.title}" loading="lazy"></div>
  <div class="acc-body"><h3>#${a.id} · ${a.title}</h3><p class="acc-meta">${a.meta}</p>
  <div class="acc-foot"><span class="price"><s>${fmt(a.old)}</s>${fmt(a.price)}</span>
  <button class="btn-buy" data-buy="${a.id}">MUA NGAY</button></div></div></article>`).join('');
 empty.hidden=list.length>0;
}
document.getElementById('rankChips').addEventListener('click',e=>{
 const btn=e.target.closest('[data-rank]');if(!btn)return;
 activeRank=btn.dataset.rank;page=1;
 document.querySelectorAll('[data-rank]').forEach(c=>c.classList.toggle('active',c===btn));
 render();
});
pagination.addEventListener('click',e=>{
 const btn=e.target.closest('[data-page]');if(!btn||btn.disabled)return;
 page=btn.dataset.page==='prev'?page-1:btn.dataset.page==='next'?page+1:+btn.dataset.page;
 page=Math.max(1,page);
 render();
 document.querySelector('.filter-bar').scrollIntoView({behavior:'smooth',block:'start'});
});
search.addEventListener('input',()=>{page=1;render();});
[priceFilter,priceSort,sssFilter,ssFilter,splusFilter,infoFilter].forEach(el=>el.addEventListener('change',()=>{page=1;render();}));
document.getElementById('clearFilters').addEventListener('click',()=>{
 search.value='';activeRank='all';page=1;
 document.querySelectorAll('[data-rank]').forEach(c=>c.classList.toggle('active',c.dataset.rank==='all'));
 priceFilter.value='all';priceSort.value='default';
 sssFilter.value='0';ssFilter.value='0';splusFilter.value='0';infoFilter.value='all';
 render();
});
grid.addEventListener('click',e=>{
 const btn=e.target.closest('[data-buy]');if(!btn)return;
 toast.textContent='Acc #'+btn.dataset.buy+' — đăng nhập để mua nhé!';
 toast.hidden=false;setTimeout(()=>toast.hidden=true,2600);
});
render();
