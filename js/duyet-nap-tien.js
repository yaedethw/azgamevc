// Duyệt nạp tiền AZGAMEVC (Admin): ATM / ví ZaloPay / thẻ cào.
// Duyệt = khóa yêu cầu (pending -> processing) rồi cộng số dư bằng transaction
// kèm dấu creditedDeposits/<mã yêu cầu> trong hồ sơ khách nên không cộng trùng
// kể cả khi ấn lại / mạng lỗi giữa chừng.
(function () {
  var ADMIN = 'trhuyvan270809@gmail.com';
  var BONUS = [[2000000, 15], [1000000, 10], [500000, 5]];
  var state = document.getElementById('admState');
  var panel = document.getElementById('admPanel');
  var list = document.getElementById('admList');
  var stats = document.getElementById('admStats');
  var msg = document.getElementById('admMsg');
  var all = [], methodFilter = '';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return (Number(n) || 0).toLocaleString('vi-VN') + 'đ'; }
  function bonusPct(n) { for (var i = 0; i < BONUS.length; i++) if (n >= BONUS[i][0]) return BONUS[i][1]; return 0; }
  function suggestedCredit(r) {
    var amount = Number(r.amount) || 0;
    if (r.method === 'card') return amount; // thẻ cào cộng 100% mệnh giá
    return amount + Math.round(amount * bonusPct(amount) / 100);
  }
  function methodLabel(r) {
    if (r.method === 'bank') return '🏦 ATM · ' + (r.bank || 'MB Bank');
    if (r.method === 'wallet') return '👛 Ví ' + (r.wallet || 'ZaloPay');
    if (r.method === 'card') return '🎫 Thẻ cào ' + (r.telco || '');
    return r.method || 'Nạp tiền';
  }
  function statusLabel(s) { return { pending: '⏳ Chờ duyệt', processing: '🔧 Đang xử lý', approved: '✅ Đã duyệt', rejected: '❌ Đã từ chối' }[s] || s; }
  function showMsg(t, ok) { msg.hidden = false; msg.textContent = t; msg.className = 'adm-msg ' + (ok ? 'ok' : 'err'); }

  function detailRows(r) {
    var rows = [['Khách', r.username || '—'], ['Số tiền khách khai', fmt(r.amount)]];
    var credit = suggestedCredit(r);
    if (credit !== (Number(r.amount) || 0)) rows.push(['Khuyến mãi', '+' + fmt(credit - (Number(r.amount) || 0)) + ' (' + bonusPct(Number(r.amount) || 0) + '%)']);
    if (r.method === 'bank') rows.push(['Tài khoản nhận', (r.bank || 'MB Bank') + ' · ' + (r.bankAcc || '7727082009')]);
    if (r.method === 'wallet') rows.push(['Ví nhận', (r.wallet || 'ZaloPay') + ' · ' + (r.walletAcc || '0971347178')]);
    if (r.content) rows.push(['Nội dung chuyển', r.content]);
    if (r.method === 'card') {
      rows.push(['Nhà mạng', r.telco || '—']);
      rows.push(['Số seri', r.serial || (r.serialLast4 ? '••••' + r.serialLast4 : '—')]);
      rows.push(['Mã thẻ', r.pin ? '••••••••' : '(đã xóa sau xử lý)']);
    }
    if (r.status === 'approved') {
      rows.push(['Đã cộng', fmt(r.creditedAmount)]);
      if (r.balanceAfter != null) rows.push(['Số dư sau cộng', fmt(r.balanceAfter)]);
      if (r.approvedAt) rows.push(['Duyệt lúc', new Date(r.approvedAt).toLocaleString('vi-VN')]);
    }
    if (r.status === 'rejected' && r.rejectedAt) rows.push(['Từ chối lúc', new Date(r.rejectedAt).toLocaleString('vi-VN')]);
    if (r.adminNote) rows.push(['Ghi chú admin', r.adminNote]);
    rows.push(['Mã yêu cầu', r._id]);
    return rows.map(function (x) { return '<div><span>' + esc(x[0]) + ':</span> <b>' + esc(x[1]) + '</b></div>'; }).join('');
  }

  function render() {
    var q = document.getElementById('admSearch').value.trim().toLowerCase();
    var st = document.getElementById('admStatus').value;
    var counts = { pending: 0, pendingMoney: 0, approved: 0, approvedMoney: 0, rejected: 0 };
    all.forEach(function (r) {
      if (r.status === 'pending' || r.status === 'processing') { counts.pending++; counts.pendingMoney += suggestedCredit(r); }
      if (r.status === 'approved') { counts.approved++; counts.approvedMoney += Number(r.creditedAmount) || 0; }
      if (r.status === 'rejected') counts.rejected++;
    });
    stats.innerHTML =
      '<div class="adm-stat"><small>⏳ Chờ duyệt</small><b>' + counts.pending + '</b></div>' +
      '<div class="adm-stat"><small>💰 Tiền chờ cộng</small><b>' + fmt(counts.pendingMoney) + '</b></div>' +
      '<div class="adm-stat"><small>✅ Đã duyệt</small><b>' + counts.approved + '</b></div>' +
      '<div class="adm-stat"><small>💸 Đã cộng</small><b>' + fmt(counts.approvedMoney) + '</b></div>' +
      '<div class="adm-stat"><small>❌ Đã từ chối</small><b>' + counts.rejected + '</b></div>';

    var rows = all.filter(function (r) {
      if (methodFilter && r.method !== methodFilter) return false;
      if (st && r.status !== st) return false;
      if (q) {
        var hay = [r.username, r.content, r.serial, r.telco, r.bank, r.wallet, r._id].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    if (!rows.length) { list.innerHTML = '<div class="empty">Chưa có yêu cầu nạp nào khớp bộ lọc.</div>'; return; }
    list.innerHTML = rows.map(function (r) {
      var when = r.createdAt ? new Date(r.createdAt).toLocaleString('vi-VN') : '';
      var open = r.status === 'pending' || r.status === 'processing';
      return '<article class="req" data-i="' + all.indexOf(r) + '">' +
        '<div class="req-head"><b>' + esc(methodLabel(r)) + ' · ' + fmt(r.amount) + '</b>' +
        '<span class="badge2 st-' + esc(r.status) + '">' + esc(statusLabel(r.status)) + '</span></div>' +
        '<div class="req-time">' + esc(when) + '</div>' +
        '<div class="req-grid">' + detailRows(r) + '</div>' +
        '<div class="req-actions">' +
        (r.content ? '<button data-act="copy-content">📋 Copy nội dung</button>' : '') +
        (r.serial ? '<button data-act="copy-serial">📋 Copy seri</button>' : '') +
        (r.pin ? '<button data-act="show-pin">👁️ Hiện mã thẻ</button><button data-act="copy-pin">📋 Copy mã thẻ</button>' : '') +
        (open
          ? '<label class="credit-label">Cộng:</label><input class="req-credit" type="number" min="1" step="1000" value="' + suggestedCredit(r) + '">' +
            '<input class="req-note" placeholder="Ghi chú / lý do từ chối..." value="' + esc(r.adminNote || '') + '">' +
            '<button class="primary" data-act="approve">✅ Duyệt + cộng tiền</button>' +
            '<button class="danger" data-act="reject">❌ Từ chối</button>'
          : '') +
        '</div></article>';
    }).join('');
  }

  function copyText(t, label) {
    function done() { showMsg('✅ Đã copy ' + label + '.', true); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { prompt('Copy ' + label + ':', t); });
    else prompt('Copy ' + label + ':', t);
  }

  // Khóa yêu cầu để hai lần ấn / hai admin không xử lý trùng.
  function claim(r, nextStatus) {
    var ref = azDb.ref('depositRequests/' + r._uid + '/' + r._id);
    return ref.transaction(function (cur) {
      if (!cur) return cur;
      if (cur.status !== 'pending' && cur.status !== 'processing') return; // abort: đã xử lý
      cur.status = nextStatus;
      cur.updatedAt = Date.now();
      return cur;
    }).then(function (res) {
      if (!res.committed) throw new Error('already-processed');
      return res.snapshot.val();
    });
  }

  function approve(r, credit, note, btn) {
    var ref = azDb.ref('depositRequests/' + r._uid + '/' + r._id);
    return claim(r, 'processing').then(function () {
      // Cộng vào hồ sơ khách kèm dấu đã cộng mã này: ấn lại không cộng lần 2.
      var userRef = azDb.ref('users/' + r._uid);
      var already = false;
      return userRef.transaction(function (profile) {
        if (!profile) return profile;
        profile.creditedDeposits = profile.creditedDeposits || {};
        if (profile.creditedDeposits[r._id]) { already = true; return profile; }
        already = false;
        profile.balance = (Number(profile.balance) || 0) + credit;
        profile.creditedDeposits[r._id] = credit;
        return profile;
      }).then(function (res) {
        if (!res.committed) throw new Error('credit-aborted');
        var profile = res.snapshot.val() || {};
        var patch = {
          status: 'approved', creditedAmount: credit,
          balanceAfter: Number(profile.balance) || 0,
          approvedAt: Date.now(), updatedAt: Date.now(),
          adminNote: note || null,
          pin: null // xóa mã thẻ sau khi duyệt
        };
        if (r.serial) patch.serialLast4 = String(r.serial).slice(-4);
        if (r.serial) patch.serial = null;
        return ref.update(patch).then(function () {
          showMsg('✅ Đã duyệt ' + methodLabel(r) + ' cho ' + (r.username || 'khách') + ': cộng ' + fmt(credit) +
            (already ? ' (đã cộng từ lần trước, không cộng trùng)' : '') + ', số dư sau cộng ' + fmt(profile.balance) + '.', true);
        });
      });
    }).catch(function (err) {
      btn.disabled = false;
      if (err && err.message === 'already-processed') showMsg('Yêu cầu này đã được xử lý rồi, tải lại trang để xem trạng thái mới nhé.', false);
      else showMsg('Duyệt chưa được — kiểm tra đã dán Rules mới trong Firebase chưa rồi ấn duyệt lại (hệ thống không cộng trùng).', false);
    });
  }

  function reject(r, note, btn) {
    var ref = azDb.ref('depositRequests/' + r._uid + '/' + r._id);
    return claim(r, 'processing').then(function () {
      var patch = {
        status: 'rejected', rejectedAt: Date.now(), updatedAt: Date.now(),
        adminNote: note || null, pin: null
      };
      if (r.serial) { patch.serialLast4 = String(r.serial).slice(-4); patch.serial = null; }
      return ref.update(patch).then(function () {
        showMsg('❌ Đã từ chối yêu cầu nạp của ' + (r.username || 'khách') + ', không cộng tiền.', true);
      });
    }).catch(function (err) {
      btn.disabled = false;
      if (err && err.message === 'already-processed') showMsg('Yêu cầu này đã được xử lý rồi, tải lại trang để xem trạng thái mới nhé.', false);
      else showMsg('Từ chối chưa được — kiểm tra đã dán Rules mới trong Firebase chưa nhé.', false);
    });
  }

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var card = btn.closest('.req');
    var r = all[Number(card.dataset.i)];
    if (!r) return;
    var act = btn.dataset.act;
    if (act === 'copy-content') return copyText(r.content, 'nội dung chuyển khoản');
    if (act === 'copy-serial') return copyText(r.serial, 'số seri');
    if (act === 'copy-pin') return copyText(r.pin, 'mã thẻ');
    if (act === 'show-pin') { alert('Mã thẻ: ' + r.pin); return; }
    var note = (card.querySelector('.req-note') || {}).value || '';
    note = note.trim();
    if (act === 'approve') {
      var credit = Math.floor(Number((card.querySelector('.req-credit') || {}).value));
      if (!(credit > 0)) { showMsg('Số tiền cộng phải lớn hơn 0 nhé.', false); return; }
      var check = r.method === 'card'
        ? 'Đã kiểm tra thẻ ' + (r.telco || '') + ' ' + fmt(r.amount) + ' dùng được chưa?'
        : 'Đã thấy tiền ' + methodLabel(r) + ' ' + fmt(r.amount) + ' vào tài khoản/ví chưa?';
      if (!confirm(check + '\nDuyệt và cộng ' + fmt(credit) + ' vào số dư của ' + (r.username || 'khách') + '?')) return;
      btn.disabled = true; btn.textContent = 'Đang duyệt...';
      approve(r, credit, note, btn);
    }
    if (act === 'reject') {
      if (!confirm('Từ chối yêu cầu nạp ' + fmt(r.amount) + ' của ' + (r.username || 'khách') + '? Không cộng tiền.')) return;
      btn.disabled = true; btn.textContent = 'Đang từ chối...';
      reject(r, note, btn);
    }
  });

  document.querySelectorAll('.adm-chip').forEach(function (b) {
    b.addEventListener('click', function () {
      methodFilter = b.dataset.method;
      document.querySelectorAll('.adm-chip').forEach(function (x) { x.classList.toggle('active', x === b); });
      render();
    });
  });
  document.getElementById('admStatus').addEventListener('change', render);
  document.getElementById('admSearch').addEventListener('input', render);

  azAuth.onAuthStateChanged(function (user) {
    if (!user) {
      panel.hidden = true;
      state.innerHTML = 'Bạn chưa đăng nhập. <a href="dang-nhap.html">Đăng nhập bằng tài khoản admin</a> rồi quay lại trang này nhé.';
      return;
    }
    if ((user.email || '').toLowerCase() !== ADMIN) {
      panel.hidden = true;
      state.innerHTML = 'Tài khoản <b>' + esc(user.email) + '</b> không phải admin nên không duyệt nạp được. Đăng xuất rồi đăng nhập bằng tài khoản admin nhé.';
      return;
    }
    state.innerHTML = '✅ Đã đăng nhập admin: <b>' + esc(user.email) + '</b> — yêu cầu nạp ATM/ví/thẻ cào mới hiện ngay tại đây.';
    panel.hidden = false;
    azDb.ref('depositRequests').on('value', function (snap) {
      all = [];
      var data = snap.val() || {};
      Object.keys(data).forEach(function (uid) {
        Object.keys(data[uid] || {}).forEach(function (id) {
          var r = data[uid][id] || {};
          r._uid = uid; r._id = id;
          if (!r.status) r.status = 'pending';
          all.push(r);
        });
      });
      all.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
      render();
    }, function () {
      panel.hidden = true;
      state.innerHTML = '⚠️ Chưa đọc được yêu cầu nạp — bạn dán <b>Rules mới</b> trong Firebase (Realtime Database → Rules → Publish) rồi tải lại trang nhé.';
    });
  });
})();
