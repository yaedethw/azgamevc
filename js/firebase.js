// Firebase AZGAMEVC — config công khai của web app (project azgamevc).
// Bảo mật nằm ở Firebase Authentication + Realtime Database Rules, không ở config này.
const firebaseConfig = {
  apiKey: "AIzaSyDMhB6ByAyYPCPJiyIIJ329OTZVQZN4Hq4",
  authDomain: "azgamevc.firebaseapp.com",
  databaseURL: "https://azgamevc-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "azgamevc",
  storageBucket: "azgamevc.firebasestorage.app",
  messagingSenderId: "28664165025",
  appId: "1:28664165025:web:06cdbd3aa0b3e343be76e0"
};
firebase.initializeApp(firebaseConfig);
const azAuth = firebase.auth();
const azDb = firebase.database();

// Cập nhật viên Khách / tên + số dư trên thanh trên theo trạng thái đăng nhập.
function azRenderGuest(user, profile) {
  document.querySelectorAll('.guest').forEach((el) => {
    const name = el.querySelector('b');
    const bal = el.querySelector('small');
    if (user) {
      name.textContent = (profile && (profile.displayName || profile.username)) || user.displayName || user.email;
      bal.textContent = ((profile && profile.balance) || 0).toLocaleString('vi-VN') + ' đ';
      el.title = 'Đã đăng nhập — bấm để đăng xuất';
    } else {
      name.textContent = 'Khách';
      bal.textContent = '0 đ';
      el.title = 'Đăng nhập / Đăng ký';
    }
  });
}
azAuth.onAuthStateChanged((user) => {
  window.azUser = user || null;
  if (!user) { window.azProfile = null; azRenderGuest(null); return; }
  azDb.ref('users/' + user.uid).on('value', (snap) => {
    window.azProfile = snap.val() || null;
    azRenderGuest(user, window.azProfile);
  }, () => azRenderGuest(user, null));
});
// Bấm viên tên khi đã đăng nhập = mở popup đăng xuất chỉnh chu của AZGAMEVC
// (không dùng confirm mặc định của trình duyệt; trang đăng nhập thì để yên cho form).
let azLogoutOverlay = null;
let azLogoutLastFocus = null;
function azCloseLogoutPopup() {
  if (!azLogoutOverlay) return;
  const overlay = azLogoutOverlay;
  azLogoutOverlay = null;
  overlay.classList.remove('show');
  document.removeEventListener('keydown', azLogoutKeydown, true);
  setTimeout(() => overlay.remove(), 220);
  if (azLogoutLastFocus && document.contains(azLogoutLastFocus)) azLogoutLastFocus.focus();
}
function azLogoutKeydown(e) {
  if (e.key === 'Escape') { e.preventDefault(); azCloseLogoutPopup(); }
  if (e.key === 'Tab' && azLogoutOverlay) {
    const buttons = [...azLogoutOverlay.querySelectorAll('button:not([disabled])')];
    if (!buttons.length) return;
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
}
function azOpenLogoutPopup() {
  if (azLogoutOverlay || !window.azUser) return;
  azLogoutLastFocus = document.activeElement;
  const username = (window.azProfile && (window.azProfile.displayName || window.azProfile.username)) || window.azUser.displayName || window.azUser.email || 'bạn';
  const overlay = document.createElement('div');
  overlay.className = 'az-logout-overlay';
  overlay.innerHTML = `
    <div class="az-logout-card" role="dialog" aria-modal="true" aria-labelledby="az-logout-title" aria-describedby="az-logout-desc">
      <div class="az-logout-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>
      </div>
      <h2 id="az-logout-title">Đăng xuất khỏi AZGAMEVC?</h2>
      <p id="az-logout-desc">Bạn đang đăng nhập bằng tài khoản <b></b>.<br>Số dư và lịch sử mua vẫn được giữ nguyên khi đăng nhập lại.</p>
      <div class="az-logout-error" role="alert"></div>
      <div class="az-logout-actions">
        <button type="button" class="az-logout-btn az-logout-stay">Ở lại</button>
        <button type="button" class="az-logout-btn az-logout-go">Đăng xuất</button>
      </div>
    </div>`;
  overlay.querySelector('#az-logout-desc b').textContent = username;
  document.body.appendChild(overlay);
  azLogoutOverlay = overlay;
  const stayBtn = overlay.querySelector('.az-logout-stay');
  const goBtn = overlay.querySelector('.az-logout-go');
  const errorBox = overlay.querySelector('.az-logout-error');
  stayBtn.addEventListener('click', azCloseLogoutPopup);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) azCloseLogoutPopup(); });
  document.addEventListener('keydown', azLogoutKeydown, true);
  goBtn.addEventListener('click', () => {
    stayBtn.disabled = true;
    goBtn.disabled = true;
    goBtn.textContent = 'Đang đăng xuất…';
    errorBox.classList.remove('show');
    azAuth.signOut()
      .then(() => { location.href = 'index.html'; })
      .catch(() => {
        stayBtn.disabled = false;
        goBtn.disabled = false;
        goBtn.textContent = 'Đăng xuất';
        errorBox.textContent = 'Chưa đăng xuất được, bạn thử lại giúp mình nhé.';
        errorBox.classList.add('show');
      });
  });
  requestAnimationFrame(() => {
    overlay.classList.add('show');
    stayBtn.focus();
  });
}
document.addEventListener('click', (e) => {
  const pill = e.target.closest('.guest');
  if (!pill || !window.azUser) return;
  if (location.pathname.endsWith('dang-nhap.html')) return;
  e.preventDefault();
  azOpenLogoutPopup();
});
