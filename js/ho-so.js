// Hồ sơ AZGAMEVC — tên đại diện, Gmail, SĐT, đổi mật khẩu (Firebase thật).
const $ = (s) => document.querySelector(s);
const toast = $('#toast');
let toastTimer;
let currentUser = null;
let currentProfile = null;
let profileLoadedFor = null;

function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3400);
}
function setError(id, msg) {
  document.getElementById(id).textContent = msg || '';
  return !msg;
}
function setMsg(id, msg, ok) {
  const el = document.getElementById(id);
  el.textContent = msg || '';
  el.className = 'profile-msg ' + (msg ? (ok ? 'ok' : 'err') : '');
}
function money(n) { return (Number(n) || 0).toLocaleString('vi-VN') + 'đ'; }
function initials(name) {
  const clean = String(name || 'A').trim();
  return (clean[0] || 'A').toUpperCase();
}
function formatDate(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('vi-VN');
}
function profileError(err, fallback) {
  const code = (err && err.code) || '';
  if (code.includes('wrong-password') || code.includes('invalid-credential'))
    return 'Mật khẩu hiện tại chưa đúng bạn nhé.';
  if (code.includes('weak-password')) return 'Mật khẩu mới yếu quá, bạn đặt từ 6 ký tự nhé.';
  if (code.includes('requires-recent-login'))
    return 'Bạn đăng xuất rồi đăng nhập lại, sau đó đổi mật khẩu giúp mình nhé.';
  if (code.includes('too-many-requests')) return 'Bạn thử nhiều lần quá, chờ ít phút rồi thử lại nhé.';
  if (code.includes('network')) return 'Mạng đang lỗi, bạn thử lại nhé.';
  if (code.includes('permission-denied') || code.includes('PERMISSION_DENIED'))
    return 'Chưa lưu được hồ sơ, bạn thử lại hoặc nhắn Zalo hỗ trợ nhé.';
  return fallback || 'Có lỗi xảy ra, bạn thử lại nhé.';
}

document.querySelectorAll('[data-eye]').forEach((b) =>
  b.addEventListener('click', () => {
    const input = document.getElementById(b.dataset.eye);
    input.type = input.type === 'password' ? 'text' : 'password';
    b.textContent = input.type === 'password' ? '👁️' : '🙈';
  }));

function renderProfile(user, profile) {
  currentUser = user;
  currentProfile = profile || {};
  const username = currentProfile.username || user.displayName || 'thành viên';
  const displayName = currentProfile.displayName || username;
  const email = user.email || currentProfile.email || '';
  const balance = currentProfile.balance || 0;

  $('#profileLoading').hidden = true;
  $('#profileLogin').hidden = true;
  $('#profileGrid').hidden = false;
  $('#profileAvatar').textContent = initials(displayName);
  $('#profileDisplayName').textContent = displayName;
  $('#profileUsername').textContent = '@' + username;
  $('#profileRole').textContent = email === 'trhuyvan270809@gmail.com'
    ? '👑 Admin AZGAMEVC' : 'Thành viên AZGAMEVC';
  $('#profileBalance').textContent = money(balance);
  $('#profileBalanceName').textContent = 'Tài khoản: ' + displayName;
  $('#sideBalance').textContent = money(balance);
  $('#sideCreated').textContent = formatDate(currentProfile.createdAt);

  // Chỉ điền form lần đầu cho mỗi tài khoản, tránh ghi đè chữ khách đang gõ
  // khi số dư thay đổi và Firebase gửi dữ liệu mới.
  if (profileLoadedFor !== user.uid) {
    profileLoadedFor = user.uid;
    $('#displayName').value = displayName;
    $('#username').value = username;
    $('#phone').value = currentProfile.phone || '';
    $('#email').value = email;
  }
  $('#emailVerified').hidden = !user.emailVerified;
}

azAuth.onAuthStateChanged((user) => {
  if (!user) {
    currentUser = null;
    currentProfile = null;
    profileLoadedFor = null;
    $('#profileLoading').hidden = true;
    $('#profileGrid').hidden = true;
    $('#profileLogin').hidden = false;
    $('#profileBalance').textContent = '0đ';
    $('#profileBalanceName').textContent = 'Bạn chưa đăng nhập';
    return;
  }
  azDb.ref('users/' + user.uid).on('value', (snap) => {
    renderProfile(user, snap.val() || {});
  }, () => renderProfile(user, {}));
});

$('#profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const displayName = $('#displayName').value.trim().replace(/\s+/g, ' ');
  const phoneRaw = $('#phone').value.trim();
  const phone = phoneRaw.replace(/[\s.-]/g, '');

  let ok = setError('displayNameError',
    displayName.length >= 2 && displayName.length <= 40
      ? '' : 'Tên đại diện từ 2 đến 40 ký tự nhé.');
  ok = setError('phoneError',
    !phone || /^0\d{9}$/.test(phone)
      ? '' : 'Số điện thoại gồm 10 số và bắt đầu bằng 0 nhé.') && ok;
  if (!ok) { setMsg('profileMsg', '', true); return; }

  const btn = $('#saveProfileBtn');
  btn.disabled = true;
  btn.textContent = 'ĐANG LƯU...';
  setMsg('profileMsg', '', true);
  try {
    await azDb.ref('users/' + currentUser.uid).update({
      displayName: displayName,
      phone: phone,
      updatedAt: firebase.database.ServerValue.TIMESTAMP
    });
    await currentUser.updateProfile({ displayName: displayName });
    $('#profileAvatar').textContent = initials(displayName);
    $('#profileDisplayName').textContent = displayName;
    $('#profileBalanceName').textContent = 'Tài khoản: ' + displayName;
    $('#phone').value = phone;
    setMsg('profileMsg', 'Đã lưu hồ sơ rồi bạn nhé.', true);
    showToast('Đã lưu hồ sơ AZGAMEVC rồi bạn nhé.');
  } catch (err) {
    setMsg('profileMsg', profileError(err, 'Chưa lưu được hồ sơ, bạn thử lại nhé.'), false);
  } finally {
    btn.disabled = false;
    btn.textContent = 'LƯU THAY ĐỔI';
  }
});

$('#passwordForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentUser) return;
  const currentPassword = $('#currentPassword').value;
  const newPassword = $('#newPassword').value;
  const newPassword2 = $('#newPassword2').value;

  let ok = setError('currentPasswordError',
    currentPassword ? '' : 'Bạn nhập mật khẩu hiện tại nhé.');
  ok = setError('newPasswordError',
    newPassword.length >= 6 ? '' : 'Mật khẩu mới từ 6 ký tự nhé.') && ok;
  if (ok && newPassword === currentPassword) {
    ok = setError('newPasswordError', 'Mật khẩu mới phải khác mật khẩu hiện tại nhé.');
  }
  ok = setError('newPassword2Error',
    newPassword === newPassword2 ? '' : 'Mật khẩu nhập lại chưa khớp.') && ok;
  if (!ok) { setMsg('passwordMsg', '', true); return; }

  const btn = $('#changePasswordBtn');
  btn.disabled = true;
  btn.textContent = 'ĐANG ĐỔI...';
  setMsg('passwordMsg', '', true);
  try {
    const credential = firebase.auth.EmailAuthProvider.credential(
      currentUser.email, currentPassword);
    await currentUser.reauthenticateWithCredential(credential);
    await currentUser.updatePassword(newPassword);
    $('#currentPassword').value = '';
    $('#newPassword').value = '';
    $('#newPassword2').value = '';
    setMsg('passwordMsg', 'Đã đổi mật khẩu rồi bạn nhé.', true);
    showToast('Đã đổi mật khẩu AZGAMEVC rồi bạn nhé.');
  } catch (err) {
    setMsg('passwordMsg', profileError(err, 'Chưa đổi được mật khẩu, bạn thử lại nhé.'), false);
  } finally {
    btn.disabled = false;
    btn.textContent = 'ĐỔI MẬT KHẨU';
  }
});
