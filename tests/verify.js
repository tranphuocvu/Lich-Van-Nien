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
console.log(bad ? bad + ' lỗi' : 'Tất cả đối chiếu đều khớp'); process.exit(bad ? 1 : 0);
