import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import dayjs from 'dayjs';
import type { CalendarOnChangeEvent } from '../features/admin/statistic/stats-shared';

export type Granularity = 'DAY' | 'MONTH' | 'YEAR';

export interface FilterBarProps {
  granularity: Granularity;
  setGranularity: (g: Granularity) => void;
  dateRange: [Date | null, Date | null];
  setDateRange: (r: [Date | null, Date | null]) => void;
  onApply: () => void;
  loading?: boolean;
}

const GRANULARITY_OPTIONS: { label: string; value: Granularity }[] = [
  { label: 'Ngày', value: 'DAY' },
  { label: 'Tháng', value: 'MONTH' },
  { label: 'Năm', value: 'YEAR' },
];

function getCalendarConfig(granularity: Granularity) {
  switch (granularity) {
    case 'MONTH':
      return { view: 'month' as const, dateFormat: 'mm/yy' };
    case 'YEAR':
      return { view: 'year' as const, dateFormat: 'yy' };
    default:
      return { view: 'date' as const, dateFormat: 'dd/mm/yy' };
  }
}

export function FilterBar({
  granularity,
  setGranularity,
  dateRange,
  setDateRange,
  onApply,
  loading,
}: FilterBarProps) {
  const { view, dateFormat } = getCalendarConfig(granularity);
  const [startDate, endDate] = dateRange;
  const today = dayjs().startOf('day').toDate();

  const onStartChange = (e: CalendarOnChangeEvent) => {
    const next = (e.value as Date) ?? null;
    // Nếu start > end thì clear end
    if (next && endDate && next > endDate) {
      setDateRange([next, null]);
    } else {
      setDateRange([next, endDate]);
    }
  };

  const onEndChange = (e: CalendarOnChangeEvent) => {
    const next = (e.value as Date) ?? null;
    // Nếu end < start thì kéo end = start
    if (startDate && next && next < startDate) {
      setDateRange([startDate, startDate]);
    } else {
      setDateRange([startDate, next]);
    }
  };

  const clearAll = () => {
    setGranularity('DAY');
    setDateRange([null, null]);
  };

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-end flex-wrap lg:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        {/* Granularity */}
        <div className="min-w-[100px]">
          <label className="mb-1 block text-xs text-slate-500">Đơn vị thời gian</label>
          <Dropdown
            value={granularity}
            options={GRANULARITY_OPTIONS}
            optionLabel="label"
            optionValue="value"
            onChange={(e: DropdownChangeEvent) => setGranularity(e.value as Granularity)}
            className="w-full"
          />
        </div>

        {/* Start date */}
        <div className="min-w-[200px]">
          <label className="mb-1 block text-xs text-slate-500">Ngày bắt đầu</label>
          <Calendar
            value={startDate}
            onChange={onStartChange}
            showIcon
            maxDate={today}
            view={view}
            dateFormat={dateFormat}
            readOnlyInput
            className="w-full"
            placeholder="Chọn ngày bắt đầu"
          />
        </div>

        {/* End date */}
        <div className="min-w-[200px]">
          <label className="mb-1 block text-xs text-slate-500">Ngày kết thúc</label>
          <Calendar
            value={endDate}
            onChange={onEndChange}
            showIcon
            maxDate={today}
            view={view}
            dateFormat={dateFormat}
            readOnlyInput
            minDate={startDate ?? undefined}
            className="w-full"
            placeholder="Chọn ngày kết thúc"
          />
        </div>
      </div>

      <div className=" flex items-center gap-2 ">
        <Button label="Áp dụng" onClick={onApply} disabled={loading} />
        <Button label="Làm mới" outlined onClick={clearAll} disabled={loading} />
      </div>
    </div>
  );
}
