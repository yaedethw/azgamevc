// Trang Nạp tiền AZGAMEVC.
const PAY_INFO = {
  bankName: 'MB Bank',
  bankCode: '970422', // mã VietQR của MB Bank
  bankAcc: '7727082009',
  bankOwner: 'TRAN VAN HUY',
  walletName: 'ZaloPay',
  walletCode: '971101', // mã VietQR của ZaloPay
  walletAcc: '0971347178',
  walletOwner: 'TRAN VAN HUY'
};
// Khuyến mãi nạp: từ mốc tiền -> % cộng thêm
const BONUS = [[2000000, 15], [1000000, 10], [500000, 5]];

let method = 'bank';
let amount = 50000;
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';

function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => t.hidden = true, 3400);
}
function bonusPct(n) { for (const [m, p] of BONUS) if (n >= m) return p; return 0; }
function username() {
  return (window.azProfile && window.azProfile.username) ||
    (window.azUser && (window.azUser.displayName || window.azUser.email.split('@')[0])) || '';
}
function render() {
  $('payBank').hidden = method !== 'bank';
  $('payWallet').hidden = method !== 'wallet';
  $('cardForm').hidden = method !== 'card';
  $('bankName').textContent = PAY_INFO.bankName || 'Đang cập nhật';
  $('bankAcc').textContent = PAY_INFO.bankAcc || 'Đang cập nhật';
  $('bankOwner').textContent = PAY_INFO.bankOwner || 'Đang cập nhật';
  $('walletName').textContent = PAY_INFO.walletName || 'Đang cập nhật';
  $('walletAcc').textContent = PAY_INFO.walletAcc || 'Đang cập nhật';
  $('walletOwner').textContent = PAY_INFO.walletOwner || 'Đang cập nhật';
  const shown = method === 'card' ? Number($('cardValue').value) : amount;
  $('payAmount').textContent = fmt(shown);
  const u = username();
  $('payContent').textContent = u ? 'AZGAMEVC ' + u.toUpperCase() : 'AZGAMEVC + tên tài khoản';
  // QR VietQR tự đổi theo số tiền + nội dung chuyển khoản.
  const qr = $('bankQr');
  if (qr) {
    const info = u ? 'AZGAMEVC ' + u.toUpperCase() : 'AZGAMEVC';
    const src = 'https://img.vietqr.io/image/' + PAY_INFO.bankCode + '-' + PAY_INFO.bankAcc +
      '-compact2.png?amount=' + encodeURIComponent(shown) +
      '&addInfo=' + encodeURIComponent(info) +
      '&accountName=' + encodeURIComponent(PAY_INFO.bankOwner);
    if (qr.dataset.src !== src) { qr.dataset.src = src; qr.src = src; }
  }
  // QR ví ZaloPay cũng tự đổi theo số tiền + nội dung chuyển khoản.
  const walletQr = $('walletQr');
  if (walletQr) {
    const info = u ? 'AZGAMEVC ' + u.toUpperCase() : 'AZGAMEVC';
    const src = 'https://img.vietqr.io/image/' + PAY_INFO.walletCode + '-' + PAY_INFO.walletAcc +
      '-compact2.png?amount=' + encodeURIComponent(shown) +
      '&addInfo=' + encodeURIComponent(info) +
      '&accountName=' + encodeURIComponent(PAY_INFO.walletOwner);
    if (walletQr.dataset.src !== src) { walletQr.dataset.src = src; walletQr.src = src; }
  }
  const pct = bonusPct(shown);
  $('bonusLine').textContent = pct
    ? '🎁 Nạp ' + fmt(shown) + ' được tặng thêm ' + pct + '% = +' + fmt(Math.round(shown * pct / 100)) + ', tổng nhận ' + fmt(shown + Math.round(shown * pct / 100)) + '.'
    : '🎁 Nạp từ 500.000đ được tặng thêm 5% · 1.000.000đ +10% · 2.000.000đ +15%.';
  $('napSubmit').textContent = method === 'card' ? 'NẠP THẺ NGAY' : 'TÔI ĐÃ CHUYỂN KHOẢN';
  const bal = (window.azProfile && window.azProfile.balance) || 0;
  $('napBalance').textContent = fmt(bal);
  $('napUser').textContent = u ? 'Tài khoản: ' + u : 'Chưa đăng nhập — đăng nhập để nạp';
}
document.querySelectorAll('#methodGrid .method').forEach((b) => b.onclick = () => {
  document.querySelectorAll('#methodGrid .method').forEach((x) => x.classList.remove('active'));
  b.classList.add('active'); method = b.dataset.method; render();
});
document.querySelectorAll('#amountGrid button').forEach((b) => b.onclick = () => {
  document.querySelectorAll('#amountGrid button').forEach((x) => x.classList.remove('active'));
  b.classList.add('active'); amount = Number(b.dataset.amount);
  $('customAmount').value = ''; render();
});
$('customAmount').oninput = (e) => {
  const v = Number(e.target.value);
  if (v > 0) {
    amount = v;
    document.querySelectorAll('#amountGrid button').forEach((x) => x.classList.remove('active'));
    render();
  }
};
$('cardValue').onchange = render;
document.querySelectorAll('.copy[data-copy]').forEach((b) => b.onclick = () => {
  const txt = $(b.dataset.copy).textContent.trim();
  if (!txt || txt === 'Đang cập nhật') return toast('Thông tin nhận tiền đang cập nhật, nhắn Zalo giúp shop nhé.');
  navigator.clipboard.writeText(txt).then(() => toast('Đã copy: ' + txt));
});
$('copyAmount').onclick = () => {
  const n = method === 'card' ? Number($('cardValue').value) : amount;
  navigator.clipboard.writeText(String(n)).then(() => toast('Đã copy số tiền ' + fmt(n)));
};

$('napSubmit').onclick = async () => {
  if (!window.azUser) { toast('Đăng nhập trước rồi nạp tiền nhé.'); setTimeout(() => location.href = 'dang-nhap.html', 900); return; }
  const req = {
    uid: window.azUser.uid, username: username(), method,
    amount: method === 'card' ? Number($('cardValue').value) : amount,
    status: 'pending', createdAt: Date.now()
  };
  if (method !== 'card' && req.amount < 10000) return toast('Số tiền nạp tối thiểu 10.000đ nhé.');
  if (method === 'card') {
    req.telco = $('cardTelco').value;
    req.serial = $('cardSerial').value.trim();
    req.pin = $('cardPin').value.trim();
    if (req.serial.length < 10 || req.pin.length < 10) return toast('Nhập đúng số seri và mã thẻ giúp shop nhé.');
  } else {
    req.content = $('payContent').textContent.trim();
    if (method === 'wallet') {
      req.wallet = PAY_INFO.walletName;
      req.walletAcc = PAY_INFO.walletAcc;
    } else if (method === 'bank') {
      req.bank = PAY_INFO.bankName;
      req.bankAcc = PAY_INFO.bankAcc;
    }
  }
  const btn = $('napSubmit'); btn.disabled = true; btn.textContent = 'ĐANG GỬI YÊU CẦU...';
  try {
    await azDb.ref('depositRequests/' + req.uid).push(req);
    toast('Đã gửi yêu cầu nạp ' + fmt(req.amount) + '. Admin kiểm tra và cộng tiền, xem ở Lịch sử giao dịch nhé.');
    if (method === 'card') { $('cardSerial').value = ''; $('cardPin').value = ''; }
  } catch (e) {
    toast('Chưa gửi được yêu cầu nạp. Nhắn Zalo kèm ảnh chuyển khoản để shop cộng tay nhé.');
  }
  btn.disabled = false; render();
};

// Cập nhật số dư + nội dung chuyển khoản khi trạng thái đăng nhập thay đổi.
setInterval(render, 1500);
render();
