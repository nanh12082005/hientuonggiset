const $ = id => document.getElementById(id);
const ctx = $('canvas').getContext('2d');
const FONT = '700 15px "Baloo 2", "Segoe UI", sans-serif';

// E: thế điện cực chuẩn (V), M: khối lượng mol (g/mol)
const kimLoai = {
  Mg: { E: -2.37, M: 24.3, mau: '#d8dcdf' },
  Zn: { E: -0.76, M: 65.4, mau: '#a9b4c2' },
  Fe: { E: -0.44, M: 55.8, mau: '#9aa0a6' },
  Cu: { E:  0.34, M: 63.5, mau: '#c77b4a' }
};
let kq = { anot: 'Fe', catot: 'Zn', I: 0, cap: 'Zn', m: 0 };

function tinhToan() {
  const cap = $('cap').value, muoi = +$('muoi').value, gio = +$('gio').value;

  // Kim loại hoạt động hơn (E nhỏ hơn) là anot
  const anot = kimLoai.Fe.E < kimLoai[cap].E ? 'Fe' : cap;
  const catot = anot === 'Fe' ? cap : 'Fe';

  const dE = Math.abs(kimLoai.Fe.E - kimLoai[cap].E);
  const I = 20 * dE * (0.2 + 0.8 * muoi / 35);                 // mA
  const m = kimLoai[anot].M * I * gio * 3600 / (2 * 96500);    // mg (Faraday)

  const kl = anot === 'Fe'
    ? 'Sắt hoạt động hơn đồng nên sắt là anot, bị ăn mòn nhanh hơn khi tiếp xúc với đồng.'
    : cap + ' hoạt động hơn sắt nên ' + cap + ' bị ăn mòn thay, sắt là catot được bảo vệ.';

  $('muoiVal').textContent = muoi;
  $('gioVal').textContent = gio;
  $('anot').textContent = anot;
  $('catot').textContent = catot;
  $('cuongDo').textContent = I.toFixed(1);
  $('khoiLuong').textContent = m.toFixed(1);
  $('conclusion').textContent = kl;
  kq = { anot, catot, I, cap, m };
}

const XA = 150, XC = 370, TOP = 200, EH = 190, SOL = 230, WIRE = 100, EW = 48;
let t = 0;

function viTriDay(s, x1, x2) {   // điểm trên dây: đi lên, đi ngang, đi xuống
  const L1 = TOP - WIRE, L2 = Math.abs(x2 - x1), L3 = L1;
  const h = x2 > x1 ? 1 : -1;
  s = s % (L1 + L2 + L3);
  if (s < L1) return [x1, TOP - s];
  if (s < L1 + L2) return [x1 + h * (s - L1), WIRE];
  return [x2, WIRE + (s - L1 - L2)];
}

function pill(cx, cy, text, color) {
  ctx.font = '800 15px "Baloo 2", "Segoe UI", sans-serif';
  const w = ctx.measureText(text).width + 22, h = 26;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 + h / 2, cy - h / 2); ctx.lineTo(cx + w / 2 - h / 2, cy - h / 2);
  ctx.arc(cx + w / 2 - h / 2, cy, h / 2, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(cx - w / 2 + h / 2, cy + h / 2);
  ctx.arc(cx - w / 2 + h / 2, cy, h / 2, Math.PI / 2, Math.PI * 1.5);
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0f1720'; ctx.stroke();
  ctx.fillStyle = '#10181f'; ctx.textAlign = 'center'; ctx.fillText(text, cx, cy + 1);
}

function dienCuc(x, ten, laAnot, erFrac) {
  let w = EW;
  if (laAnot) {                                    // anot nhỏ dần khi bị ăn mòn
    w = EW * (1 - 0.45 * erFrac);
    ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(244,239,230,.55)'; ctx.lineWidth = 2;
    ctx.strokeRect(x - EW / 2, TOP, EW, EH); ctx.setLineDash([]);
  }
  ctx.fillStyle = kimLoai[ten].mau; ctx.fillRect(x - w / 2, TOP, w, EH);
  ctx.strokeStyle = '#0f1720'; ctx.lineWidth = 3; ctx.strokeRect(x - w / 2, TOP, w, EH);
  ctx.font = '800 24px "Baloo 2", "Segoe UI", sans-serif'; ctx.fillStyle = '#10181f'; ctx.textAlign = 'center';
  ctx.fillText(ten, x, TOP + 100);
}

function ve() {
  ctx.fillStyle = '#141a26'; ctx.fillRect(0, 0, 520, 500);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.font = FONT;

  // Dung dịch muối
  ctx.fillStyle = 'rgba(127,179,213,.38)'; ctx.fillRect(30, SOL, 460, 190);
  ctx.strokeStyle = 'rgba(127,179,213,.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(30, SOL); ctx.lineTo(490, SOL); ctx.stroke();
  ctx.font = '600 14px "Baloo 2", sans-serif'; ctx.fillStyle = 'rgba(244,239,230,.8)'; ctx.textAlign = 'right';
  ctx.fillText('Dung dịch muối NaCl', 484, 408);

  const xAnot = kq.anot === 'Fe' ? XA : XC;
  const xCatot = kq.anot === 'Fe' ? XC : XA;
  const erFrac = Math.min(1, kq.m / 2500);

  // Dây dẫn
  ctx.strokeStyle = '#e6ebf0'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(XA, TOP); ctx.lineTo(XA, WIRE); ctx.lineTo(XC, WIRE); ctx.lineTo(XC, TOP); ctx.stroke();
  ctx.font = '600 14px "Baloo 2", sans-serif'; ctx.fillStyle = '#e6ebf0'; ctx.textAlign = 'center';
  ctx.fillText('Dây dẫn (e⁻ chạy từ anot sang catot)', 260, 74);

  // Điện cực
  dienCuc(XA, 'Fe', kq.anot === 'Fe', erFrac);
  dienCuc(XC, kq.cap, kq.anot !== 'Fe', erFrac);
  pill(xAnot, 152, 'ANOT', '#ff9b9b');
  pill(xCatot, 152, 'CATOT', '#7bc4ff');

  // Electron chạy trong dây (nhiều và nhanh hơn khi dòng lớn)
  const soE = Math.min(14, Math.round(kq.I / 2) + 2);
  for (let i = 0; i < soE; i++) {
    const s = t * (1 + kq.I / 10) + i * (420 / soE);
    const [x, y] = viTriDay(s, xAnot, xCatot);
    ctx.fillStyle = '#8fd0ff'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#0f1720'; ctx.stroke();
  }

  // Ion kim loại tan ra từ anot, trôi về phía catot
  const dir = xCatot > xAnot ? 1 : -1;
  const nIon = Math.min(8, Math.round(kq.I / 3) + 1);
  ctx.fillStyle = '#e8a13d';
  for (let i = 0; i < nIon; i++) {
    const p = (t * 0.01 + i / 8) % 1;
    ctx.globalAlpha = 1 - p;
    ctx.beginPath(); ctx.arc(xAnot + dir * (EW / 2 + 8 + p * 70), SOL + 32 + (i * 24) % 140, 6, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.font = '700 14px "Baloo 2", sans-serif'; ctx.fillStyle = '#ffc46b'; ctx.textAlign = dir > 0 ? 'left' : 'right';
  ctx.fillText(kq.anot + '²⁺ tan ra', xAnot + dir * (EW / 2 + 12), SOL + 14);

  // Phương trình phản ứng
  ctx.textAlign = 'left'; ctx.font = '700 15px "Baloo 2", sans-serif';
  ctx.fillStyle = '#ff9b9b'; ctx.fillText(`Anot (oxi hóa):  ${kq.anot} → ${kq.anot}²⁺ + 2e⁻`, 30, 448);
  ctx.fillStyle = '#8fd0ff'; ctx.fillText('Catot (khử):  O₂ + 2H₂O + 4e⁻ → 4OH⁻', 30, 474);
}

function chay() { t += 1.5; ve(); requestAnimationFrame(chay); }

['cap', 'muoi', 'gio'].forEach(id => $(id).addEventListener('input', tinhToan));
$('btnReset').onclick = () => { $('cap').value = 'Zn'; $('muoi').value = 10; $('gio').value = 10; tinhToan(); };
$('btnHD').onclick = () => $('guide').classList.toggle('show');
tinhToan();
chay();
// --- Nút Chạy: tự tăng thời gian ---
const SL = 'day', BUOC = 1;   // MP1: 'day', 1 | MP2: 'ngay', 1 | MP3: 'gio', 2
let timer = null;
function dungChay() { clearInterval(timer); timer = null; $('btnPlay').textContent = '▶ Chạy'; }
$('btnPlay').onclick = () => {
  const s = $(SL);
  if (timer) return dungChay();
  if (+s.value >= +s.max) s.value = s.min;
  $('btnPlay').textContent = '⏸ Dừng';
  timer = setInterval(() => {
    if (+s.value >= +s.max) return dungChay();
    s.value = Math.min(+s.max, +s.value + BUOC);
    s.dispatchEvent(new Event('input'));
  }, 250);
};
const resetCu = $('btnReset').onclick;
$('btnReset').onclick = () => { dungChay(); resetCu(); };