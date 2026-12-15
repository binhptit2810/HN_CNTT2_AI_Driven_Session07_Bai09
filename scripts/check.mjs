// Kiểm API theo spec. Dùng: node scripts/check.mjs old|new   (server phải đang chạy ở :5191, DB mới)
const BASE = 'http://localhost:5191';
const mode = process.argv[2] || 'old';

const api = async (method, path, body) => {
  const response = await fetch(BASE + path, {
    method,
    headers: {'content-type': 'application/json'},
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  return {status: response.status, json};
};
const book = (roomId, date, startTime, endTime) =>
  api('POST', '/api/bookings', {roomId, owner: 'Nam', title: `test ${startTime}-${endTime}`, date, startTime, endTime});
const reschedule = (id, startTime, endTime) => api('PATCH', `/api/bookings/${id}/reschedule`, {startTime, endTime});
const list = async () => (await api('GET', '/api/bookings')).json;
const findByTitle = async (title) => (await list()).find((b) => b.title === title);

const SEN = 1, TRUC = 2, MAI = 3;
const results = [];
const check = (id, what, expected, actual, pass, note = '') => {
  results.push({id, what, expected, actual, ok: pass});
  console.log(`${pass ? 'ĐẠT   ' : 'KHÔNG ĐẠT'} | ${id} | ${what} | phải thấy: ${expected} | thấy: ${actual}${note ? ' | ' + note : ''}`);
};
const rejected = (r) => r.status === 400 || r.status === 409;
const show = (r) => `HTTP ${r.status}${r.json.error ? ' "' + r.json.error + '"' : ''}`;

async function createSeed(roomId, date, s, e) {
  const r = await book(roomId, date, s, e);
  if (r.status !== 201) throw new Error(`seed fail ${show(r)}`);
  return (await list()).find((b) => b.roomId === roomId && b.date === date);
}

if (mode === 'old') {
  // Tiêu chí 1
  let r = await book(SEN, '2026-12-20', '09:00', '11:00');
  check('TC1a', 'Sen 09:00-11:00 (2h)', 'thành công', show(r), r.status === 201);
  r = await book(SEN, '2026-12-21', '09:00', '11:01');
  check('TC1b', 'Sen 09:00-11:01 (2h01)', 'từ chối', show(r), rejected(r));
  // Tiêu chí 2
  r = await book(SEN, '2026-12-22', '09:00', '09:15');
  check('TC2a', 'Sen 09:00-09:15 (15 phút)', 'thành công', show(r), r.status === 201);
  r = await book(SEN, '2026-12-23', '09:00', '09:14');
  check('TC2b', 'Sen 09:00-09:14 (14 phút)', 'từ chối', show(r), rejected(r));
  // Tiêu chí 3
  const base = await createSeed(SEN, '2026-12-24', '10:00', '11:00');
  r = await reschedule(base.id, '08:00', '12:00');
  const after = (await list()).filter((b) => b.date === '2026-12-24');
  const kept = after.length === 1 && after[0].id === base.id && after[0].startTime === '10:00' && after[0].endTime === '11:00';
  check('TC3', 'Đổi giờ lịch 10:00-11:00 thành 08:00-12:00 (4h)', 'từ chối, lịch cũ giữ nguyên',
    `${show(r)}; lịch hiện có: ${after.map((b) => `${b.startTime}-${b.endTime}`).join(', ')}`, rejected(r) && kept);
} else {
  // Bảng thử nghiệm của đề + các trường hợp spec mới
  let r = await book(MAI, '2026-12-20', '09:00', '13:00');
  check('N1', 'Phòng Mai đặt mới 4 giờ', 'thành công', show(r), r.status === 201);
  r = await book(MAI, '2026-12-21', '09:00', '13:01');
  check('N2', 'Phòng Mai đặt mới 4 giờ 1 phút', 'từ chối, lời báo nêu 4 giờ', show(r), rejected(r) && /4 giờ/.test(r.json.error || ''));
  r = await book(SEN, '2026-12-22', '09:00', '11:00');
  check('N3', 'Phòng Sen đặt mới 2 giờ', 'thành công', show(r), r.status === 201);
  r = await book(SEN, '2026-12-23', '09:00', '11:01');
  check('N4', 'Phòng Sen đặt mới 2 giờ 1 phút', 'từ chối, lời báo nêu 2 giờ', show(r), rejected(r) && /2 giờ/.test(r.json.error || ''));
  r = await book(TRUC, '2026-12-24', '09:00', '11:01');
  check('N5', 'Phòng Trúc đặt mới 2 giờ 1 phút', 'từ chối', show(r), rejected(r));
  r = await book(MAI, '2026-12-25', '09:00', '09:14');
  check('N6', 'Phòng Mai đặt mới 14 phút', 'từ chối (tối thiểu 15 phút)', show(r), rejected(r));

  // Đổi giờ: Phòng Sen 2h01 -> từ chối, lịch cũ còn
  const sen = await createSeed(SEN, '2026-12-26', '10:00', '11:00');
  r = await reschedule(sen.id, '09:00', '11:01');
  let now = (await list()).filter((b) => b.date === '2026-12-26');
  check('N7', 'Phòng Sen đổi giờ thành 2 giờ 1 phút', 'từ chối, lịch cũ còn',
    `${show(r)}; lịch hiện có: ${now.map((b) => `#${b.id} ${b.startTime}-${b.endTime}`).join(', ')}`,
    rejected(r) && now.length === 1 && now[0].id === sen.id && now[0].startTime === '10:00' && now[0].endTime === '11:00');
  // Đổi giờ Sen 2h -> thành công
  r = await reschedule(sen.id, '09:00', '11:00');
  check('N8', 'Phòng Sen đổi giờ thành đúng 2 giờ', 'thành công', show(r), r.status === 200);

  // Đổi giờ Mai: 4h ok, 4h01 từ chối
  const mai = await createSeed(MAI, '2026-12-27', '10:00', '11:00');
  r = await reschedule(mai.id, '09:00', '13:00');
  check('N9', 'Phòng Mai đổi giờ thành 4 giờ', 'thành công', show(r), r.status === 200);
  const mai2 = (await list()).find((b) => b.date === '2026-12-27' && b.roomId === MAI);
  r = await reschedule(mai2.id, '09:00', '13:01');
  now = (await list()).filter((b) => b.date === '2026-12-27');
  check('N10', 'Phòng Mai đổi giờ thành 4 giờ 1 phút', 'từ chối, lịch cũ còn (09:00-13:00)',
    `${show(r)}; lịch hiện có: ${now.map((b) => `${b.startTime}-${b.endTime}`).join(', ')}`,
    rejected(r) && now.length === 1 && now[0].startTime === '09:00' && now[0].endTime === '13:00');
  // Đổi giờ tối thiểu 15 phút
  r = await reschedule(mai2.id, '09:00', '09:14');
  check('N11', 'Phòng Mai đổi giờ thành 14 phút', 'từ chối (trước đây đổi giờ không kiểm)', show(r), rejected(r));

  // Lịch dài đã có từ trước (chèn thẳng vào DB, như dữ liệu cũ): Sen 3 giờ
  const {DatabaseSync} = await import('node:sqlite');
  const {fileURLToPath} = await import('node:url');
  const dbFile = fileURLToPath(new URL('../app/server/data.db', import.meta.url));
  const raw = new DatabaseSync(dbFile);
  raw.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)')
    .run(SEN, 'Nam', 'lich dai co san', '2026-12-28', '09:00', '12:00');
  raw.close();
  const legacy = await findByTitle('lich dai co san');
  check('N12', 'Lịch Sen 3 giờ đã có từ trước', 'vẫn hiển thị nguyên 09:00-12:00',
    legacy ? `${legacy.startTime}-${legacy.endTime}` : 'không thấy', legacy?.startTime === '09:00' && legacy?.endTime === '12:00');
  r = await reschedule(legacy.id, '09:00', '11:30');
  now = (await list()).filter((b) => b.date === '2026-12-28');
  check('N13', 'Đổi giờ lịch Sen 3 giờ cũ thành 2 giờ 30', 'từ chối, lịch cũ còn nguyên 3 giờ',
    `${show(r)}; lịch hiện có: ${now.map((b) => `${b.startTime}-${b.endTime}`).join(', ')}`,
    rejected(r) && now.length === 1 && now[0].endTime === '12:00');
  r = await reschedule(legacy.id, '09:00', '11:00');
  check('N14', 'Đổi giờ lịch Sen 3 giờ cũ thành 2 giờ', 'thành công', show(r), r.status === 200);
}

const failed = results.filter((x) => !x.ok);
console.log(`\nTổng: ${results.length - failed.length}/${results.length} đạt`);
process.exitCode = failed.length ? 1 : 0;
