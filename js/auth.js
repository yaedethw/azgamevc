// Đăng nhập / đăng ký AZGAMEVC — Firebase Authentication (Email/Password) thật.
// Đăng ký: tạo tài khoản Auth + hồ sơ users/<uid> (số dư 0) + usernames/<tên> để đăng nhập bằng tên.
const $ = (s) => document.querySelector(s);
const toast = $('#toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
}

function switchTab(which) {
  const login = which === 'login';
  $('#loginForm').hidden = !login;
  $('#registerForm').hidden = login;
  $('#tabLogin').classList.toggle('active', login);
  $('#tabRegister').classList.toggle('active', !login);
  $('#tabLogin').setAttribute('aria-selected', login);
  $('#tabRegister').setAttribute('aria-selected', !login);
}
$('#tabLogin').addEventListener('click', () => switchTab('login'));
$('#tabRegister').addEventListener('click', () => switchTab('register'));
document.querySelectorAll('[data-switch]').forEach((b) =>
  b.addEventListener('click', () => switchTab(b.dataset.switch)));
if (new URLSearchParams(location.search).get('tab') === 'register') switchTab('register');

document.querySelectorAll('[data-eye]').forEach((b) =>
  b.addEventListener('click', () => {
    const input = document.getElementById(b.dataset.eye);
    input.type = input.type === 'password' ? 'text' : 'password';
    b.textContent = input.type === 'password' ? '👁️' : '🙈';
  }));

function setError(id, msg) { document.getElementById(id).textContent = msg || ''; return !msg; }

function azError(err) {
  const code = (err && err.code) || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'Tên đăng nhập/email hoặc mật khẩu chưa đúng bạn nhé.';
  if (code.includes('email-already-in-use')) return 'Email này đã có tài khoản rồi, bạn đăng nhập nhé.';
  if (code.includes('weak-password')) return 'Mật khẩu yếu quá, bạn đặt từ 6 ký tự nhé.';
  if (code.includes('invalid-email')) return 'Email chưa đúng định dạng.';
  if (code.includes('too-many-requests')) return 'Bạn thử nhiều lần quá, chờ ít phút rồi thử lại nhé.';
  if (code.includes('network')) return 'Mạng đang lỗi, bạn thử lại nhé.';
  if (code.includes('operation-not-allowed')) return 'Đăng nhập email chưa được bật, bạn nhắn Zalo hỗ trợ nhé.';
  return 'Có lỗi xảy ra, bạn thử lại nhé.';
}
function setBusy(form, busy, label) {
  const btn = form.querySelector('.btn-auth');
  btn.disabled = busy;
  btn.textContent = busy ? 'ĐANG XỬ LÝ...' : label;
}

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = $('#loginId').value.trim();
  const pw = $('#loginPassword').value;
  let ok = setError('loginIdError', id ? '' : 'Bạn nhập tên đăng nhập hoặc email nhé.');
  ok = setError('loginPasswordError', pw ? '' : 'Bạn nhập mật khẩu nhé.') && ok;
  if (!ok) return;
  setBusy(e.target, true, 'ĐĂNG NHẬP');
  try {
    let email = id;
    if (!id.includes('@')) {
      const snap = await azDb.ref('usernames/' + id.toLowerCase()).once('value');
      const found = snap.val();
      if (!found || !found.email) throw { code: 'auth/user-not-found' };
      email = found.email;
    }
    await azAuth.setPersistence($('#remember').checked
      ? firebase.auth.Auth.Persistence.LOCAL
      : firebase.auth.Auth.Persistence.SESSION);
    await azAuth.signInWithEmailAndPassword(email, pw);
    showToast('Đăng nhập thành công, chào bạn quay lại AZGAMEVC!');
    setTimeout(() => { location.href = 'index.html'; }, 700);
  } catch (err) {
    setBusy(e.target, false, 'ĐĂNG NHẬP');
    showToast(azError(err));
  }
});

$('#registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = $('#regUsername').value.trim();
  const email = $('#regEmail').value.trim().toLowerCase();
  const pw = $('#regPassword').value;
  const pw2 = $('#regPassword2').value;
  let ok = setError('regUsernameError',
    /^[A-Za-z0-9_]{4,}$/.test(user) ? '' : 'Tên đăng nhập từ 4 ký tự, chỉ chữ, số hoặc gạch dưới.');
  ok = setError('regEmailError',
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Email chưa đúng định dạng.') && ok;
  ok = setError('regPasswordError', pw.length >= 6 ? '' : 'Mật khẩu từ 6 ký tự nhé.') && ok;
  ok = setError('regPassword2Error', pw === pw2 ? '' : 'Mật khẩu nhập lại chưa khớp.') && ok;
  ok = setError('agreeError', $('#agree').checked ? '' : 'Bạn tick đồng ý điều khoản nhé.') && ok;
  if (!ok) return;
  setBusy(e.target, true, 'TẠO TÀI KHOẢN');
  try {
    const taken = await azDb.ref('usernames/' + user.toLowerCase()).once('value').catch(() => null);
    if (taken && taken.exists()) {
      setBusy(e.target, false, 'TẠO TÀI KHOẢN');
      setError('regUsernameError', 'Tên đăng nhập này đã có người dùng, bạn chọn tên khác nhé.');
      return;
    }
    const cred = await azAuth.createUserWithEmailAndPassword(email, pw);
    await cred.user.updateProfile({ displayName: user });
    await azDb.ref('users/' + cred.user.uid).set({
      username: user, email: email, balance: 0,
      createdAt: firebase.database.ServerValue.TIMESTAMP
    });
    await azDb.ref('usernames/' + user.toLowerCase()).set({ uid: cred.user.uid, email: email });
    showToast('Tạo tài khoản thành công, chào mừng bạn đến AZGAMEVC!');
    setTimeout(() => { location.href = 'index.html'; }, 700);
  } catch (err) {
    setBusy(e.target, false, 'TẠO TÀI KHOẢN');
    showToast(azError(err));
  }
});

$('#forgotLink').addEventListener('click', async (e) => {
  e.preventDefault();
  const id = $('#loginId').value.trim();
  if (!id.includes('@')) {
    showToast('Bạn nhập email của tài khoản vào ô trên rồi bấm Quên mật khẩu nhé.');
    return;
  }
  try {
    await azAuth.sendPasswordResetEmail(id);
    showToast('Đã gửi link đặt lại mật khẩu vào email của bạn nhé.');
  } catch (err) { showToast(azError(err)); }
});
