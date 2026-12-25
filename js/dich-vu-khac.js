// Chung sức AZGAMEVC: form 3 phần — chọn 1 rương/full rương, điền tên, điền mã.
// Gửi vào Firebase serviceRequests/<uid> (cần đăng nhập + Rules).
// Chưa đăng nhập / Rules chưa publish thì hiện nội dung để copy gửi Zalo.
(function () {
  var selected = '';
  var chooseBox = document.getElementById('svcChoose');
  var msg = document.getElementById('svcMsg');
  var copyBox = document.getElementById('svcCopy');

  function pick(service) {
    selected = service;
    chooseBox.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.service === service);
    });
  }
  chooseBox.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () { pick(b.dataset.service); });
  });
  // Tách 2 bảng: ấn Chung sức chỉ hiện bảng Chung sức, ấn Cày thuê chỉ hiện bảng Cày thuê.
  var formIds = ['dat-dich-vu', 'dat-cay-thue', 'dat-buff-hot'];
  function showForm(target, scroll) {
    formIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = (id !== target);
    });
    if (target && scroll) {
      document.getElementById(target).scrollIntoView({ behavior: 'smooth' });
    }
  }
  document.querySelectorAll('.svc-order').forEach(function (b) {
    b.addEventListener('click', function () {
      var target = b.dataset.target || '';
      if (!target) {
        showForm('', false);
        var toast = document.getElementById('toast');
        if (toast) {
          toast.textContent = 'Bạn chọn dịch vụ để đặt nhé.';
          toast.hidden = false;
          setTimeout(function () { toast.hidden = true; }, 3200);
        }
        return;
      }
      showForm(target, true);
      try {
        history.replaceState(null, '', target === 'dat-cay-thue' ? '#cay-thue' : (target === 'dat-buff-hot' ? '#buff-hot' : '#chung-suc'));
      } catch (e) {}
    });
  });
  // Vào từ trang chủ (#chung-suc / #cay-thue) thì hiện đúng bảng đó, còn lại ẩn cả hai.
  var hash = (location.hash || '').replace('#', '');
  if (hash === 'cay-thue' || hash === 'dat-cay-thue') showForm('dat-cay-thue', false);
  else if (hash === 'buff-hot' || hash === 'dat-buff-hot') showForm('dat-buff-hot', false);
  else if (hash === 'chung-suc' || hash === 'dat-dich-vu') showForm('dat-dich-vu', false);
  else showForm('', false);

  function showMsg(text, ok) {
    msg.hidden = false;
    msg.textContent = text;
    msg.className = 'svc-msg' + (ok ? ' ok' : ' err');
  }

  document.getElementById('svcSubmit').addEventListener('click', function () {
    var name = document.getElementById('svcName').value.trim();
    var code = document.getElementById('svcCode').value.trim();
    if (!selected) { showMsg('Phần 1: bạn chọn 1 rương hoặc full rương trước nhé.', false); return; }
    if (!name) { showMsg('Phần 2: bạn điền tên trong game nhé.', false); return; }
    if (!code) { showMsg('Phần 3: bạn điền mã chung sức nhé.', false); return; }

    var text = 'CHUNG SỨC AZGAMEVC\nGói: ' + selected + '\nTên: ' + name + '\nMã: ' + code;

    function fallback(why) {
      copyBox.hidden = false;
      copyBox.value = text;
      copyBox.select();
      showMsg(why + ' Bạn copy nội dung dưới đây gửi Zalo cho admin nhé.', false);
    }

    var user = window.azUser;
    if (!user) { fallback('Bạn chưa đăng nhập nên yêu cầu chưa gửi lên hệ thống được.'); return; }
    var btn = this;
    btn.disabled = true;
    btn.textContent = 'ĐANG GỬI...';
    azDb.ref('serviceRequests/' + user.uid).push({
      service: selected, gameName: name, code: code,
      username: (window.azProfile && window.azProfile.username) || user.email || '',
      status: 'received', createdAt: Date.now()
    }).then(function () {
      copyBox.hidden = true;
      showMsg('✅ Đã gửi yêu cầu ' + selected + ' rồi! Admin làm cho bạn sớm nhất.', true);
    }).catch(function () {
      fallback('Hệ thống chưa nhận được yêu cầu (kiểm tra đã dán Rules mới trong Firebase chưa).');
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = 'GỬI YÊU CẦU';
    });
  });
})();

// Cày thuê AZGAMEVC: form 4 phần — rank hiện tại, số sao, tài khoản, mật khẩu.
// Giá/sao: dưới Cao Thủ 5.000đ, Cao Thủ 10.000đ, Chiến Thần 20.000đ.
// Thách Đấu: liên hệ Fanpage/Zalo, không tự tính tiền.
(function () {
  var rankSel = document.getElementById('ctRank');
  if (!rankSel) return;
  var starsInp = document.getElementById('ctStars');
  var priceBox = document.getElementById('ctPrice');
  var msg = document.getElementById('ctMsg');
  var copyBox = document.getElementById('ctCopy');

  function fmt(n) { return n.toLocaleString('vi-VN') + 'đ'; }
  function pricePerStar() {
    var opt = rankSel.options[rankSel.selectedIndex];
    return opt && opt.dataset.price ? parseInt(opt.dataset.price, 10) : 0;
  }
  function stars() { return parseInt(starsInp.value, 10) || 0; }
  function isContact() {
    var opt = rankSel.options[rankSel.selectedIndex];
    return !!(opt && opt.dataset.contact);
  }
  function updatePrice() {
    if (isContact()) {
      priceBox.textContent = 'Rank Thách Đấu: liên hệ Fanpage / Zalo để được báo giá nhé.';
      return;
    }
    var p = pricePerStar(), s = stars();
    priceBox.textContent = (p && s > 0)
      ? 'Tổng tiền: ' + s + ' sao × ' + fmt(p) + ' = ' + fmt(p * s)
      : 'Tổng tiền: chọn rank + số sao để xem giá';
  }
  rankSel.addEventListener('change', updatePrice);
  starsInp.addEventListener('input', updatePrice);
  updatePrice();

  function showMsg(text, ok) {
    msg.hidden = false;
    msg.textContent = text;
    msg.className = 'svc-msg' + (ok ? ' ok' : ' err');
  }

  document.getElementById('ctSubmit').addEventListener('click', function () {
    var rank = rankSel.value;
    var s = stars();
    var target = document.getElementById('ctTarget').value.trim();
    var account = document.getElementById('ctAccount').value.trim();
    var password = document.getElementById('ctPassword').value;
    if (!rank) { showMsg('Phần 1: bạn chọn mức rank hiện tại nhé.', false); return; }
    if (isContact()) { showMsg('Rank Thách Đấu bạn liên hệ Fanpage / Zalo để được báo giá và đặt cày nhé.', false); return; }
    if (!s || s < 1) { showMsg('Phần 2: bạn chọn số sao cần cày nhé.', false); return; }
    if (!account) { showMsg('Phần 3: bạn điền tài khoản game nhé.', false); return; }
    if (!password) { showMsg('Phần 4: bạn điền mật khẩu game nhé.', false); return; }

    var per = pricePerStar(), total = per * s;
    var text = 'CÀY THUÊ AZGAMEVC\nRank hiện tại: ' + rank + '\nSố sao cần cày: ' + s +
      (target ? '\nRank muốn lên: ' + target : '') +
      '\nGiá: ' + fmt(per) + '/sao — Tổng: ' + fmt(total) +
      '\nTài khoản: ' + account + '\nMật khẩu: ' + password;

    function fallback(why) {
      copyBox.hidden = false;
      copyBox.value = text;
      copyBox.select();
      showMsg(why + ' Bạn copy nội dung dưới đây gửi Zalo cho admin nhé.', false);
    }

    var user = window.azUser;
    if (!user) { fallback('Bạn chưa đăng nhập nên yêu cầu chưa gửi lên hệ thống được.'); return; }
    var btn = this;
    btn.disabled = true;
    btn.textContent = 'ĐANG GỬI...';
    azDb.ref('serviceRequests/' + user.uid).push({
      service: 'Cày thuê', currentRank: rank, stars: s, targetRank: target,
      pricePerStar: per, totalPrice: total,
      gameAccount: account, gamePassword: password,
      username: (window.azProfile && window.azProfile.username) || user.email || '',
      status: 'received', createdAt: Date.now()
    }).then(function () {
      copyBox.hidden = true;
      showMsg('✅ Đã gửi yêu cầu cày thuê ' + s + ' sao (' + fmt(total) + ') rồi! Admin cày cho bạn sớm nhất.', true);
    }).catch(function () {
      fallback('Hệ thống chưa nhận được yêu cầu (kiểm tra đã dán Rules mới trong Firebase chưa).');
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = 'GỬI YÊU CẦU CÀY THUÊ';
    });
  });
})();


// Buff độ hot AZGAMEVC: 1.000đ = 3.000 độ hot, điền tên tài khoản, tự tính tiền.
(function () {
  var hotInp = document.getElementById('bhHot');
  if (!hotInp) return;
  var priceBox = document.getElementById('bhPrice');
  var msg = document.getElementById('bhMsg');
  var copyBox = document.getElementById('bhCopy');
  var chooseBox = document.getElementById('bhChoose');

  function fmt(n) { return n.toLocaleString('vi-VN') + 'đ'; }
  function fmtHot(n) { return n.toLocaleString('vi-VN'); }
  function hot() { return parseInt(hotInp.value, 10) || 0; }
  // Làm tròn lên theo gói 3.000 độ: 3.000 độ = 1.000đ.
  function packs() { return hot() > 0 ? Math.ceil(hot() / 3000) : 0; }
  function total() { return packs() * 1000; }
  function updatePrice() {
    var h = hot();
    chooseBox.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('active', parseInt(b.dataset.hot, 10) === h);
    });
    priceBox.textContent = h > 0
      ? 'Tổng tiền: ' + fmtHot(packs() * 3000) + ' độ hot × 1.000đ/3.000 độ = ' + fmt(total())
      : 'Tổng tiền: nhập số độ hot để xem giá (3.000 độ = 1.000đ)';
  }
  hotInp.addEventListener('input', updatePrice);
  chooseBox.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () { hotInp.value = b.dataset.hot; updatePrice(); });
  });
  updatePrice();

  function showMsg(text, ok) {
    msg.hidden = false;
    msg.textContent = text;
    msg.className = 'svc-msg' + (ok ? ' ok' : ' err');
  }

  document.getElementById('bhSubmit').addEventListener('click', function () {
    var h = hot();
    var account = document.getElementById('bhAccount').value.trim();
    if (!h || h < 1) { showMsg('Phần 1: bạn chọn số độ hot muốn buff nhé (3.000 độ = 1.000đ).', false); return; }
    if (!account) { showMsg('Phần 2: bạn điền tên tài khoản nhé.', false); return; }

    var realHot = packs() * 3000, money = total();
    var text = 'BUFF ĐỘ HOT AZGAMEVC\nSố độ hot: ' + fmtHot(realHot) +
      '\nGiá: 1.000đ/3.000 độ — Tổng: ' + fmt(money) +
      '\nTên tài khoản: ' + account;

    function fallback(why) {
      copyBox.hidden = false;
      copyBox.value = text;
      copyBox.select();
      showMsg(why + ' Bạn copy nội dung dưới đây gửi Zalo cho admin nhé.', false);
    }

    var user = window.azUser;
    if (!user) { fallback('Bạn chưa đăng nhập nên yêu cầu chưa gửi lên hệ thống được.'); return; }
    var btn = this;
    btn.disabled = true;
    btn.textContent = 'ĐANG GỬI...';
    azDb.ref('serviceRequests/' + user.uid).push({
      service: 'Buff độ hot', hotAmount: realHot, pricePer3000: 1000, totalPrice: money,
      gameAccount: account,
      username: (window.azProfile && window.azProfile.username) || user.email || '',
      status: 'received', createdAt: Date.now()
    }).then(function () {
      copyBox.hidden = true;
      showMsg('✅ Đã gửi yêu cầu buff ' + fmtHot(realHot) + ' độ hot (' + fmt(money) + ') rồi! Admin buff cho bạn sớm nhất.', true);
    }).catch(function () {
      fallback('Hệ thống chưa nhận được yêu cầu (kiểm tra đã dán Rules mới trong Firebase chưa).');
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = 'GỬI YÊU CẦU BUFF ĐỘ HOT';
    });
  });
})();
