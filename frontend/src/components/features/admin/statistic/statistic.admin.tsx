import { useState } from 'react';
import { FilterBar, type Granularity } from '../../../ui/filter-bar';
import { StatisticOverrall } from './overrall/statistic-overrall';
import { StatisticDetail } from './detail/statistic-detail';

export default function AdminStatisticsPage() {
  const [granularity, setGranularity] = useState<Granularity>('DAY');
  const [dateRange, setDateRange] = useState<[Date | null, Date | null]>([null, null]);

  const fromIso = dateRange[0]?.toISOString();
  const toIso = dateRange[1]?.toISOString();

  return (
    <div className="p-4 md:p-6 space-y-6 text-black">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h2 className="text-3xl font-title">Statistic Manage</h2>
      </div>

      <FilterBar
        granularity={granularity}
        setGranularity={setGranularity}
        dateRange={dateRange}
        setDateRange={setDateRange}
        onApply={() => {}}
        loading={false}
      />

      <StatisticOverrall granularity={granularity} dateRange={dateRange} onApply={() => {}} />

      <StatisticDetail fromIso={fromIso} toIso={toIso} />
    </div>
  );
}
