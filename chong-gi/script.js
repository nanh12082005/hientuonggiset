
(() => {
  const $ = id => document.getElementById(id);

  function khoiTao() {
    const canvas = $('canvas');

    if (!canvas) {
      console.error('Không tìm thấy canvas!');
      return;
    }

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // =====================================
    // 1. CẤU HÌNH MÔ PHỎNG
    // =====================================

    const FONT = '700 15px "Baloo 2", "Segoe UI", sans-serif';

    const heSo = {
      none: 0,
      son: 0.9,
      dau: 0.8,
      kem: 0.95
    };

    const mauPhu = {
      son: '#2a6f97',
      dau: '#d9b84a',
      kem: '#a9c6e0'
    };

    const tenPhu = {
      none: 'Không có lớp phủ',
      son: 'Sơn',
      dau: 'Dầu mỡ',
      kem: 'Mạ kẽm'
    };

    const vetGi = Array.from({ length: 90 }, () => ({
      x: Math.random() * 2 - 1,
      y: Math.random(),
      nguong: Math.random(),
      r: 7 + Math.random() * 10
    }));

    let S = {};

    // =====================================
    // 2. VẼ HÌNH DẠNG ĐINH SẮT
    // =====================================

    function duongDinh() {
      ctx.beginPath();

      ctx.moveTo(234, 92);
      ctx.lineTo(286, 92);
      ctx.lineTo(286, 110);
      ctx.lineTo(274, 110);
      ctx.lineTo(274, 390);
      ctx.lineTo(260, 424);
      ctx.lineTo(246, 390);
      ctx.lineTo(246, 110);
      ctx.lineTo(234, 110);

      ctx.closePath();
    }

    // =====================================
    // 3. TÍNH TOÁN KẾT QUẢ
    // =====================================

    function tinhToan() {
      const bp = $('bienPhap');
      const day = $('dayPhu');
      const xuocInput = $('xuoc');
      const ngayInput = $('ngay');

      if (!bp || !day || !xuocInput || !ngayInput) {
        console.error('Thiếu phần tử điều khiển mô phỏng!');
        return;
      }

      const bienPhap = bp.value;
      const dayPhu = Number(day.value);
      const xuoc = Number(xuocInput.value);
      const ngay = Number(ngayInput.value);

      // Tính mức độ bảo vệ
      let baoVe =
        heSo[bienPhap] *
        (1 - Math.exp(-dayPhu / 30));

      // Sơn và dầu mỡ bị giảm tác dụng khi xuất hiện vết xước
      if (bienPhap === 'son' || bienPhap === 'dau') {
        baoVe *= Math.max(0, 1 - 0.25 * xuoc);
      }

      // Tính tốc độ ăn mòn và lượng gỉ
      const tocDo = 2 * (1 - baoVe);
      const khoiLuong = tocDo * ngay;

      // Tính phần trăm bề mặt bị gỉ
      const pct = 100 * (1 - Math.exp(-khoiLuong / 60));

      // =====================================
      // 4. NHẬN XÉT KẾT QUẢ
      // =====================================

      let nhanXet;

      if (bienPhap === 'none') {
        nhanXet =
          'Không có lớp phủ: sắt tiếp xúc trực tiếp với O₂ và H₂O nên gỉ nhanh.';
      }

      else if (dayPhu === 0) {
        nhanXet =
          'Lớp phủ có độ dày 0 µm nên chưa bảo vệ được sắt.';
      }

      else if (bienPhap === 'kem') {
        nhanXet =
          'Kẽm hoạt động hóa học mạnh hơn sắt nên bị ăn mòn thay sắt, góp phần bảo vệ sắt ngay cả khi lớp phủ bị xước.';
      }

      else if (xuoc > 0) {
        nhanXet =
          'Vết xước làm lộ sắt ra ngoài nên lớp phủ giảm tác dụng bảo vệ, gỉ có thể bắt đầu từ vị trí bị xước.';
      }

      else {
        nhanXet =
          'Lớp phủ ngăn sắt tiếp xúc trực tiếp với O₂ và H₂O nên làm chậm quá trình gỉ.';
      }

      S = {
        bp: bienPhap,
        dayPhu,
        xuoc,
        pct
      };

      // =====================================
      // 5. CẬP NHẬT GIAO DIỆN
      // =====================================

      $('dayVal').textContent = dayPhu;
      $('xuocVal').textContent = xuoc;
      $('ngayVal').textContent = ngay;

      $('bv').textContent = (baoVe * 100).toFixed(0);
      $('rate').textContent = tocDo.toFixed(2);
      $('mass').textContent = khoiLuong.toFixed(1);
      $('pct').textContent = pct.toFixed(0);

      $('conclusion').textContent = nhanXet;

      ve();
    }

    // =====================================
    // 6. VẼ CÁC VẾT GỈ
    // =====================================

    function veGi(f, vitri) {
      vetGi.forEach((v, i) => {
        if (v.nguong >= f) return;

        const k = Math.min(1, (f - v.nguong) * 4);

        const [cx, cy, r0] = vitri(v, i);
        const r = r0 * k;

        if (r < 0.5) return;

        const rg = ctx.createRadialGradient(
          cx, cy, 0,
          cx, cy, r
        );

        rg.addColorStop(0, '#6b2a0c');
        rg.addColorStop(0.65, '#a8421a');
        rg.addColorStop(1, 'rgba(168,66,26,0)');

        ctx.fillStyle = rg;

        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // =====================================
    // 7. VẼ MÔ PHỎNG
    // =====================================

    function ve() {
      const { bp, dayPhu, xuoc, pct } = S;

      ctx.clearRect(0, 0, 520, 520);

      ctx.fillStyle = '#141a26';
      ctx.fillRect(0, 0, 520, 520);

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.font = FONT;
      ctx.lineJoin = 'round';

      const co = bp !== 'none' && dayPhu > 0;

      const th = 3 + dayPhu / 100 * 12;

      // Vẽ lớp phủ
      if (co) {
        duongDinh();

        ctx.lineWidth = th * 2;
        ctx.strokeStyle = mauPhu[bp];
        ctx.stroke();
      }

      // Vẽ thân đinh sắt
      duongDinh();

      const gr = ctx.createLinearGradient(234, 0, 286, 0);

      gr.addColorStop(0, '#aeb6be');
      gr.addColorStop(0.45, '#eef1f4');
      gr.addColorStop(1, '#98a1aa');

      ctx.fillStyle = gr;
      ctx.fill();

      // Màu lớp phủ
      if (co) {
        duongDinh();

        ctx.globalAlpha = 0.55;
        ctx.fillStyle = mauPhu[bp];
        ctx.fill();

        ctx.globalAlpha = 1;
      }

      // Vị trí các vết xước
      const ys = Array.from(
        { length: xuoc },
        (_, i) => 150 + i * 58
      );

      const taiXuoc =
        (bp === 'son' || bp === 'dau') && xuoc > 0;

      // Gỉ lan trên thân đinh
      if (!taiXuoc) {
        ctx.save();

        duongDinh();
        ctx.clip();

        veGi(pct / 100, v => [
          260 + v.x * 14,
          96 + v.y * 322,
          v.r
        ]);

        ctx.restore();
      }

      // Viền đinh
      duongDinh();

      ctx.lineWidth = 3;
      ctx.strokeStyle = '#0f1720';
      ctx.stroke();

      // Vẽ các vết xước
      ys.forEach(y => {
        ctx.save();

        ctx.translate(260, y);
        ctx.rotate(-0.12);

        const w = 14 + (co ? th : 0);

        ctx.fillStyle = '#eef1f4';
        ctx.fillRect(-w, -5, 2 * w, 10);

        ctx.strokeStyle = '#0f1720';
        ctx.lineWidth = 2;
        ctx.strokeRect(-w, -5, 2 * w, 10);

        ctx.restore();
      });

      // Gỉ xuất hiện tại các vết xước
      if (taiXuoc) {
        veGi(pct / 100, (v, i) => [
          260 + v.x * (14 + th * 0.6),
          ys[i % ys.length] + (v.y - 0.5) * 10,
          v.r * 0.8
        ]);
      }

      // =====================================
      // 8. CHÚ THÍCH HÌNH ẢNH
      // =====================================

      ctx.fillStyle = '#ffd166';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;

      ctx.textAlign = 'center';
      ctx.fillText('Bề mặt kim loại', 260, 30);

      ctx.beginPath();
      ctx.moveTo(260, 44);
      ctx.lineTo(260, 78);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(254, 70);
      ctx.lineTo(260, 80);
      ctx.lineTo(266, 70);
      ctx.stroke();

      // Chú thích lớp phủ
      if (co) {
        ctx.fillStyle = mauPhu[bp];
        ctx.strokeStyle = mauPhu[bp];

        ctx.textAlign = 'left';
        ctx.fillText(
          'Lớp phủ: ' + tenPhu[bp],
          28,
          250
        );

        ctx.beginPath();
        ctx.moveTo(165, 250);
        ctx.lineTo(246 - th, 250);
        ctx.stroke();
      }

      // Chú thích vết xước
      if (xuoc > 0) {
        ctx.fillStyle = '#ff9b9b';
        ctx.strokeStyle = '#ff9b9b';

        ctx.textAlign = 'left';
        ctx.fillText('Vết xước', 390, 150);

        ctx.beginPath();
        ctx.moveTo(386, 150);
        ctx.lineTo(274 + th + 2, 150);
        ctx.stroke();
      }

      // Thông tin dưới hình
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(244,239,230,.9)';

      ctx.fillText(
        `${tenPhu[bp]}${bp !== 'none' ? ', dày ' + dayPhu + ' µm' : ''} | ${xuoc} vết xước`,
        260,
        502
      );
    }

    // =====================================
    // 9. SỰ KIỆN THAY ĐỔI THÔNG SỐ
    // =====================================

    ['bienPhap', 'dayPhu', 'xuoc', 'ngay'].forEach(id => {
      const element = $(id);

      if (element) {
        element.addEventListener('input', tinhToan);
        element.addEventListener('change', tinhToan);
      }
    });

    // =====================================
    // 10. NÚT ĐẶT LẠI
    // =====================================

    let timer = null;

    function dungChay() {
      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }

      const btnPlay = $('btnPlay');

      if (btnPlay) {
        btnPlay.textContent = '▶ Chạy';
      }
    }

    const btnReset = $('btnReset');

    if (btnReset) {
      btnReset.addEventListener('click', () => {
        dungChay();

        $('bienPhap').value = 'none';
        $('dayPhu').value = 50;
        $('xuoc').value = 0;
        $('ngay').value = 15;

        tinhToan();
      });
    }

    // =====================================
    // 11. NÚT HƯỚNG DẪN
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
    // 12. NÚT CHẠY / DỪNG
    // =====================================

    const btnPlay = $('btnPlay');

    // MP2 sử dụng thanh thời gian có ID là "ngay"
    const SL = 'ngay';

    // Mỗi lần tăng 1 ngày
    const BUOC = 1;

    // Thời gian giữa hai lần cập nhật: 250ms
    const KHOANG_CHAY = 250;

    if (btnPlay) {
      btnPlay.addEventListener('click', () => {

        // Nếu đang chạy thì dừng
        if (timer !== null) {
          dungChay();
          return;
        }

        const thanhThoiGian = $(SL);

        if (!thanhThoiGian) {
          console.error('Không tìm thấy thanh thời gian:', SL);
          return;
        }

        // Nếu đã đến giới hạn, quay về giá trị nhỏ nhất
        if (+thanhThoiGian.value >= +thanhThoiGian.max) {
          thanhThoiGian.value = thanhThoiGian.min;
          tinhToan();
        }

        btnPlay.textContent = '⏸ Dừng';

        timer = setInterval(() => {

          const hienTai = Number(thanhThoiGian.value);
          const gioiHan = Number(thanhThoiGian.max);

          // Dừng khi đạt giới hạn
          if (hienTai >= gioiHan) {
            dungChay();
            return;
          }

          // Tăng thời gian
          thanhThoiGian.value = Math.min(
            gioiHan,
            hienTai + BUOC
          );

          // Cập nhật mô phỏng
          thanhThoiGian.dispatchEvent(
            new Event('input', { bubbles: true })
          );

          // Tự dừng khi đạt giới hạn
          if (+thanhThoiGian.value >= gioiHan) {
            dungChay();
          }

        }, KHOANG_CHAY);
      });
    }

    // =====================================
    // 13. KHỞI ĐỘNG MÔ PHỎNG
    // =====================================

    tinhToan();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(ve);
    }

    // Dừng bộ đếm khi rời khỏi trang
    window.addEventListener('pagehide', dungChay);
  }

  // Đảm bảo HTML đã được tải trước khi chạy JavaScript
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', khoiTao);
  } else {
    khoiTao();
  }
})();
