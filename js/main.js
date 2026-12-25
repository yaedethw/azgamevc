// Sảnh azgamevc: mỗi danh mục là trang riêng
// Acc Rank ở acc-rank.html · Túi Mù 49k ở tui-mu.html · Túi Mù 1k ở tui-mu-1k.html · Reg Liên Quân ở reg-lien-quan.html
const CAT_PAGES={rank:'acc-rank.html',tuimu:'tui-mu.html',tuimu1k:'tui-mu-1k.html',reg:'reg-lien-quan.html'};
document.querySelectorAll('.cat-card[data-cat]').forEach(cardEl=>cardEl.addEventListener('click',e=>{
 if(e.target.closest('a'))return;
 const page=CAT_PAGES[cardEl.dataset.cat];
 if(page)location.href=page;
}));
