/* Lịch âm Việt Nam (UTC+7) + Can Chi, Trực, Sao, Hoàng đạo */
var Lunar = (function () {
  var TZ = 7;
  function INT(d) { return Math.floor(d); }
  function jdFromDate(dd, mm, yy) {
    var a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    return dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
  }
  function jdToDate(jd) {
    var a = jd + 32044, b = INT((4 * a + 3) / 146097), c = a - INT(b * 146097 / 4);
    var d = INT((4 * c + 3) / 1461), e = c - INT(1461 * d / 4), m = INT((5 * e + 2) / 153);
    return [e - INT((153 * m + 2) / 5) + 1, m + 3 - 12 * INT(m / 10), b * 100 + d - 4800 + INT(m / 10)];
  }
  function NewMoon(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = Math.PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 -= 0.4068 * Math.sin(Mpr * dr) - 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) - 0.0004 * Math.sin(dr * (2 * F + M));
    C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) + 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 += 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
                     : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - dt;
  }
  function SunLon(jdn) {
    var T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = Math.PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr;
    return L - Math.PI * 2 * INT(L / (Math.PI * 2));
  }
  function sunSeg(jd) { return INT(SunLon(jd - 0.5 - TZ / 24) / Math.PI * 6); }
  function sunDeg(jd) { return SunLon(jd - 0.5 - TZ / 24) * 180 / Math.PI; }
  function nmDay(k) { return INT(NewMoon(k) + 0.5 + TZ / 24); }
  function month11(yy) {
    var off = jdFromDate(31, 12, yy) - 2415021, k = INT(off / 29.530588853), nm = nmDay(k);
    if (sunSeg(nm) >= 9) nm = nmDay(k - 1);
    return nm;
  }
  function leapOff(a11) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5), last = 0, i = 1, arc = sunSeg(nmDay(k + i));
    do { last = arc; i++; arc = sunSeg(nmDay(k + i)); } while (arc != last && i < 14);
    return i - 1;
  }
  function solar2lunar(dd, mm, yy) {
    var dn = jdFromDate(dd, mm, yy), k = INT((dn - 2415021.076998695) / 29.530588853);
    var ms = nmDay(k + 1); if (ms > dn) ms = nmDay(k);
    var a11 = month11(yy), b11 = a11, ly;
    if (a11 >= ms) { ly = yy; a11 = month11(yy - 1); } else { ly = yy + 1; b11 = month11(yy + 1); }
    var ld = dn - ms + 1, diff = INT((ms - a11) / 29), leap = 0, lm = diff + 11;
    if (b11 - a11 > 365) {
      var lo = leapOff(a11);
      if (diff >= lo) { lm = diff + 10; if (diff == lo) leap = 1; }
    }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    return { d: ld, m: lm, y: ly, leap: leap, jd: dn };
  }
  function lunar2solar(ld, lm, ly) {
    var a11, b11;
    if (lm < 11) { a11 = month11(ly - 1); b11 = month11(ly); } else { a11 = month11(ly); b11 = month11(ly + 1); }
    var k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853), off = lm - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365 && off >= leapOff(a11)) off += 1;
    return jdToDate(nmDay(k + off) + ld - 1);
  }
  var CAN = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
  var CHI = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  var TRUC = [
    ['Kiến',0,'xuất hành, khai trương nhỏ','động thổ, an táng'],
    ['Trừ',1,'dọn dẹp, chữa bệnh, cúng tế','cưới hỏi, đi xa'],
    ['Mãn',1,'cầu tài, làm lễ, nhập kho','khởi công lớn, an táng'],
    ['Bình',0,'việc thường, sửa chữa nhỏ, đi lại','việc trọng đại'],
    ['Định',1,'cưới hỏi, ký kết, nhận việc','kiện tụng, đi xa'],
    ['Chấp',0,'xây dựng, trồng cấy, lập kế hoạch','di chuyển, khai trương'],
    ['Phá',-1,'phá dỡ, dọn dẹp','cưới hỏi, khai trương, ký kết'],
    ['Nguy',-1,'cúng lễ, cẩn trọng','leo trèo, đi xa, việc mạo hiểm'],
    ['Thành',1,'cưới hỏi, khai trương, nhập học, ký kết','kiện tụng'],
    ['Thu',0,'thu hoạch, thu nợ, nhập hàng','an táng, xuất hành'],
    ['Khai',1,'khai trương, động thổ, xuất hành, cưới hỏi','an táng'],
    ['Bế',-1,'đắp đê, lấp hố, nghỉ ngơi','khai trương, cưới hỏi, xuất hành']
  ];
  var SAO = [['Giác',1],['Cang',-1],['Đê',-1],['Phòng',1],['Tâm',-1],['Vĩ',1],['Cơ',1],['Đẩu',1],['Ngưu',-1],['Nữ',-1],['Hư',-1],['Nguy',-1],['Thất',1],['Bích',1],['Khuê',-1],['Lâu',1],['Vị',1],['Mão',-1],['Tất',1],['Chủy',-1],['Sâm',1],['Tỉnh',1],['Quỷ',-1],['Liễu',-1],['Tinh',-1],['Trương',1],['Dực',-1],['Chẩn',1]];
  var SAO_OFF = 11;
  var THAN = [['Thanh Long',1],['Minh Đường',1],['Thiên Hình',0],['Chu Tước',0],['Kim Quỹ',1],['Thiên Đức',1],['Bạch Hổ',0],['Ngọc Đường',1],['Thiên Lao',0],['Huyền Vũ',0],['Tư Mệnh',1],['Câu Trần',0]];
  var THAN_START = [0, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6, 8, 10]; /* tháng âm 1..12 -> chi của ngày Thanh Long (Tý=0) */
  var GIO_HD = [[0,1,3,6,8,9],[2,3,5,8,10,11],[0,1,4,5,7,10],[0,2,3,6,7,9],[2,4,5,8,9,11],[1,4,6,7,10,11]];
  function baseInfo(d, m, y) {
    var l = solar2lunar(d, m, y), jd = l.jd;
    var chi = (jd + 1) % 12, can = (jd + 9) % 10;
    var mChi = (INT(((sunDeg(jd) - 315 + 360) % 360) / 30) + 2) % 12;
    var tr = TRUC[(chi - mChi + 12) % 12];
    var sIdx = (jd + SAO_OFF) % 28, sao = SAO[sIdx];
    var tIdx = (chi - THAN_START[l.m] + 12) % 12, than = THAN[tIdx];
    var score = than[1] + sao[1] + tr[1];
    var gio = GIO_HD[chi % 6].map(function (i) {
      return CHI[i] + ' ' + ((i * 2 + 23) % 24) + '-' + ((i * 2 + 1) % 24);
    });
    return {
      ld: l.d, lm: l.m, ly: l.y, leap: l.leap, jd: jd,
      canChiNgay: CAN[can] + ' ' + CHI[chi],
      canChiThang: CAN[(l.y * 12 + l.m + 3) % 10] + ' ' + CHI[(l.m + 1) % 12],
      canChiNam: CAN[(l.y + 6) % 10] + ' ' + CHI[(l.y + 8) % 12],
      truc: tr[0], trucR: tr[1], nen: tr[2], tranh: tr[3],
      sao: sao[0], saoR: sao[1], than: than[0], hoangDao: than[1] === 1,
      gio: gio, score: score, rating: score >= 2 ? 1 : score <= -2 ? -1 : 0
    };
  }

  var HC = ['Mộc','Mộc','Hỏa','Hỏa','Thổ','Thổ','Kim','Kim','Thủy','Thủy'];
  var HZ = ['Thủy','Thổ','Mộc','Mộc','Thổ','Hỏa','Hỏa','Thổ','Kim','Kim','Thổ','Thủy'];
  var SINH = {Mộc:'Hỏa',Hỏa:'Thổ',Thổ:'Kim',Kim:'Thủy',Thủy:'Mộc'}, KHAC = {Mộc:'Thổ',Thổ:'Thủy',Thủy:'Hỏa',Hỏa:'Kim',Kim:'Mộc'};
  var NAP = ['Hải trung kim','Lô trung hỏa','Đại lâm mộc','Lộ bàng thổ','Kiếm phong kim','Sơn đầu hỏa','Giản hạ thủy','Thành đầu thổ','Bạch lạp kim','Dương liễu mộc','Tuyền trung thủy','Ốc thượng thổ','Tích lịch hỏa','Tùng bách mộc','Trường lưu thủy','Sa trung kim','Sơn hạ hỏa','Bình địa mộc','Bích thượng thổ','Kim bạch kim','Phú đăng hỏa','Thiên hà thủy','Đại trạch thổ','Thoa xuyến kim','Tang đố mộc','Đại khê thủy','Sa trung thổ','Thiên thượng hỏa','Thạch lựu mộc','Đại hải thủy'];
  var TIET = ['Xuân phân','Thanh minh','Cốc vũ','Lập hạ','Tiểu mãn','Mang chủng','Hạ chí','Tiểu thử','Đại thử','Lập thu','Xử thử','Bạch lộ','Thu phân','Hàn lộ','Sương giáng','Lập đông','Tiểu tuyết','Đại tuyết','Đông chí','Tiểu hàn','Đại hàn','Lập xuân','Vũ thủy','Kinh trập'];
  var SAO_E = ['Mộc','Kim','Thổ','Nhật','Nguyệt','Hỏa','Thủy','Mộc','Kim','Thổ','Nhật','Nguyệt','Hỏa','Thủy','Mộc','Kim','Thổ','Nhật','Nguyệt','Hỏa','Thủy','Mộc','Kim','Thổ','Nhật','Nguyệt','Hỏa','Thủy'];
  var HYTHAN = ['Đông Bắc','Tây Bắc','Tây Nam','Chính Nam','Đông Nam','Đông Bắc','Tây Bắc','Tây Nam','Chính Nam','Đông Nam'];
  var TAITHAN = ['Đông Nam','Đông Nam','Đông','Đông','Bắc','Bắc','Tây Nam','Tây Nam','Tây','Tây'];
  var BP_CAN = ['Không nên mở kho, dễ hao tài vật','Không nên trồng cây, cây khó lớn','Không nên sửa bếp, dễ gặp hỏa hoạn','Không nên cạo đầu, dễ sinh mụn nhọt','Không nên nhận ruộng đất, dễ bất lợi','Không nên phá hủy giấy tờ, khế ước','Không nên quay tơ, dệt cửi, dễ hư hại','Không nên làm tương, dễ hỏng','Không nên tháo nước, đắp bờ, khó thông','Không nên kiện tụng, dễ yếu thế'];
  var BP_CHI = ['Không nên xem bói, tự rước họa','Không nên đội mũ, nhận chức','Không nên tế tự, thần không chứng','Không nên đào giếng, nước kém','Không nên khóc lóc, dễ gặp tang','Không nên đi xa, dễ thất thoát tài vật','Không nên lợp nhà, dễ phải làm lại','Không nên uống thuốc lạ','Không nên kê giường, dễ bất an','Không nên mời khách, dễ chia ly','Không nên ăn thịt chó, dễ gặp điều lạ','Không nên cưới gả, dễ chia ly'];
  var DCK = {1:[13],2:[11],3:[9],4:[7],5:[5],6:[3],7:[8,29],8:[27],9:[25],10:[23],11:[21],12:[19]};
  function mod(a, n) { return ((a % n) + n) % n; }
  function info(d, m, y) {
    var r = baseInfo(d, m, y), jd = r.jd, can = mod(jd + 9, 10), chi = mod(jd + 1, 12);
    var nx = jdToDate(jd + 1), nl = solar2lunar(nx[0], nx[1], nx[2]);
    var ky = [];
    if ([5, 14, 23].indexOf(r.ld) >= 0) ky.push('Nguyệt kỵ');
    if (nl.d === 1) ky.push('Nguyệt tận');
    if ([3, 7, 13, 18, 22, 27].indexOf(r.ld) >= 0) ky.push('Tam nương');
    if ((DCK[r.lm] || []).indexOf(r.ld) >= 0) ky.push('Dương Công kỵ nhật');
    var k = 0; while (k < 60 && !(k % 10 === can && k % 12 === chi)) k++;
    var nap = NAP[Math.floor(k / 2)], hc = HC[can], hz = HZ[chi], rl;
    if (hc === hz) rl = ['Can Chi tương đồng (' + hc + ')', 'ngày cát'];
    else if (SINH[hc] === hz) rl = ['Can sinh Chi (' + hc + ' sinh ' + hz + ')', 'ngày cát'];
    else if (SINH[hz] === hc) rl = ['Chi sinh Can (' + hz + ' sinh ' + hc + ')', 'ngày cát'];
    else if (KHAC[hc] === hz) rl = ['Can khắc Chi (' + hc + ' khắc ' + hz + ')', 'ngày bình'];
    else rl = ['Chi khắc Can (' + hz + ' khắc ' + hc + ')', 'ngày hung'];
    var th = mod(chi, 4), tam = [CHI[mod(chi + 4, 12)], CHI[mod(chi + 8, 12)]];
    var gioSet = {}; r.gio.forEach(function (g) { gioSet[g.split(' ')[0]] = 1; });
    var hac = []; for (var i = 0; i < 12; i++) if (!gioSet[CHI[i]]) hac.push(CHI[i] + ' ' + ((i * 2 + 23) % 24) + '-' + ((i * 2 + 1) % 24));
    var deg = sunDeg(jd), ti = Math.floor(deg / 15) % 24;
    var diem = (r.hoangDao ? 2 : -1) + r.saoR + r.trucR - ky.length;
    var x = {
      can: can, chi: chi, ky: ky, napAm: nap, hanhNgay: hc, quanHe: rl[0], quanHeCat: rl[1],
      lucHop: CHI[mod(13 - chi, 12)], tamHop: tam, tamHopCuc: ['Thủy','Kim','Hỏa','Mộc'][th],
      xung: CHI[mod(chi + 6, 12)], hai: CHI[mod(7 - chi, 12)],
      pha: CHI[[9,4,11,6,1,8,3,10,5,0,7,2][chi]],
      hyThan: HYTHAN[can], taiThan: TAITHAN[can], bpCan: BP_CAN[can], bpChi: BP_CHI[chi],
      gioHac: hac, tiet: TIET[ti], kinhDo: ti * 15, saoHanh: SAO_E[mod(jd + SAO_OFF, 28)],
      diem: diem, danhGia: diem >= 4 ? 'Rất tốt' : diem >= 2 ? 'Tốt' : diem >= 0 ? 'Bình thường' : 'Xấu',
      dayCan: can
    };
    for (var key in x) r[key] = x[key];
    return r;
  }
  function gioHienTai(jd, hour) {
    var idx = Math.floor((hour + 1) / 2) % 12, c = mod(jd + 9 + (hour >= 23 ? 1 : 0), 10);
    return CAN[(mod(c, 5) * 2 + idx) % 10] + ' ' + CHI[idx];
  }
  var api = { info: info, gioHienTai: gioHienTai, solar2lunar: solar2lunar, lunar2solar: lunar2solar };
  return api;
})();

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
  return api;
})(Lunar);

/* ===== Widget Lịch Vạn Niên (bản 4: Tài lộc theo mệnh) ===== */
var APP_URL = 'https://lich-van-nien-pied.vercel.app';
var now = new Date(), D = now.getDate(), M = now.getMonth() + 1, Y = now.getFullYear();
var n = Lunar.info(D, M, Y);
var WDL = ['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
var fam = config.widgetFamily || 'medium';
function C(l, d) { return Color.dynamic(new Color(l), new Color(d)); }
var INK = C('#12231D', '#F3F0E8'), MUT = C('#54665E', '#A8B5AE'), PRI = C('#1F6B5A', '#6FD1B4');
var GOOD = C('#1B4B80', '#6CC0E0'), BAD = C('#C2410C', '#F29A66');
function T(st, txt, size, bold, col, lines) {
  var x = st.addText(txt);
  x.font = bold ? Font.boldSystemFont(size) : Font.systemFont(size);
  x.textColor = col; x.lineLimit = lines || 1; x.minimumScaleFactor = 0.7;
  return x;
}
function hh(a) { return a.map(function (x) { return x.replace(/(\d+)-(\d+)$/, '$1h-$2h'); }); }
var saoTxt = 'Sao ' + n.sao + (n.saoR > 0 ? ' (tốt)' : ' (xấu)');
var saoCol = n.saoR > 0 ? GOOD : BAD;
var trucTxt = 'Trực ' + n.truc + (n.trucR > 0 ? ' (tốt)' : n.trucR < 0 ? ' (xấu)' : '');
var trucCol = n.trucR > 0 ? GOOD : n.trucR < 0 ? BAD : MUT;
var hdTxt = (n.hoangDao ? 'Hoàng đạo: ' : 'Hắc đạo: ') + n.than;
var hdCol = n.hoangDao ? GOOD : BAD;
var kyTxt = n.ky.length ? 'Phạm kỵ: ' + n.ky.join(', ') : 'Không phạm ngày kỵ';
var kyCol = n.ky.length ? BAD : MUT;
/* Tài lộc: đặt Parameter của widget = ngày giờ sinh, ví dụ 1980-08-20 02:00 hoặc 20/08/1980 2h */
var BIRTH = (args.widgetParameter ? TaiLoc.parse(args.widgetParameter) : null);
var tl = BIRTH ? TaiLoc.score(TaiLoc.pillars(BIRTH.y, BIRTH.m, BIRTH.d, BIRTH.h), Y, M, D, n) : null;
var tlCol = tl ? (tl.lv > 0 ? C('#1E8E3E', '#6FCF74') : tl.lv < 0 ? C('#C62828', '#FF8A80') : MUT) : MUT;
function tlBar(v) { var k = Math.round(v / 10); return new Array(k + 1).join('█') + new Array(11 - k).join('░'); }
var w = new ListWidget();
w.backgroundColor = C('#EAF3EE', '#13201B');
w.setPadding(12, 14, 12, 14);
if (APP_URL) w.url = APP_URL + (tl ? '/#tl' : '');

function left(st) {
  T(st, WDL[now.getDay()].toUpperCase(), 11, true, PRI);
  var r = st.addStack(); r.centerAlignContent();
  T(r, String(D), 40, true, INK);
  r.addSpacer(6);
  var q = r.addStack(); q.layoutVertically();
  T(q, 'Tháng ' + M, 12, true, INK);
  T(q, String(Y), 11, false, MUT);
  T(st, 'Âm lịch ' + n.ld + '/' + n.lm + (n.leap ? ' nhuận' : ''), 13, true, PRI);
  T(st, 'Ngày ' + n.canChiNgay, 11, false, MUT);
  st.addSpacer(2);
  T(st, saoTxt, 11, true, saoCol);
  T(st, trucTxt, 11, true, trucCol);
  if (tl) T(st, 'Tài lộc ' + tl.v + ' ' + tlBar(tl.v), 10, true, tlCol);
}
function section(st, title, txt, col, lines) {
  T(st, title, 10, true, MUT);
  T(st, txt, 11, false, col || INK, lines || 1);
  st.addSpacer(3);
}
if (fam.indexOf('accessory') === 0) {
  var al = 'Âm ' + n.ld + '/' + n.lm + ' · ' + n.canChiNgay;
  if (fam === 'accessoryInline') { w.addText(tl ? 'Tài lộc ' + tl.v + ' · ' + al : al); }
  else if (fam === 'accessoryCircular') { var cx = w.addText(tl ? String(tl.v) : String(n.ld)); cx.font = Font.boldSystemFont(24); cx.centerAlignText(); }
  else {
    var l1 = w.addText(al); l1.font = Font.boldSystemFont(12);
    var l2 = w.addText(tl ? 'Tài lộc ' + tl.v + ' ' + tlBar(tl.v) : trucTxt + ' · ' + saoTxt); l2.font = Font.systemFont(11);
    var l3 = w.addText(tl ? 'Giờ cầu tài: ' + (tl.gt.length ? tl.gt.join(' · ') : 'không có') : hdTxt); l3.font = Font.systemFont(10); l3.minimumScaleFactor = 0.6; l3.lineLimit = 1;
  }
} else if (fam === 'small') {
  var s = w.addStack(); s.layoutVertically(); left(s);
} else if (fam === 'large' || fam === 'extraLarge') {
  var top = w.addStack(); top.topAlignContent();
  var a1 = top.addStack(); a1.layoutVertically(); a1.size = new Size(140, 0); left(a1);
  top.addSpacer(10);
  var b1 = top.addStack(); b1.layoutVertically();
  T(b1, hdTxt, 12, true, hdCol);
  T(b1, 'Tháng ' + n.canChiThang, 11, false, INK);
  T(b1, 'Năm ' + n.canChiNam, 11, false, INK);
  T(b1, 'Tiết ' + n.tiet + ' (' + n.kinhDo + '°)', 11, false, MUT);
  T(b1, kyTxt, 11, true, kyCol, 2);
  w.addSpacer(8);
  var g = w.addStack(); g.layoutVertically();
  section(g, 'Giờ hoàng đạo', hh(n.gio).join('  ·  '), GOOD, 2);
  section(g, 'Giờ hắc đạo', hh(n.gioHac).join('  ·  '), BAD, 2);
  section(g, 'Hướng xuất hành', 'Hỷ thần: ' + n.hyThan + '  ·  Tài thần: ' + n.taiThan);
  section(g, 'Nạp âm', n.napAm.charAt(0).toUpperCase() + n.napAm.slice(1) + '  ·  Xung ' + n.xung);
  if (tl) section(g, 'Tài lộc của bạn: ' + tl.v + ' điểm  ' + tlBar(tl.v), 'Tài thần: ' + tl.tai + '  ·  Giờ cầu tài: ' + (tl.gt.length ? tl.gt.join('  ·  ') : 'không có'), tlCol, 2);
  section(g, 'Nên làm', n.nen, INK, 2);
  section(g, 'Nên tránh', n.tranh, MUT, 2);
} else {
  var row = w.addStack(); row.topAlignContent();
  var a = row.addStack(); a.layoutVertically(); a.size = new Size(140, 0); left(a);
  row.addSpacer(10);
  var b = row.addStack(); b.layoutVertically();
  T(b, hdTxt, 12, true, hdCol);
  b.addSpacer(3);
  T(b, 'Giờ hoàng đạo', 10, true, MUT);
  var h = hh(n.gio);
  T(b, h.slice(0, 3).join('  ·  '), 10.5, false, INK);
  T(b, h.slice(3).join('  ·  '), 10.5, false, INK);
  b.addSpacer(3);
  T(b, 'Hỷ thần: ' + n.hyThan + '  ·  Tài thần: ' + n.taiThan, 10.5, false, INK);
  T(b, kyTxt, 10.5, true, kyCol);
  b.addSpacer(3);
  if (tl) T(b, 'Giờ cầu tài: ' + (tl.gt.length ? tl.gt.join(' · ') : 'không có'), 10.5, true, tlCol, 2);
  else T(b, 'Nên: ' + n.nen, 10.5, false, MUT, 2);
}
w.refreshAfterDate = new Date(Y, M - 1, D + 1, 0, 5, 0);
if (config.runsInWidget) { Script.setWidget(w); }
else if (fam === 'small') { await w.presentSmall(); }
else if (fam === 'large' || fam === 'extraLarge') { await w.presentLarge(); }
else { await w.presentMedium(); }
Script.complete();
