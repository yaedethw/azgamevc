// Reg Liên Quân: 100 acc REG001–REG100 — Billow Thiên Tướng Độ Ách, giá 399.000đ
const REGS=Array.from({length:100},(_,i)=>{
 const n=i+1;
 // SSS x1 là Billow Thiên Tướng Độ Ách; SS/S+/thông tin đẹp-xấu cố định theo acc để lọc được
 const sss=1, ss=(i*7)%6, splus=3+(i*11)%14, info=(i%10<6)?'dep':'xau';
 return {
  id:'REG'+String(n).padStart(3,'0'),
  banner:'BILLOW THIÊN TƯỚNG ĐỘ ÁCH',
  cls:'b-reg-billow',
  sss,ss,splus,info,
  title:'Acc Reg Billow Thiên Tướng Độ Ách',
  meta:'Skin: Billow Thiên Tướng Độ Ách<br>SSS x'+sss+' · SS x'+ss+' · S+ x'+splus+'<br>'+(info==='dep'?'✨ Thông tin đẹp':'⚠️ Thông tin xấu')+' · Giao tự động',
  price:399000, old:399000
 };
});
const grid=document.getElementById('regGrid'),
 empty=document.getElementById('emptyMsg'),search=document.getElementById('searchInput'),toast=document.getElementById('toast'),
 priceFilter=document.getElementById('priceFilter'),priceSort=document.getElementById('priceSort'),
 sssFilter=document.getElementById('sssFilter'),ssFilter=document.getElementById('ssFilter'),
 splusFilter=document.getElementById('splusFilter'),infoFilter=document.getElementById('infoFilter'),
 filterCount=document.getElementById('filterCount'),pagination=document.getElementById('pagination');
const PAGE_SIZE=20;let page=1;
const fmt=n=>n.toLocaleString('vi-VN')+'đ';
function render(){
 const q=search.value.trim().toLowerCase();
 const [pMin,pMax]=priceFilter.value==='all'?[0,Infinity]:priceFilter.value.split('-').map(Number);
 let list=REGS.filter(a=>a.price>=pMin&&a.price<pMax&&
  a.sss>=+sssFilter.value&&a.ss>=+ssFilter.value&&a.splus>=+splusFilter.value&&
  (infoFilter.value==='all'||a.info===infoFilter.value)&&
  (!q||(a.id+' '+a.title+' '+a.meta+' '+a.price+' '+(a.info==='dep'?'thông tin đẹp':'thông tin xấu')).toLowerCase().includes(q)));
 if(priceSort.value==='asc')list=[...list].sort((a,b)=>a.price-b.price);
 if(priceSort.value==='desc')list=[...list].sort((a,b)=>b.price-a.price);
 const totalPages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
 if(page>totalPages)page=totalPages;
 const pageList=list.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
 pagination.innerHTML=list.length?'<button data-page="prev" '+(page===1?'disabled':'')+'>← Trước</button>'+
  Array.from({length:totalPages},(_,i)=>'<button data-page="'+(i+1)+'" class="'+(i+1===page?'active':'')+'">'+(i+1)+'</button>').join('')+
  '<button data-page="next" '+(page===totalPages?'disabled':'')+'>Sau →</button>':'';
 grid.innerHTML=pageList.map(a=>`<article class="acc-card">
  <div class="acc-banner ${a.cls}"><b>${a.banner}</b></div>
  <div class="acc-body"><h3>#${a.id} · ${a.title}</h3><p class="acc-meta">${a.meta}</p>
  <div class="acc-foot"><span class="price">${a.old>a.price?`<s>${fmt(a.old)}</s>`:''}${fmt(a.price)}</span>
  <button class="btn-buy" data-buy="${a.id}">MUA NGAY</button></div></div></article>`).join('');
 filterCount.textContent='Hiện '+list.length+'/'+REGS.length+' acc';
 empty.hidden=list.length>0;
}
search.addEventListener('input',()=>{page=1;render();});
[priceFilter,priceSort,sssFilter,ssFilter,splusFilter,infoFilter].forEach(el=>el.addEventListener('change',()=>{page=1;render();}));
document.getElementById('clearFilters').addEventListener('click',()=>{
 search.value='';page=1;
 priceFilter.value='all';priceSort.value='default';
 sssFilter.value='0';ssFilter.value='0';splusFilter.value='0';infoFilter.value='all';
 render();
});
document.querySelector('main').addEventListener('click',e=>{
 const btn=e.target.closest('[data-buy]');if(!btn)return;
 toast.textContent='Acc #'+btn.dataset.buy+' — đăng nhập để mua nhé!';
 toast.hidden=false;setTimeout(()=>toast.hidden=true,2600);
});
pagination.addEventListener('click',e=>{
 const btn=e.target.closest('[data-page]');if(!btn||btn.disabled)return;
 page=btn.dataset.page==='prev'?page-1:btn.dataset.page==='next'?page+1:+btn.dataset.page;
 page=Math.max(1,page);
 render();
 document.querySelector('.filter-bar').scrollIntoView({behavior:'smooth',block:'start'});
});
render();
