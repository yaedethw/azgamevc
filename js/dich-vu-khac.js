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
  document.querySelectorAll('.svc-order').forEach(function (b) {
    b.addEventListener('click', function () {
      document.getElementById('dat-dich-vu').scrollIntoView({ behavior: 'smooth' });
    });
  });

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
      status: 'pending', createdAt: Date.now()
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
