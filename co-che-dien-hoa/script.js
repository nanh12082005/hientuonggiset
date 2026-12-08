
(() => {
  const $ = id => document.getElementById(id);

  // =====================================
  // 1. KHỞI TẠO CANVAS
  // =====================================

  const canvas = $('canvas');

  if (!canvas) {
    console.error('Không tìm thấy canvas!');
    return;
  }

  const ctx = canvas.getContext('2d');

  if (!ctx) return;

  const FONT = '700 15px "Baloo 2", "Segoe UI", sans-serif';

  // =====================================
  // 2. DỮ LIỆU KIM LOẠI
  // =====================================

  // E: thế điện cực chuẩn (V)
  // M: khối lượng mol (g/mol)

  const kimLoai = {
    Mg: {
      E: -2.37,
      M: 24.3,
      mau: '#d8dcdf'
    },

    Zn: {
      E: -0.76,
      M: 65.4,
      mau: '#a9b4c2'
    },

    Fe: {
      E: -0.44,
      M: 55.8,
      mau: '#9aa0a6'
    },

    Cu: {
      E: 0.34,
      M: 63.5,
      mau: '#c77b4a'
    }
  };

  let kq = {
    anot: 'Zn',
    catot: 'Fe',
    I: 0,
    cap: 'Zn',
    m: 0
  };

  // =====================================
  // 3. BIẾN ĐIỀU KHIỂN HOẠT ẢNH
  // =====================================

  let t = 0;
  let timer = null;
  let animationFrame = null;
  let dangChay = false;

  const SL = 'gio';
  const BUOC = 2;
  const KHOANG_CHAY = 250;

  // =====================================
  // 4. TÍNH TOÁN CƠ CHẾ ĐIỆN HÓA
  // =====================================

  function tinhToan() {

    const capInput = $('cap');
    const muoiInput = $('muoi');
    const gioInput = $('gio');

    if (!capInput || !muoiInput || !gioInput) {
      console.error('Thiếu phần tử điều khiển!');
      return;
    }

    const cap = capInput.value;
    const muoi = Number(muoiInput.value);
    const gio = Number(gioInput.value);

    if (!kimLoai[cap]) return;

    // Kim loại có thế điện cực nhỏ hơn là anot
    const anot =
      kimLoai.Fe.E < kimLoai[cap].E
        ? 'Fe'
        : cap;

    const catot =
      anot === 'Fe'
        ? cap
        : 'Fe';

    // Hiệu điện thế giữa hai điện cực
    const dE = Math.abs(
      kimLoai.Fe.E - kimLoai[cap].E
    );

    // Cường độ dòng điện (mA)
    const I =
      20 * dE * (0.2 + 0.8 * muoi / 35);

    // Khối lượng kim loại bị ăn mòn (mg)
    const m =
      kimLoai[anot].M *
      I *
      gio *
      3600 /
      (2 * 96500);

    // =====================================
    // 5. NHẬN XÉT KẾT QUẢ
    // =====================================

    let kl;

    if (anot === 'Fe') {

      kl =
        'Sắt hoạt động mạnh hơn đồng nên sắt là anot, bị oxi hóa và ăn mòn. Đồng là catot.';

    } else {

      kl =
        cap +
        ' hoạt động mạnh hơn sắt nên ' +
        cap +
        ' bị ăn mòn thay, sắt là catot được bảo vệ.';
    }

    // Lưu kết quả
    kq = {
      anot,
      catot,
      I,
      cap,
      m
    };

    // =====================================
    // 6. CẬP NHẬT GIAO DIỆN
    // =====================================

    $('muoiVal').textContent = muoi;
    $('gioVal').textContent = gio;

    $('anot').textContent = anot;
    $('catot').textContent = catot;

    $('cuongDo').textContent = I.toFixed(1);
    $('khoiLuong').textContent = m.toFixed(1);

    $('conclusion').textContent = kl;

    ve();
  }

  // =====================================
  // 7. KÍCH THƯỚC VÀ VỊ TRÍ
  // =====================================

  const XA = 150;
  const XC = 370;

  const TOP = 200;
  const SOL = 230;

  const WIRE = 100;
  const EH = 190;
  const EW = 48;

  // =====================================
  // 8. XÁC ĐỊNH VỊ TRÍ ELECTRON
  // =====================================

  function viTriDay(s, x1, x2) {

    const L1 = TOP - WIRE;
    const L2 = Math.abs(x2 - x1);
    const L3 = L1;

    const h = x2 > x1 ? 1 : -1;

    s = s % (L1 + L2 + L3);

    if (s < L1) {
      return [x1, TOP - s];
    }

    if (s < L1 + L2) {
      return [
        x1 + h * (s - L1),
        WIRE
      ];
    }

    return [
      x2,
      WIRE + (s - L1 - L2)
    ];
  }

  // =====================================
  // 9. VẼ NHÃN ANOT VÀ CATOT
  // =====================================

  function pill(cx, cy, text, color) {

    ctx.font =
      '800 15px "Baloo 2", "Segoe UI", sans-serif';

    const w = ctx.measureText(text).width + 22;
    const h = 26;

    ctx.beginPath();

    ctx.moveTo(
      cx - w / 2 + h / 2,
      cy - h / 2
    );

    ctx.lineTo(
      cx + w / 2 - h / 2,
      cy - h / 2
    );

    ctx.arc(
      cx + w / 2 - h / 2,
      cy,
      h / 2,
      -Math.PI / 2,
      Math.PI / 2
    );

    ctx.lineTo(
      cx - w / 2 + h / 2,
      cy + h / 2
    );

    ctx.arc(
      cx - w / 2 + h / 2,
      cy,
      h / 2,
      Math.PI / 2,
      Math.PI * 1.5
    );

    ctx.closePath();

    ctx.fillStyle = color;
    ctx.fill();

    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0f1720';
    ctx.stroke();

    ctx.fillStyle = '#10181f';
    ctx.textAlign = 'center';

    ctx.fillText(text, cx, cy + 1);
  }

  // =====================================
  // 10. VẼ ĐIỆN CỰC
  // =====================================

  function dienCuc(x, ten, laAnot, erFrac) {

    let w = EW;

    // Anot nhỏ dần theo lượng kim loại bị ăn mòn
    if (laAnot) {

      w = EW * (1 - 0.45 * erFrac);

      ctx.setLineDash([5, 4]);

      ctx.strokeStyle =
        'rgba(244,239,230,.55)';

      ctx.lineWidth = 2;

      ctx.strokeRect(
        x - EW / 2,
        TOP,
        EW,
        EH
      );

      ctx.setLineDash([]);
    }

    // Thân điện cực
    ctx.fillStyle = kimLoai[ten].mau;

    ctx.fillRect(
      x - w / 2,
      TOP,
      w,
      EH
    );

    ctx.strokeStyle = '#0f1720';
    ctx.lineWidth = 3;

    ctx.strokeRect(
      x - w / 2,
      TOP,
      w,
      EH
    );

    // Tên kim loại
    ctx.font =
      '800 24px "Baloo 2", "Segoe UI", sans-serif';

    ctx.fillStyle = '#10181f';
    ctx.textAlign = 'center';

    ctx.fillText(
      ten,
      x,
      TOP + 100
    );
  }

  // =====================================
  // 11. VẼ TOÀN BỘ MÔ PHỎNG
  // =====================================

  function ve() {

    ctx.clearRect(0, 0, 520, 500);

    ctx.fillStyle = '#141a26';
    ctx.fillRect(0, 0, 520, 500);

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = FONT;

    // ---------------------------------
    // Dung dịch muối
    // ---------------------------------

    ctx.fillStyle = 'rgba(127,179,213,.38)';

    ctx.fillRect(
      30,
      SOL,
      460,
      190
    );

    ctx.strokeStyle =
      'rgba(127,179,213,.95)';

    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(30, SOL);
    ctx.lineTo(490, SOL);
    ctx.stroke();

    ctx.font =
      '600 14px "Baloo 2", sans-serif';

    ctx.fillStyle =
      'rgba(244,239,230,.8)';

    ctx.textAlign = 'right';

    ctx.fillText(
      'Dung dịch muối NaCl',
      484,
      408
    );

    // ---------------------------------
    // Xác định anot và catot
    // ---------------------------------

    const xAnot =
      kq.anot === 'Fe'
        ? XA
        : XC;

    const xCatot =
      kq.anot === 'Fe'
        ? XC
        : XA;

    const erFrac = Math.min(
      1,
      kq.m / 2500
    );

    // ---------------------------------
    // Dây dẫn
    // ---------------------------------

    ctx.strokeStyle = '#e6ebf0';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';

    ctx.beginPath();

    ctx.moveTo(XA, TOP);
    ctx.lineTo(XA, WIRE);
    ctx.lineTo(XC, WIRE);
    ctx.lineTo(XC, TOP);

    ctx.stroke();

    ctx.font =
      '600 14px "Baloo 2", sans-serif';

    ctx.fillStyle = '#e6ebf0';
    ctx.textAlign = 'center';

    ctx.fillText(
      'Dây dẫn (e⁻ chạy từ anot sang catot)',
      260,
      74
    );

    // ---------------------------------
    // Điện cực
    // ---------------------------------

    dienCuc(
      XA,
      'Fe',
      kq.anot === 'Fe',
      erFrac
    );

    dienCuc(
      XC,
      kq.cap,
      kq.anot !== 'Fe',
      erFrac
    );

    // ---------------------------------
    // Nhãn anot và catot
    // ---------------------------------

    pill(
      xAnot,
      152,
      'ANOT',
      '#ff9b9b'
    );

    pill(
      xCatot,
      152,
      'CATOT',
      '#7bc4ff'
    );

    // ---------------------------------
    // Electron chuyển động
    // ---------------------------------

    const soE = Math.min(
      14,
      Math.round(kq.I / 2) + 2
    );

    for (let i = 0; i < soE; i++) {

      const s =
        t * (1 + kq.I / 10) +
        i * (420 / soE);

      const [x, y] = viTriDay(
        s,
        xAnot,
        xCatot
      );

      ctx.fillStyle = '#8fd0ff';

      ctx.beginPath();

      ctx.arc(
        x,
        y,
        5,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#0f1720';
      ctx.stroke();
    }

    // ---------------------------------
    // Ion kim loại tan ra từ anot
    // ---------------------------------

    const dir =
      xCatot > xAnot
        ? 1
        : -1;

    const nIon = Math.min(
      8,
      Math.round(kq.I / 3) + 1
    );

    ctx.fillStyle = '#e8a13d';

    for (let i = 0; i < nIon; i++) {

      const p =
        (t * 0.01 + i / 8) % 1;

      ctx.globalAlpha = 1 - p;

      ctx.beginPath();

      ctx.arc(
        xAnot +
          dir * (EW / 2 + 8 + p * 70),

        SOL + 32 + (i * 24) % 140,

        6,
        0,
        Math.PI * 2
      );

      ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Chú thích ion kim loại
    ctx.font =
      '700 14px "Baloo 2", sans-serif';

    ctx.fillStyle = '#ffc46b';

    ctx.textAlign =
      dir > 0
        ? 'left'
        : 'right';

    ctx.fillText(
      kq.anot + '²⁺ tan ra',
      xAnot + dir * (EW / 2 + 12),
      SOL + 14
    );

    // ---------------------------------
    // Phương trình phản ứng
    // ---------------------------------

    ctx.textAlign = 'left';

    ctx.font =
      '700 15px "Baloo 2", sans-serif';

    ctx.fillStyle = '#ff9b9b';

    ctx.fillText(
      `Anot (oxi hóa): ${kq.anot} → ${kq.anot}²⁺ + 2e⁻`,
      30,
      448
    );

    ctx.fillStyle = '#8fd0ff';

    ctx.fillText(
      'Catot (khử): O₂ + 2H₂O + 4e⁻ → 4OH⁻',
      30,
      474
    );
  }

  // =====================================
  // 12. VÒNG LẶP HOẠT ẢNH
  // =====================================

  function chayHoatAnh() {

    if (!dangChay) return;

    // Tăng biến thời gian hoạt ảnh
    t += 1.5;

    ve();

    // Tiếp tục hoạt ảnh
    animationFrame =
      requestAnimationFrame(chayHoatAnh);
  }

  // =====================================
  // 13. DỪNG MÔ PHỎNG
  // =====================================

  function dungChay() {

    dangChay = false;

    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }

    if (animationFrame !== null) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    const btnPlay = $('btnPlay');

    if (btnPlay) {
      btnPlay.textContent = '▶ Chạy';
    }
  }

  // =====================================
  // 14. NÚT CHẠY / DỪNG
  // =====================================

  const btnPlay = $('btnPlay');

  if (btnPlay) {

    btnPlay.addEventListener('click', () => {

      // Nếu đang chạy thì dừng
      if (dangChay) {
        dungChay();
        return;
      }

      const thanhThoiGian = $(SL);

      if (!thanhThoiGian) {
        console.error(
          'Không tìm thấy thanh thời gian:',
          SL
        );
        return;
      }

      // Nếu đạt giới hạn thì quay về đầu
      if (
        Number(thanhThoiGian.value) >=
        Number(thanhThoiGian.max)
      ) {

        thanhThoiGian.value =
          thanhThoiGian.min;

        t = 0;

        tinhToan();
      }

      dangChay = true;

      btnPlay.textContent = '⏸ Dừng';

      // Bắt đầu hoạt ảnh electron và ion
      animationFrame =
        requestAnimationFrame(chayHoatAnh);

      // Tự động tăng thời gian
      timer = setInterval(() => {

        const hienTai =
          Number(thanhThoiGian.value);

        const gioiHan =
          Number(thanhThoiGian.max);

        // Kiểm tra giới hạn
        if (hienTai >= gioiHan) {
          dungChay();
          return;
        }

        // Tăng thời gian 2 giờ
        thanhThoiGian.value = Math.min(
          gioiHan,
          hienTai + BUOC
        );

        // Cập nhật kết quả
        thanhThoiGian.dispatchEvent(
          new Event('input', {
            bubbles: true
          })
        );

        // Tự dừng khi đạt giới hạn
        if (
          Number(thanhThoiGian.value) >= gioiHan
        ) {
          dungChay();
        }

      }, KHOANG_CHAY);

    });
  }

  // =====================================
  // 15. NÚT ĐẶT LẠI
  // =====================================

  const btnReset = $('btnReset');

  if (btnReset) {

    btnReset.addEventListener('click', () => {

      // Dừng toàn bộ hoạt ảnh
      dungChay();

      // Khôi phục thông số
      $('cap').value = 'Zn';
      $('muoi').value = 10;
      $('gio').value = 10;

      // Đưa hoạt ảnh về trạng thái đầu
      t = 0;

      // Tính toán và vẽ lại
      tinhToan();

    });
  }

  // =====================================
  // 16. NÚT HƯỚNG DẪN
  // =====================================

  const btnHD = $('btnHD');

  if (btnHD) {

    btnHD.addEventListener('click', () => {

      const guide = $('guide');

      if (guide) {
        guide.classList.toggle('show');
      }

    });
  }

  // =====================================
  // 17. CẬP NHẬT KHI THAY ĐỔI THÔNG SỐ
  // =====================================

  ['cap', 'muoi', 'gio'].forEach(id => {

    const element = $(id);

    if (element) {

      element.addEventListener(
        'input',
        tinhToan
      );

      element.addEventListener(
        'change',
        tinhToan
      );

    }
  });

  // =====================================
  // 18. KHỞI ĐỘNG MÔ PHỎNG
  // =====================================

  // Mặc định chưa chạy hoạt ảnh
  dungChay();

  // Hiển thị kết quả ban đầu
  tinhToan();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(ve);
  }

  // Dừng khi rời khỏi trang
  window.addEventListener(
    'pagehide',
    dungChay
  );

})();
