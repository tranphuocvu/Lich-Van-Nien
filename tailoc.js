/* Tài lộc cá nhân theo ngày, dựng trên Lunar (lunar.js). Bản 2.
   Cách tính (theo ngũ hành dân gian, khớp với biểu đồ "Lục Trụ Mệnh Lý" trong ảnh mẫu):
   1. Mệnh = hành của nạp âm NĂM SINH ÂM LỊCH (Canh Thân -> Thạch Lựu Mộc -> hành Mộc). Không dùng nhật chủ nữa.
   2. Mỗi ngày: so hành của Thiên Can ngày (trọng số 75%) và Địa Chi ngày (25%) với hành mệnh.
      Tài (mệnh khắc) = đỉnh cao nhất; Ấn (sinh mệnh) = đỉnh nhỏ; Tỷ = bình; Thực thương = hơi thấp; Quan sát (khắc mệnh) = đáy.
   3. Làm mượt với 2 ngày liền kề (15% - 70% - 15%) như đường cong trong video.
   Hoàng đạo, Trực, sao, ngày kỵ, hợp/xung KHÔNG cộng trừ điểm nữa, chỉ hiển thị để tham khảo.
   Chỉ là công thức tham khảo theo văn hóa dân gian, không có cơ sở khoa học để dự đoán tài chính. */
var TaiLoc = (function (Lunar) {
  var CAN = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
  var CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  var HC = [0,0,1,1,2,2,3,3,4,4], HZ = [4,2,0,0,2,1,1,2,3,3,2,4];
  var EL = ['Mộc','Hỏa','Thổ','Kim','Thủy'];
  var NA = 'Hải Trung Kim,Lư Trung Hỏa,Đại Lâm Mộc,Lộ Bàng Thổ,Kiếm Phong Kim,Sơn Đầu Hỏa,Giản Hạ Thủy,Thành Đầu Thổ,Bạch Lạp Kim,Dương Liễu Mộc,Tuyền Trung Thủy,Ốc Thượng Thổ,Tích Lịch Hỏa,Tùng Bách Mộc,Trường Lưu Thủy,Sa Trung Kim,Sơn Hạ Hỏa,Bình Địa Mộc,Bích Thượng Thổ,Kim Bạch Kim,Phúc Đăng Hỏa,Thiên Hà Thủy,Đại Trạch Thổ,Thoa Xuyến Kim,Tang Đố Mộc,Đại Khê Thủy,Sa Trung Thổ,Thiên Thượng Hỏa,Thạch Lựu Mộc,Đại Hải Thủy'.split(',');
  /* Quan hệ của hành x với mệnh M, theo (x - M) mod 5 trên vòng Mộc-Hỏa-Thổ-Kim-Thủy:
     0 cùng hành (Tỷ) · 1 mệnh sinh x (Thực thương) · 2 mệnh khắc x (TÀI) · 3 x khắc mệnh (Quan sát) · 4 x sinh mệnh (Ấn) */
  var VAL = [58, 42, 100, 15, 70], W = [0.15, 0.7, 0.15];
  var QH = ['Tỷ hòa', 'Thực thương', 'Tài', 'Quan sát', 'Ấn'];
  function mod(a, n) { return ((a % n) + n) % n; }
  function cc(a) { return CAN[a[0]] + ' ' + CHI[a[1]]; }
  function relOf(x, M) { return mod(x - M, 5); }
  function napName(s, b) { for (var i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return NA[i >> 1]; }
  /* Tứ trụ theo tiết khí (kinhDo của Lunar.info: 315 = Lập xuân). hour = 0..23 hoặc null.
     Mệnh (nạp âm) tính theo NĂM ÂM LỊCH (ly) của ngày sinh. */
  function pillars(y, m, d, hour) {
    var n = Lunar.info(d, m, y), yy = (m <= 2 && n.kinhDo < 315) ? y - 1 : y;
    var ys = mod(yy + 6, 10), yb = mod(yy + 8, 12);
    var mb = (Math.floor(mod(n.kinhDo - 315, 360) / 30) + 2) % 12, k = mod(mb - 2, 12);
    var P = { y: [ys, yb], m: [(mod(ys, 5) * 2 + 2 + k) % 10, mb], d: [n.can, n.chi], h: null };
    if (hour != null && !isNaN(hour)) {
      var hb = Math.floor(((hour + 1) % 24) / 2), dc = hour >= 23 ? (n.can + 1) % 10 : n.can;
      P.h = [(mod(dc, 5) * 2 + hb) % 10, hb];
    }
    var ls = mod(n.ly + 6, 10), lb = mod(n.ly + 8, 12);
    P.yl = [ls, lb]; P.ly = n.ly;
    P.nap = napName(ls, lb);
    P.menhHanh = P.nap.split(' ').pop(); P.menh = EL.indexOf(P.menhHanh);
    P.tai = EL[(P.menh + 2) % 5]; P.an = EL[(P.menh + 4) % 5];
    P.canTai = CAN.filter(function (c, i) { return HC[i] === (P.menh + 2) % 5; }).join(', ');
    P.canAn = CAN.filter(function (c, i) { return HC[i] === (P.menh + 4) % 5; }).join(', ');
    P.nhatChu = CAN[n.can] + ' ' + EL[HC[n.can]];
    return P;
  }
  function level(v) { return v >= 62 ? 1 : v <= 42 ? -1 : 0; }
  function hh(s) { return s.replace(/(\d+)-(\d+)$/, '$1h-$2h'); }
  function raw(M, n) { var rs = relOf(HC[n.can], M), rb = relOf(HZ[n.chi], M); return { v: 0.75 * VAL[rs] + 0.25 * VAL[rb], rs: rs, rb: rb }; }
  function shift(y, m, d, k) { var t = new Date(y, m - 1, d + k); return Lunar.info(t.getDate(), t.getMonth() + 1, t.getFullYear()); }
  var TXT = [
    function (a, E, M) { return 'cùng hành mệnh ' + M + ': bình hòa'; },
    function (a, E, M) { return 'hành ' + E + ' do mệnh ' + M + ' sinh ra: hao khí, chi nhiều hơn thu (− nhẹ)'; },
    function (a, E, M) { return 'hành ' + E + ' là hành TÀI của mệnh ' + M + ' (mệnh ' + M + ' khắc ' + E + '): tài vượng (+)'; },
    function (a, E, M) { return 'hành ' + E + ' khắc mệnh ' + M + ': áp lực, dễ hao tài (−)'; },
    function (a, E, M) { return 'hành ' + E + ' sinh mệnh ' + M + ': có Ấn, được trợ lực (+ vừa)'; }
  ];
  /* n: kết quả Lunar.info(d,m,y) nếu đã có (để khỏi tính lại) */
  function score(P, y, m, d, n) {
    n = n || Lunar.info(d, m, y);
    var M = P.menh, Mn = EL[M], c = raw(M, n), p = raw(M, shift(y, m, d, -1)), q = raw(M, shift(y, m, d, 1)), why = [];
    var v = Math.max(0, Math.min(100, Math.round(W[0] * p.v + W[1] * c.v + W[2] * q.v)));
    why.push('Mệnh ' + P.nap + ' (hành ' + Mn + '), hành tài ' + EL[(M + 2) % 5] + ' ứng ngày Can ' + P.canTai);
    why.push('Can ' + CAN[n.can] + ' ' + TXT[c.rs](0, EL[HC[n.can]], Mn));
    why.push('Chi ' + CHI[n.chi] + ' ' + TXT[c.rb](0, EL[HZ[n.chi]], Mn));
    var pn = p.v + q.v - 2 * c.v;
    if (pn > 20) why.push('Ngày liền kề tốt hơn nên kéo điểm lên');
    else if (pn < -20) why.push('Ngày liền kề kém hơn nên kéo điểm xuống');
    why.push((n.hoangDao ? 'Hoàng đạo ' : 'Hắc đạo ') + n.than + ', trực ' + n.truc + ', sao ' + n.sao + (n.ky.length ? ', phạm ' + n.ky.join(', ') : '') + ' (chỉ tham khảo, không tính vào điểm)');
    var gt = n.gio.filter(function (g) { return relOf(HZ[CHI.indexOf(g.split(' ')[0])], M) === 2; }).map(hh);
    return { v: v, lv: level(v), why: why, gt: gt, tai: n.taiThan, hy: n.hyThan, hanhTai: EL[(M + 2) % 5], quanHe: QH[c.rs], canTai: P.canTai, canAn: P.canAn };
  }
  /* "1980-08-20 02:00", "20/08/1980 2h", "20/08/1980" -> {y,m,d,h} */
  function parse(s) {
    s = String(s || '').trim(); var a = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/), b = s.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/), o;
    if (a) o = { y: +a[1], m: +a[2], d: +a[3] }; else if (b) o = { y: +b[3], m: +b[2], d: +b[1] }; else return null;
    if (!(o.y > 1900 && o.y < 2100 && o.m >= 1 && o.m <= 12 && o.d >= 1 && o.d <= 31)) return null;
    var rest = s.replace(a ? a[0] : b[0], ''), h = rest.match(/(\d{1,2})\s*(?:h|:|giờ)/i) || rest.match(/(\d{1,2})/);
    o.h = h ? +h[1] : null; if (o.h != null && o.h > 23) o.h = null; return o;
  }
  var api = { pillars: pillars, score: score, level: level, parse: parse, cc: cc, CAN: CAN, CHI: CHI };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})(typeof Lunar !== 'undefined' ? Lunar : require('./lunar.js'));
