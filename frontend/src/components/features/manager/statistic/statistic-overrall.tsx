import { useEffect, useState } from 'react';
import { KpiGrid } from './quick-statistic.manager';
import { TrendCard } from '../../../ui/card/trend-card';
import {
  AdminStatsService,
  type Granularity,
  type OverviewDTO,
  type TrendPoint,
} from '../../admin/statistic/stats-shared';

export function StatisticOverrall(props: {
  granularity: Granularity;
  dateRange: [Date | null, Date | null];
  onApply: () => void;
}) {
  const { granularity, dateRange } = props;
  const [loading, setLoading] = useState(false);
  const [overview, setOverview] = useState<OverviewDTO>();
  const [trendRevenue, setTrendRevenue] = useState<TrendPoint[]>();
  const [trendTickets, setTrendTickets] = useState<TrendPoint[]>();
  const [trendSnacks, setTrendSnacks] = useState<TrendPoint[]>();

  const fromIso = dateRange[0]?.toISOString();
  const toIso = dateRange[1]?.toISOString();

  const load = async () => {
    setLoading(true);
    try {
      const [ov, tr, tt, tsn] = await Promise.all([
        AdminStatsService.fetchOverview({ from: fromIso, to: toIso, granularity }),
        AdminStatsService.fetchTrend({ from: fromIso, to: toIso, granularity, metric: 'revenue' }),
        AdminStatsService.fetchTrend({ from: fromIso, to: toIso, granularity, metric: 'tickets' }),
        AdminStatsService.fetchTrend({ from: fromIso, to: toIso, granularity, metric: 'snacks' }),
      ]);
      setOverview(ov);
      setTrendRevenue(tr);
      setTrendTickets(tt);
      setTrendSnacks(tsn);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [granularity, dateRange]);

  return (
    <div className="space-y-10">
      {/* ✅ KPI tổng quan */}
      <KpiGrid data={overview} loading={loading} />

      <div className="grid grid-cols-1 gap-8">
        <TrendCard
          title="📈 Doanh thu theo thời gian"
          datasetLabel="Doanh thu"
          points={trendRevenue}
          loading={loading}
          valueFormat={v => `₫${v.toLocaleString()}`}
        />
        <TrendCard
          title="🎟️ Vé bán theo thời gian"
          datasetLabel="Vé bán"
          points={trendTickets}
          loading={loading}
          valueFormat={v => v.toLocaleString()}
        />
        <TrendCard
          title="🍿 Bắp/Nước theo thời gian"
          datasetLabel="Bắp/Nước"
          points={trendSnacks}
          loading={loading}
          valueFormat={v => `₫${v.toLocaleString()}`}
        />
      </div>
    </div>
  );
}
