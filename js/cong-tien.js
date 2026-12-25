// Admin cộng tiền vào số dư tài khoản khách.
// Chỉ tài khoản admin mới ghi được (Firebase Rules chặn phía server).
const ADMIN_EMAIL='trhuyvan270809@gmail.com';
const state=document.getElementById('adminState'),btn=document.getElementById('btnTopup'),
 msg=document.getElementById('topupMsg'),userInput=document.getElementById('topupUser'),
 amountInput=document.getElementById('topupAmount');
const fmt=n=>Number(n||0).toLocaleString('vi-VN')+'đ';
let isAdmin=false,done=false;
function refreshBtn(){
 const amount=Number(amountInput.value);
 btn.textContent='CỘNG '+fmt(amount>0?amount:0).toUpperCase();
 btn.disabled=!isAdmin||done||!(amount>0)||!userInput.value.trim();
}
azAuth.onAuthStateChanged(user=>{
 if(!user){isAdmin=false;state.innerHTML='Chưa đăng nhập. <a href="dang-nhap.html">Đăng nhập admin</a> rồi quay lại trang này.';refreshBtn();return;}
 if(user.email!==ADMIN_EMAIL){isAdmin=false;state.textContent='Tài khoản '+user.email+' không phải admin, không cộng tiền được.';refreshBtn();return;}
 isAdmin=true;state.textContent='✅ Đã đăng nhập admin: '+user.email;refreshBtn();
});
userInput.oninput=amountInput.oninput=refreshBtn;
btn.onclick=async()=>{
 const username=userInput.value.trim().toLowerCase(),amount=Math.floor(Number(amountInput.value));
 if(!username||!(amount>0))return;
 if(!confirm('Cộng '+fmt(amount)+' vào tài khoản '+username+'?'))return;
 btn.disabled=true;btn.textContent='ĐANG CỘNG...';msg.textContent='';
 try{
  const nameSnap=await azDb.ref('usernames/'+username).once('value');
  const info=nameSnap.val();
  if(!info||!info.uid){msg.textContent='⚠️ Không thấy tài khoản '+username+'.';refreshBtn();return;}
  const balRef=azDb.ref('users/'+info.uid+'/balance');
  const before=(await balRef.once('value')).val()||0;
  const result=await balRef.transaction(current=>(current||0)+amount);
  if(!result.committed)throw new Error('transaction aborted');
  const after=result.snapshot.val()||0;
  done=true;
  msg.innerHTML='✅ Đã cộng <b>'+fmt(amount)+'</b> vào <b>'+username+'</b>.<br>Số dư trước: '+fmt(before)+'<br>Số dư sau: <b>'+fmt(after)+'</b>';
 }catch(err){
  console.error(err);
  msg.textContent='⚠️ Cộng chưa được: kiểm tra đã dán Rules mới (có quyền admin cộng tiền) trong Firebase chưa nhé.';
 }
 refreshBtn();
};
refreshBtn();
