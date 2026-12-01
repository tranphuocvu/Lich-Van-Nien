/* Tài lộc cá nhân theo ngày, dựng trên Lunar (lunar.js).
   Điểm là công thức tự đặt, chỉ để tham khảo theo văn hóa dân gian, không có cơ sở khoa học. */
var TaiLoc = (function (Lunar) {
  var CAN = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
  var CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  var HC = [0,0,1,1,2,2,3,3,4,4], HZ = [4,2,0,0,2,1,1,2,3,3,2,4];
  var EL = ['Mộc','Hỏa','Thổ','Kim','Thủy'];
  var LH = [1,0,11,10,9,8,7,6,5,4,3,2];
  var NA = 'Hải Trung Kim,Lư Trung Hỏa,Đại Lâm Mộc,Lộ Bàng Thổ,Kiếm Phong Kim,Sơn Đầu Hỏa,Giản Hạ Thủy,Thành Đầu Thổ,Bạch Lạp Kim,Dương Liễu Mộc,Tuyền Trung Thủy,Ốc Thượng Thổ,Tích Lịch Hỏa,Tùng Bách Mộc,Trường Lưu Thủy,Sa Trung Kim,Sơn Hạ Hỏa,Bình Địa Mộc,Bích Thượng Thổ,Kim Bạch Kim,Phúc Đăng Hỏa,Thiên Hà Thủy,Đại Trạch Thổ,Thoa Xuyến Kim,Tang Đố Mộc,Đại Khê Thủy,Sa Trung Thổ,Thiên Thượng Hỏa,Thạch Lựu Mộc,Đại Hải Thủy'.split(',');
  /* Chỉ tính điểm cho các sao đã đối chiếu được với lịch vạn niên; sao khác chỉ hiển thị, không cộng trừ */
  var SAO_OK = { 'Cang': -1, 'Phòng': 1, 'Khuê': -1, 'Vị': 1, 'Tất': 1 };
  /* Trực: riêng cho tài lộc, Thu (thu tiền, đòi nợ) tính là tốt */
  var TRUC_W = { 'Trừ': 1, 'Mãn': 1, 'Định': 1, 'Thành': 1, 'Thu': 1, 'Khai': 1, 'Phá': -1, 'Nguy': -1, 'Bế': -1 };
  function mod(a, n) { return ((a % n) + n) % n; }
  function cc(a) { return CAN[a[0]] + ' ' + CHI[a[1]]; }
  function napName(s, b) { for (var i = 0; i < 60; i++) if (i % 10 === s && i % 12 === b) return NA[i >> 1]; }
  /* Tứ trụ theo tiết khí (kinhDo của Lunar.info: 315 = Lập xuân). hour = 0..23 hoặc null */
  function pillars(y, m, d, hour) {
    var n = Lunar.info(d, m, y), yy = (m <= 2 && n.kinhDo < 315) ? y - 1 : y;
    var ys = mod(yy + 6, 10), yb = mod(yy + 8, 12);
    var mb = (Math.floor(mod(n.kinhDo - 315, 360) / 30) + 2) % 12, k = mod(mb - 2, 12);
    var P = { y: [ys, yb], m: [(mod(ys, 5) * 2 + 2 + k) % 10, mb], d: [n.can, n.chi], h: null };
    if (hour != null && !isNaN(hour)) {
      var hb = Math.floor(((hour + 1) % 24) / 2), dc = hour >= 23 ? (n.can + 1) % 10 : n.can;
      P.h = [(mod(dc, 5) * 2 + hb) % 10, hb];
    }
    P.nap = napName(ys, yb); P.nhatChu = CAN[n.can] + ' ' + EL[HC[n.can]]; P.tai = EL[(HC[n.can] + 2) % 5];
    return P;
  }
  function rel(x, E) { return x === (E + 2) % 5 ? 2 : x === (E + 4) % 5 ? 1 : x === E ? 0.8 : x === (E + 3) % 5 ? -1.5 : 0; }
  function level(v) { return v >= 62 ? 1 : v <= 42 ? -1 : 0; }
  function hh(s) { return s.replace(/(\d+)-(\d+)$/, '$1h-$2h'); }
  /* n: kết quả Lunar.info(d,m,y) nếu đã có (để khỏi tính lại) */
  function score(P, y, m, d, n) {
    n = n || Lunar.info(d, m, y);
    var E = HC[P.d[0]], r = 0, why = [];
    [['Can ' + CAN[n.can], HC[n.can]], ['Chi ' + CHI[n.chi], HZ[n.chi]]].forEach(function (p) {
      var v = rel(p[1], E); r += v;
      if (v === 2) why.push(p[0] + ' mang hành ' + EL[p[1]] + ': đúng hành tài của bạn (+)');
      else if (v === 1) why.push(p[0] + ' hành ' + EL[p[1]] + ' sinh trợ bạn (+)');
      else if (v > 0) why.push(p[0] + ' cùng hành với bạn (+ nhẹ)');
      else if (v < 0) why.push(p[0] + ' hành ' + EL[p[1]] + ' khắc nhật chủ (−)');
    });
    [[P.d[1], 'ngày sinh'], [P.y[1], 'năm sinh']].forEach(function (p) {
      var ub = p[0];
      if (LH[ub] === n.chi) { r += 2; why.push('Lục hợp với chi ' + p[1] + ' (+)'); }
      else if (ub % 4 === n.chi % 4 && ub !== n.chi) { r += 1.5; why.push('Tam hợp với chi ' + p[1] + ' (+)'); }
      else if ((ub + 6) % 12 === n.chi) { r -= 2.5; why.push('Xung với chi ' + p[1] + ' (−)'); }
    });
    r += (TRUC_W[n.truc] || 0) * 0.7 + (n.hoangDao ? 0.7 : -0.7) + (SAO_OK[n.sao] || 0) * 0.5;
    why.push((n.hoangDao ? 'Hoàng đạo ' : 'Hắc đạo ') + n.than + ', trực ' + n.truc + ', sao ' + n.sao + (n.ky.length ? ', phạm ' + n.ky.join(', ') : ''));
    var v = Math.max(0, Math.min(100, Math.round(50 + r * 9)));
    var gt = n.gio.filter(function (g) { return rel(HZ[CHI.indexOf(g.split(' ')[0])], E) === 2; }).map(hh);
    return { v: v, lv: level(v), why: why, gt: gt, tai: n.taiThan, hy: n.hyThan, hanhTai: EL[(E + 2) % 5] };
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
