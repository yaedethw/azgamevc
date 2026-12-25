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
      name.textContent = (profile && profile.username) || user.displayName || user.email;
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
// Bấm viên tên khi đã đăng nhập = đăng xuất (trang đăng nhập thì để yên cho form).
document.addEventListener('click', (e) => {
  const pill = e.target.closest('.guest');
  if (!pill || !window.azUser) return;
  if (location.pathname.endsWith('dang-nhap.html')) return;
  e.preventDefault();
  if (confirm('Đăng xuất khỏi AZGAMEVC?')) {
    azAuth.signOut().then(() => location.href = 'index.html');
  }
});
