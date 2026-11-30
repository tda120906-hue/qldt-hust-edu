// Các thay đổi dữ liệu chạy một lần khi server khởi động.
// Server ghi id của migration đã chạy vào db.appliedMigrations nên không chạy lại,
// và admin xoá dữ liệu sau đó thì cũng không bị thêm lại.

function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

module.exports = [
  {
    id: '2026-12-01-them-hoc-phan-hk20261',
    run(db) {
      const termName = 'Học kỳ 1 - Năm học 2026-2027';
      let term = db.terms.find(t => t.name === termName);
      if (!term) {
        term = { id: newId('t'), name: termName, courses: [] };
        db.terms.unshift(term);
      }
      // Để trống điểm để người dùng kiểm thử; tên/TC chưa chắc thì admin sửa lại trên web
      const courses = [
        ['CH3130', 'Thí nghiệm Hóa vô cơ', 1],
        ['CH3220', 'Hóa hữu cơ', 3],
        ['CH3454', 'Phương pháp số trong công nghệ hóa học', 3],
        ['CH4800', '', 0],
        ['CH4801', '', 0],
        ['EE2090', 'Kỹ thuật Điện và Điều khiển quá trình', 2],
        ['SSH1151', 'Tư tưởng Hồ Chí Minh', 2]
      ];
      courses.forEach(([code, name, credits]) => {
        if (term.courses.some(c => c.code === code)) return;
        term.courses.push({ id: newId('c'), code, name, credits, ckWeight: 0.7, scores: [] });
      });
    }
  },
  {
    id: '2026-12-01-ten-ch4800-ch4801',
    run(db) {
      // Người dùng cho biết tên và số tín chỉ; chỉ sửa những môn còn để trống tên
      const info = { CH4800: ['Hóa keo', 2], CH4801: ['Kỹ thuật xúc tác', 2] };
      db.terms.forEach(term => term.courses.forEach(c => {
        if (!info[c.code] || c.name) return;
        [c.name, c.credits] = info[c.code];
      }));
    }
  },
  {
    id: '2026-12-01-trang-thai-da-gui-ban-dt',
    run(db) {
      // Người dùng yêu cầu: các môn đã có điểm đều để trạng thái "Đã gửi Ban ĐT" (điểm TN không ghi trạng thái)
      db.terms.forEach(term => term.courses.forEach(c => c.scores.forEach(s => {
        if (!s.label.startsWith('TN')) s.note = 'Đã gửi Ban ĐT';
      })));
    }
  }
];
