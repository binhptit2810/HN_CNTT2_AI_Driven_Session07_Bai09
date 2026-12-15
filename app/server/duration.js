export const MIN_MINUTES = 15;
export const DEFAULT_MAX_MINUTES = 120;

// Giới hạn tối đa theo mã phòng (spec v2). Phòng không có trong bảng dùng mức mặc định.
// 3 = Phòng Mai (đào tạo). Phòng Sen (1) và Phòng Trúc (2) giữ 2 giờ.
const MAX_MINUTES_BY_ROOM = {3: 240};

export const getMaxMinutes = (roomId) => MAX_MINUTES_BY_ROOM[Number(roomId)] ?? DEFAULT_MAX_MINUTES;

const toMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

const formatHours = (minutes) => `${minutes / 60} giờ`;

export function checkDuration(roomId, roomName, startTime, endTime) {
  const length = toMinutes(endTime) - toMinutes(startTime);
  if (length < MIN_MINUTES) return 'Mỗi lịch cần dài ít nhất 15 phút';
  const maxMinutes = getMaxMinutes(roomId);
  if (length > maxMinutes) return `${roomName || 'Phòng này'} dài tối đa ${formatHours(maxMinutes)}`;
  return null;
}
