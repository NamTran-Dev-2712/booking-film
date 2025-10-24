import { useEffect, useState } from 'react';
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import dayjs from 'dayjs';
import type { CalendarOnChangeEvent } from '../../admin/statistic/stats-shared';

export type Granularity = 'DAY' | 'MONTH' | 'YEAR';

export interface MovieOption {
  label: string;
  value: string;
}

export interface FilterBarProps {
  granularity: Granularity;
  setGranularity: (g: Granularity) => void;
  dateRange: [Date | null, Date | null];
  setDateRange: (r: [Date | null, Date | null]) => void;
  onApply: () => void;
  loading?: boolean;
  selectedMovie?: string | null;
  setSelectedMovie?: (id: string | null) => void;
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
  selectedMovie,
  setSelectedMovie,
}: FilterBarProps) {
  const { view, dateFormat } = getCalendarConfig(granularity);
  const [startDate, endDate] = dateRange;
  const today = dayjs().startOf('day').toDate();

  // 📽️ Mock danh sách phim – có thể thay bằng gọi API
  const [movies, setMovies] = useState<MovieOption[]>([]);
  useEffect(() => {
    // Gọi API thật nếu có
    setMovies([
      { label: 'Tất cả phim', value: '' },
      { label: 'Dune: Part Two', value: 'dune2' },
      { label: 'Inside Out 2', value: 'insideout2' },
      { label: 'Deadpool & Wolverine', value: 'deadpool' },
    ]);
  }, []);

  const onStartChange = (e: CalendarOnChangeEvent) => {
    const next = (e.value as Date) ?? null;
    if (next && endDate && next > endDate) {
      setDateRange([next, null]);
    } else {
      setDateRange([next, endDate]);
    }
  };

  const onEndChange = (e: CalendarOnChangeEvent) => {
    const next = (e.value as Date) ?? null;
    if (startDate && next && next < startDate) {
      setDateRange([startDate, startDate]);
    } else {
      setDateRange([startDate, next]);
    }
  };

  const clearAll = () => {
    setGranularity('DAY');
    setDateRange([null, null]);
    if (setSelectedMovie) setSelectedMovie('');
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end bg-white p-4 rounded-xl shadow-sm border border-slate-200">
      {/* ⏱️ Granularity */}
      <div>
        <label className="mb-1 block text-xs text-slate-600 font-medium">Đơn vị thời gian</label>
        <Dropdown
          value={granularity}
          options={GRANULARITY_OPTIONS}
          optionLabel="label"
          optionValue="value"
          onChange={(e: DropdownChangeEvent) => setGranularity(e.value as Granularity)}
          className="w-full"
        />
      </div>

      {/* 📅 Ngày bắt đầu */}
      <div>
        <label className="mb-1 block text-xs text-slate-600 font-medium">Ngày bắt đầu</label>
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

      {/* 📅 Ngày kết thúc */}
      <div>
        <label className="mb-1 block text-xs text-slate-600 font-medium">Ngày kết thúc</label>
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

      {/* 🎬 Bộ lọc theo phim */}
      <div>
        <label className="mb-1 block text-xs text-slate-600 font-medium">Phim</label>
        <Dropdown
          value={selectedMovie ?? ''}
          options={movies}
          optionLabel="label"
          optionValue="value"
          onChange={(e: DropdownChangeEvent) => setSelectedMovie && setSelectedMovie(e.value)}
          className="w-full"
          placeholder="Chọn phim"
        />
      </div>

      {/* 📌 Nút hành động */}
      <div className="flex gap-2 md:col-span-2 lg:col-span-4 justify-end mt-2">
        <Button label="Áp dụng" onClick={onApply} disabled={loading} />
        <Button label="Làm mới" outlined onClick={clearAll} disabled={loading} />
      </div>
    </div>
  );
}
