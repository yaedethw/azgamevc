// Admin nạp acc túi mù 1K từ file txt dán/chọn vào trang.
// Định dạng mỗi dòng: tài khoản | mật khẩu. Dòng i -> túi K(i), đủ 1000 dòng K001-K1000.
// Chỉ tài khoản admin mới ghi được (Firebase Rules chặn phía server).
const ADMIN_EMAIL='trhuyvan270809@gmail.com';
const state=document.getElementById('adminState'),btn=document.getElementById('btnImport'),
 msg=document.getElementById('importMsg'),list=document.getElementById('credList'),
 dl=document.getElementById('btnDownload'),fileInput=document.getElementById('credFile'),
 fileInfo=document.getElementById('fileInfo');
let isAdmin=false,resultRows=[];

function parseCreds(text){
 const lines=text.replace(/\r\n?/g,'\n').split('\n');
 while(lines.length&&lines[lines.length-1].trim()==='')lines.pop();
 const rows=[],errors=[],seen=new Set();
 lines.forEach((line,idx)=>{
  const raw=line.trim();
  if(!raw){errors.push('dòng '+(idx+1)+' trống');return;}
  const parts=raw.split('|').map(x=>x.trim());
  let account='',password='';
  if(parts.length===2){[account,password]=parts;}
  else if(parts.length===3&&/^K\d{3,4}$/i.test(parts[0])){account=parts[1];password=parts[2];}
  else{errors.push('dòng '+(idx+1)+' sai dạng');return;}
  if(!account||!password){errors.push('dòng '+(idx+1)+' thiếu tài khoản/mật khẩu');return;}
  if(seen.has(account)){errors.push('dòng '+(idx+1)+' trùng tài khoản');return;}
  seen.add(account);rows.push({account,password});
 });
 return {rows,errors,total:lines.length};
}
function refresh(){
 const {rows,errors,total}=parseCreds(list.value);
 const valid=total===1000&&rows.length===1000&&errors.length===0;
 if(!list.value.trim())fileInfo.textContent='Chưa chọn/dán file. Cần đúng 1000 dòng.';
 else if(valid)fileInfo.textContent='✅ Đúng file: 1000/1000 dòng hợp lệ, sẵn sàng nạp K001–K1000.';
 else fileInfo.textContent='⚠️ Đang có '+total+' dòng, hợp lệ '+rows.length+'/1000'+(errors.length?'. Lỗi: '+errors.slice(0,5).join(', '):'')+'. Cần đúng 1000 dòng.';
 btn.disabled=!(isAdmin&&valid);
 return valid?rows:null;
}
list.addEventListener('input',refresh);
fileInput.addEventListener('change',async()=>{
 const file=fileInput.files&&fileInput.files[0];
 if(!file)return;
 try{
  list.value=await file.text();
  refresh();
  if(parseCreds(list.value).rows.length===1000)fileInfo.textContent='✅ Đã đọc file '+file.name+': đúng 1000/1000 dòng, sẵn sàng nạp K001–K1000.';
 }catch(err){
  console.error(err);fileInfo.textContent='⚠️ Không đọc được file, bạn dán nội dung vào ô dưới nhé.';
 }
});
azAuth.onAuthStateChanged(user=>{
 if(!user){isAdmin=false;state.innerHTML='Chưa đăng nhập. <a href="dang-nhap.html">Đăng nhập admin</a> rồi quay lại trang này.';refresh();return;}
 if(user.email!==ADMIN_EMAIL){isAdmin=false;state.textContent='Tài khoản '+user.email+' không phải admin, không nạp được.';refresh();return;}
 isAdmin=true;state.textContent='✅ Đã đăng nhập admin: '+user.email;refresh();
});
btn.onclick=async()=>{
 const rows=refresh();
 if(!rows)return;
 btn.disabled=true;btn.textContent='ĐANG NẠP...';msg.textContent='';
 try{
  const status=(await azDb.ref('tuiMu1kStatus').once('value')).val()||{};
  const updates={};resultRows=[];let added=0,skippedSold=0;
  rows.forEach((row,idx)=>{
   const bag='K'+String(idx+1).padStart(3,'0');
   if(status[bag]&&status[bag].sold===true){skippedSold++;return;}
   updates['tuiMu1kSecrets/'+bag]={account:row.account,password:row.password};
   if(!status[bag])updates['tuiMu1kStatus/'+bag]={sold:false};
   resultRows.push(bag+' | '+row.account+' | '+row.password);added++;
  });
  const keys=Object.keys(updates);
  for(let s=0;s<keys.length;s+=200){
   const batch={};keys.slice(s,s+200).forEach(k=>batch[k]=updates[k]);
   await azDb.ref().update(batch);
   msg.textContent='Đang nạp đúng file... '+Math.min(s+200,keys.length)+'/'+keys.length+' mục';
  }
  msg.textContent='✅ Đã nạp đúng '+added+' acc trong file vào K001–K1000'+(skippedSold?', bỏ qua '+skippedSold+' túi đã bán (không ghi đè)':'')+'.';
  dl.hidden=!resultRows.length;
 }catch(err){
  console.error(err);
  msg.textContent='⚠️ Nạp chưa được: kiểm tra đã dán Rules mới trong Firebase chưa nhé.';
 }
 btn.textContent='NẠP ĐÚNG 1000 ACC TRONG FILE';refresh();
};
dl.onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([resultRows.join('\n')],{type:'text/plain'}));
 a.download='azgamevc-tui-mu-1k-K001-K1000.txt';a.click();URL.revokeObjectURL(a.href);
};
refresh();
