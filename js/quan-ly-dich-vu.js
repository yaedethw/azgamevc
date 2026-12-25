// Quản lý dịch vụ AZGAMEVC (Admin): xem/xử lý serviceRequests theo thời gian thực.
(function () {
  var ADMIN = 'trhuyvan270809@gmail.com';
  var state = document.getElementById('admState');
  var panel = document.getElementById('admPanel');
  var list = document.getElementById('admList');
  var stats = document.getElementById('admStats');
  var msg = document.getElementById('admMsg');
  var all = [], typeFilter = '';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(n) { return (Number(n) || 0).toLocaleString('vi-VN') + 'đ'; }
  function typeOf(r) {
    var s = String(r.service || '');
    if (s.indexOf('Cày thuê') >= 0) return 'cay-thue';
    if (s.indexOf('Buff') >= 0) return 'buff-hot';
    return 'chung-suc';
  }
  function icon(t) { return t === 'cay-thue' ? '⚔️' : (t === 'buff-hot' ? '🔥' : '🎁'); }
  function statusLabel(s) { return { received: '📩 Nhận thông tin', pending: '⏳ Chờ xử lý', doing: '🔧 Đang hoàn thành', done: '✅ Hoàn thành', cancelled: '❌ Đã hủy' }[s] || s; }
  function showMsg(t, ok) { msg.hidden = false; msg.textContent = t; msg.className = 'adm-msg ' + (ok ? 'ok' : 'err'); }

  function detailRows(r) {
    var rows = [['Khách', r.username || '—']];
    if (r.gameName) rows.push(['Tên trong game', r.gameName]);
    if (r.code) rows.push(['Mã chung sức', r.code]);
    if (r.currentRank) rows.push(['Rank hiện tại', r.currentRank]);
    if (r.stars) rows.push(['Số sao cần cày', r.stars + ' sao']);
    if (r.targetRank) rows.push(['Rank muốn lên', r.targetRank]);
    if (r.hotAmount) rows.push(['Số độ hot', Number(r.hotAmount).toLocaleString('vi-VN') + ' độ']);
    if (r.gameAccount) rows.push(['Tài khoản', r.gameAccount]);
    if (r.gamePassword) rows.push(['Mật khẩu', '••••••••']);
    if (r.totalPrice) rows.push(['Tổng tiền', fmt(r.totalPrice)]);
    if (r.adminNote) rows.push(['Ghi chú admin', r.adminNote]);
    return rows.map(function (x) { return '<div><span>' + esc(x[0]) + ':</span> <b>' + esc(x[1]) + '</b></div>'; }).join('');
  }

  function render() {
    var q = document.getElementById('admSearch').value.trim().toLowerCase();
    var st = document.getElementById('admStatus').value;
    var counts = { total: all.length, received: 0, pending: 0, doing: 0, done: 0, cancelled: 0, money: 0 };
    all.forEach(function (r) {
      if (counts[r.status] != null) counts[r.status]++;
      if (r.status === 'done') counts.money += Number(r.totalPrice) || 0;
    });
    stats.innerHTML =
      '<div class="adm-stat"><small>Tổng yêu cầu</small><b>' + counts.total + '</b></div>' +
      '<div class="adm-stat"><small>📩 Nhận thông tin</small><b>' + counts.received + '</b></div>' +
      '<div class="adm-stat"><small>⏳ Chờ xử lý</small><b>' + counts.pending + '</b></div>' +
      '<div class="adm-stat"><small>🔧 Đang hoàn thành</small><b>' + counts.doing + '</b></div>' +
      '<div class="adm-stat"><small>✅ Hoàn thành</small><b>' + counts.done + '</b></div>' +
      '<div class="adm-stat"><small>💰 Tiền hoàn thành</small><b>' + fmt(counts.money) + '</b></div>';

    var rows = all.filter(function (r) {
      if (typeFilter && typeOf(r) !== typeFilter) return false;
      if (st && r.status !== st) return false;
      if (q) {
        var hay = [r.username, r.gameName, r.code, r.gameAccount, r.service].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    if (!rows.length) { list.innerHTML = '<div class="empty">Chưa có yêu cầu nào khớp bộ lọc.</div>'; return; }
    list.innerHTML = rows.map(function (r, i) {
      var t = typeOf(r);
      var when = r.createdAt ? new Date(r.createdAt).toLocaleString('vi-VN') : '';
      return '<article class="req" data-i="' + all.indexOf(r) + '">' +
        '<div class="req-head"><b>' + icon(t) + ' ' + esc(r.service || 'Dịch vụ') + '</b>' +
        '<span class="badge2 st-' + esc(r.status || 'pending') + '">' + esc(statusLabel(r.status || 'pending')) + '</span></div>' +
        '<div class="req-time">' + esc(when) + '</div>' +
        '<div class="req-grid">' + detailRows(r) + '</div>' +
        '<div class="req-actions">' +
        (r.code ? '<button data-act="copy-code">📋 Copy mã</button>' : '') +
        (r.gameAccount ? '<button data-act="copy-acc">📋 Copy tài khoản</button>' : '') +
        (r.gamePassword ? '<button data-act="show-pass">👁️ Hiện mật khẩu</button><button data-act="copy-pass">📋 Copy mật khẩu</button>' : '') +
        '<input class="req-note" placeholder="Ghi chú admin..." value="' + esc(r.adminNote || '') + '">' +
        '<button data-act="note">💾 Lưu ghi chú</button>' +
        (r.status !== 'received' ? '<button data-act="received">📩 Nhận thông tin</button>' : '') +
        (r.status !== 'pending' ? '<button data-act="pending">⏳ Chờ xử lý</button>' : '') +
        (r.status !== 'doing' ? '<button data-act="doing">🔧 Đang hoàn thành</button>' : '') +
        (r.status !== 'done' ? '<button class="primary" data-act="done">✅ Hoàn thành</button>' : '') +
        (r.status !== 'cancelled' ? '<button data-act="cancelled">❌ Hủy</button>' : '') +
        '<button class="danger" data-act="delete">🗑️ Xóa</button>' +
        '</div></article>';
    }).join('');
  }

  function copyText(t, label) {
    function done() { showMsg('✅ Đã copy ' + label + '.', true); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { prompt('Copy ' + label + ':', t); });
    else prompt('Copy ' + label + ':', t);
  }

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-act]');
    if (!btn) return;
    var card = btn.closest('.req');
    var r = all[Number(card.dataset.i)];
    if (!r) return;
    var act = btn.dataset.act;
    if (act === 'copy-code') return copyText(r.code, 'mã chung sức');
    if (act === 'copy-acc') return copyText(r.gameAccount, 'tài khoản');
    if (act === 'copy-pass') return copyText(r.gamePassword, 'mật khẩu');
    if (act === 'show-pass') { alert('Mật khẩu: ' + r.gamePassword); return; }
    var ref = azDb.ref('serviceRequests/' + r._uid + '/' + r._id);
    if (act === 'delete') {
      if (!confirm('Xóa yêu cầu này? Không khôi phục được.')) return;
      btn.disabled = true;
      ref.remove().then(function () { showMsg('✅ Đã xóa yêu cầu.', true); })
        .catch(function () { btn.disabled = false; showMsg('Xóa chưa được — kiểm tra đã dán Rules mới trong Firebase chưa.', false); });
      return;
    }
    var patch = { updatedAt: Date.now() };
    if (act === 'note') patch.adminNote = card.querySelector('.req-note').value.trim();
    else patch.status = act;
    btn.disabled = true;
    ref.update(patch).then(function () { showMsg('✅ Đã cập nhật yêu cầu.', true); })
      .catch(function () { btn.disabled = false; showMsg('Cập nhật chưa được — kiểm tra đã dán Rules mới trong Firebase chưa.', false); });
  });

  document.querySelectorAll('.adm-chip').forEach(function (b) {
    b.addEventListener('click', function () {
      typeFilter = b.dataset.type;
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
      state.innerHTML = 'Tài khoản <b>' + esc(user.email) + '</b> không phải admin nên không xem được quản lý dịch vụ. Đăng xuất rồi đăng nhập bằng tài khoản admin nhé.';
      return;
    }
    state.innerHTML = '✅ Đã đăng nhập admin: <b>' + esc(user.email) + '</b> — yêu cầu mới hiện ngay tại đây.';
    panel.hidden = false;
    azDb.ref('serviceRequests').on('value', function (snap) {
      all = [];
      var data = snap.val() || {};
      Object.keys(data).forEach(function (uid) {
        Object.keys(data[uid] || {}).forEach(function (id) {
          var r = data[uid][id] || {};
          r._uid = uid; r._id = id;
          if (!r.status) r.status = 'received';
          all.push(r);
        });
      });
      all.sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
      render();
    }, function () {
      panel.hidden = true;
      state.innerHTML = '⚠️ Chưa đọc được yêu cầu dịch vụ — bạn dán <b>Rules mới</b> trong Firebase (Realtime Database → Rules → Publish) rồi tải lại trang nhé.';
    });
  });
})();
