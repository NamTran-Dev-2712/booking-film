import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
dayjs.extend(utc);
dayjs.extend(timezone);

export const convertDateUTCToLocal = (date: Date) => {
  return dayjs.utc(date).tz('Asia/Ho_Chi_Minh').format('DD/MM/YYYY');
};

export const convertTimeUTC = (time: Date) => {
  return dayjs.utc(time).tz('Asia/Ho_Chi_Minh').format('HH:mm');
};

export const convertDateTimeUTCToLocal = (date: Date) => {
  return dayjs.utc(date).tz('Asia/Ho_Chi_Minh').format('DD/MM/YYYY HH:mm');
};

export const formatDay = (s: string) =>
  s
    .split(' ')
    .map(w => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');

dayjs.locale('vi');

export function formatDayVi(dateStr: string) {
  // dateStr nhận "YYYY-MM-DD" (hoặc ISO)
  const d = dayjs(dateStr);
  const names = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const thu = names[d.day()]; // 0..6
  return `${thu}, ${d.format('DD/MM')}`;
}
