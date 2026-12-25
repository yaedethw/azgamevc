// Đăng nhập / đăng ký AZGAMEVC — giao diện + kiểm tra dữ liệu phía trình duyệt.
// Nối Firebase Auth sau: thay phần submit bằng đăng nhập/đăng ký thật.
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

$('#loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = $('#loginId').value.trim();
  const pw = $('#loginPassword').value;
  let ok = setError('loginIdError', id ? '' : 'Bạn nhập tên đăng nhập hoặc email nhé.');
  ok = setError('loginPasswordError', pw ? '' : 'Bạn nhập mật khẩu nhé.') && ok;
  if (!ok) return;
  showToast('Đăng nhập sẽ nối Firebase ở bước sau bạn nhé.');
});

$('#registerForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const user = $('#regUsername').value.trim();
  const email = $('#regEmail').value.trim();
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
  showToast('Đăng ký sẽ nối Firebase ở bước sau bạn nhé.');
});

$('#forgotLink').addEventListener('click', (e) => {
  e.preventDefault();
  showToast('Quên mật khẩu: nhắn Zalo hỗ trợ 24/7 bạn nhé.');
});
