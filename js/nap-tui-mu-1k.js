// Admin nạp acc túi mù: vlcmreg1k001..100, mật khẩu 10 ký tự ngẫu nhiên (chữ, số, ký tự).
// Chỉ tài khoản admin mới ghi được (Firebase Rules chặn phía server).
const ADMIN_EMAIL='trhuyvan270809@gmail.com';
const state=document.getElementById('adminState'),btn=document.getElementById('btnImport'),
 msg=document.getElementById('importMsg'),list=document.getElementById('credList'),
 dl=document.getElementById('btnDownload');
function randPass(){
 const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$%&*!?';
 const a=new Uint32Array(10);crypto.getRandomValues(a);
 return Array.from(a,x=>chars[x%chars.length]).join('');
}
azAuth.onAuthStateChanged(user=>{
 if(!user){state.innerHTML='Chưa đăng nhập. <a href="dang-nhap.html">Đăng nhập admin</a> rồi quay lại trang này.';btn.disabled=true;return;}
 if(user.email!==ADMIN_EMAIL){state.textContent='Tài khoản '+user.email+' không phải admin, không nạp được.';btn.disabled=true;return;}
 state.textContent='✅ Đã đăng nhập admin: '+user.email;btn.disabled=false;
});
btn.onclick=async()=>{
 btn.disabled=true;btn.textContent='ĐANG NẠP...';msg.textContent='';
 try{
  const status=(await azDb.ref('tuiMu1kStatus').once('value')).val()||{};
  const updates={},rows=[];let added=0,skipped=0;
  for(let i=1;i<=100;i++){
   const n=String(i).padStart(3,'0'),bag='K'+n;
   if(status[bag]){skipped++;continue;}
   const account='vlcmreg1k'+n,password=randPass();
   updates['tuiMu1kSecrets/'+bag]={account,password};
   updates['tuiMu1kStatus/'+bag]={sold:false};
   rows.push(bag+' | '+account+' | '+password);added++;
  }
  if(added)await azDb.ref().update(updates);
  list.value=rows.join('\n');
  msg.textContent='✅ Đã nạp '+added+' acc vào túi mù 1K'+(skipped?', bỏ qua '+skipped+' túi đã có acc/đã bán':'')+'. Tải danh sách về lưu lại nhé!';
  dl.hidden=!rows.length;
 }catch(err){
  console.error(err);
  msg.textContent='⚠️ Nạp chưa được: kiểm tra đã dán Rules mới trong Firebase chưa nhé.';
 }
 btn.disabled=false;btn.textContent='NẠP 100 ACC VÀO TÚI MÙ 1K';
};
dl.onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([list.value],{type:'text/plain'}));
 a.download='azgamevc-tui-mu-1k-tk-mk.txt';a.click();URL.revokeObjectURL(a.href);
};
