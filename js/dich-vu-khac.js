// Dịch vụ khác AZGAMEVC: chung sức, cày thuê, buff độ hot.
// Gửi yêu cầu vào Firebase serviceRequests/<uid> (cần đăng nhập + Rules mới).
// Chưa đăng nhập / Rules chưa publish thì hiện nội dung để copy gửi Zalo cho admin.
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
  document.querySelectorAll('.svc-order').forEach(function (b) {
    b.addEventListener('click', function () {
      pick(b.dataset.service);
      document.getElementById('dat-dich-vu').scrollIntoView({ behavior: 'smooth' });
    });
  });
  // Mở thẳng từ trang chủ: dich-vu-khac.html#chung-suc / #cay-thue / #buff-hot
  var byHash = { '#chung-suc': 'Chung sức', '#cay-thue': 'Cày thuê', '#buff-hot': 'Buff độ hot' };
  if (byHash[location.hash]) pick(byHash[location.hash]);

  function showMsg(text, ok) {
    msg.hidden = false;
    msg.textContent = text;
    msg.className = 'svc-msg' + (ok ? ' ok' : ' err');
  }

  document.getElementById('svcSubmit').addEventListener('click', function () {
    var name = document.getElementById('svcName').value.trim();
    var detail = document.getElementById('svcDetail').value.trim();
    var contact = document.getElementById('svcContact').value.trim();
    var note = document.getElementById('svcNote').value.trim();
    if (!selected) { showMsg('Bạn chọn 1 dịch vụ trước nhé: Chung sức, Cày thuê hoặc Buff độ hot.', false); return; }
    if (!name || !detail || !contact) { showMsg('Bạn điền đủ tên trong game/UID, yêu cầu và liên hệ nhé.', false); return; }

    var text = 'ĐẶT DỊCH VỤ AZGAMEVC\nDịch vụ: ' + selected + '\nTên game/UID: ' + name +
      '\nYêu cầu: ' + detail + '\nLiên hệ: ' + contact + (note ? '\nGhi chú: ' + note : '');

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
      service: selected, gameName: name, detail: detail, contact: contact, note: note,
      username: (window.azProfile && window.azProfile.username) || user.email || '',
      status: 'pending', createdAt: Date.now()
    }).then(function () {
      copyBox.hidden = true;
      showMsg('✅ Đã gửi yêu cầu ' + selected + ' rồi! Admin sẽ liên hệ báo giá cho bạn sớm nhất.', true);
    }).catch(function () {
      fallback('Hệ thống chưa nhận được yêu cầu (kiểm tra đã dán Rules mới trong Firebase chưa).');
    }).finally(function () {
      btn.disabled = false;
      btn.textContent = 'GỬI YÊU CẦU';
    });
  });
})();
