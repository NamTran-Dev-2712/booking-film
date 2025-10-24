import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import dayjs from 'dayjs';

dayjs.extend(utc);
dayjs.extend(timezone);

export const getDayMonthYearVn = (date: Date | string) => {
  const vn = dayjs(date).tz('Asia/Ho_Chi_Minh');
  return vn.format('YYYY-MM-DD');
};
