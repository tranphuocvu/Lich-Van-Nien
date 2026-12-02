/* node tests/verify.js : đối chiếu lõi âm lịch + Tài lộc với lịch vạn niên công khai */
var L = require('../lunar.js'), T = require('../tailoc.js'), bad = 0;
function eq(a, b, m) { if (a !== b) { bad++; console.error('FAIL', m, '| có:', a, '| cần:', b); } }
[[30,11,2026,'22/10','Mậu Thân','Thu','Tất','Thiên Hình','Bắc','Đông Nam'],
 [11,7,2026,'27/5','Bính Tuất','Bình','Vị','Thiên Hình'],
 [3,9,2026,'22/7','Canh Thìn','Thành','Khuê','Kim Quỹ'],
 [11,6,2026,'26/4','Bính Thìn','Khai',null,'Tư Mệnh'],
 [30,6,2026,'16/5','Ất Hợi','Chấp',null,'Chu Tước']].forEach(function (t) {
  var i = L.info(t[0], t[1], t[2]), k = t[0] + '/' + t[1] + '/' + t[2];
  eq(i.ld + '/' + i.lm, t[3], k + ' âm lịch'); eq(i.canChiNgay, t[4], k + ' can chi'); eq(i.truc, t[5], k + ' trực');
  if (t[6]) eq(i.sao, t[6], k + ' sao'); eq(i.than, t[7], k + ' hoàng đạo');
  if (t[8]) { eq(i.taiThan, t[8], k + ' tài thần'); eq(i.hyThan, t[9], k + ' hỷ thần'); } });
var P = T.pillars(1980, 8, 20, 2);
eq(T.cc(P.y) + '|' + T.cc(P.m) + '|' + T.cc(P.d) + '|' + T.cc(P.h), 'Canh Thân|Giáp Thân|Ất Sửu|Đinh Sửu', 'tứ trụ 20/08/1980 2h');
eq(P.nap, 'Thạch Lựu Mộc', 'nạp âm'); eq(P.tai, 'Thổ', 'hành tài');
var s = T.score(P, 2026, 11, 30); eq(s.gt.join(','), 'Sửu 1h-3h,Thìn 7h-9h,Mùi 13h-15h,Tuất 19h-21h', 'giờ cầu tài 30/11/2026');
var p = T.parse('20/08/1980 2h'); eq(p.y + '-' + p.m + '-' + p.d + '-' + p.h, '1980-8-20-2', 'parse');
eq(T.cc(T.pillars(2000, 1, 3, null).y), 'Kỷ Mão', 'năm trước Lập xuân dùng năm cũ');
/* Mệnh tính theo năm ÂM LỊCH: 01/02/1990 còn năm Canh Ngọ (Lộ Bàng Thổ), chưa sang Kỷ Tỵ */
eq(T.pillars(1990, 2, 1, null).nap, 'Lộ Bàng Thổ', 'mệnh theo năm âm lịch 01/02/1990');
eq(T.pillars(1990, 6, 6, null).menhHanh, 'Thổ', 'hành mệnh 1990');
/* Khớp biểu đồ mẫu: ngày Can là hành TÀI của mệnh phải là đỉnh (>=70) và cao hơn 3 ngày trước đó */
[['Mộc', 1980, 2026, 12, 10, 'Mậu, Kỷ'], ['Hỏa', 1986, 2026, 12, 12, 'Canh, Tân'], ['Thổ', 1990, 2026, 11, 24, 'Nhâm, Quý'],
 ['Kim', 1984, 2026, 12, 6, 'Giáp, Ất'], ['Thủy', 1982, 2026, 12, 8, 'Bính, Đinh']].forEach(function (t) {
  var Q = T.pillars(t[1], 6, 6, null), a = T.score(Q, t[2], t[3], t[4]), b = T.score(Q, t[2], t[3], t[4] - 3);
  eq(Q.menhHanh, t[0], 'hành mệnh ' + t[1]); eq(Q.canTai, t[5], 'Can tài của mệnh ' + t[0]);
  if (!(a.v >= 70 && a.v > b.v + 5)) { bad++; console.error('FAIL đỉnh tài mệnh', t[0], t[4] + '/' + t[3], a.v, 'trước 3 ngày:', b.v); } });
/* Ngày Can khắc mệnh phải thấp: mệnh Mộc, ngày Canh/Tân (04/12 là Nhâm; 02/12 là Canh) */
var Mo = T.pillars(1980, 6, 6, null); if (T.score(Mo, 2026, 12, 3).v > 42) { bad++; console.error('FAIL ngày khắc mệnh phải thấp'); }
console.log(bad ? bad + ' lỗi' : 'Tất cả đối chiếu đều khớp'); process.exit(bad ? 1 : 0);
