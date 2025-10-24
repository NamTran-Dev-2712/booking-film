// EntityBreakdownSection.tsx
import { useEffect, useState } from 'react';
import { Card } from 'primereact/card';
import { Skeleton } from 'primereact/skeleton';
import { Chart } from 'primereact/chart';
import { TabView, TabPanel } from 'primereact/tabview';
import {
  AdminStatsService,
  type BreakdownRow,
  makeBarDataset,
  makeDoughnutDataset,
  barOptions,
  doughnutOptions,
} from '.././stats-shared';
import { BreakdownTable } from './break-down.table';

export function StatisticDetail(props: { fromIso?: string; toIso?: string }) {
  const { fromIso, toIso } = props;
  const [loading, setLoading] = useState(false);
  const [byCinema, setByCinema] = useState<BreakdownRow[]>();
  const [byMovie, setByMovie] = useState<BreakdownRow[]>();
  const [byProvince, setByProvince] = useState<BreakdownRow[]>();

  const load = async () => {
    setLoading(true);
    try {
      const [bc, bm, bp] = await Promise.all([
        AdminStatsService.fetchRevenueByCinema({ from: fromIso, to: toIso }),
        AdminStatsService.fetchRevenueByMovie({ from: fromIso, to: toIso }),
        AdminStatsService.fetchRevenueByProvince({ from: fromIso, to: toIso }),
      ]);
      setByCinema(bc);
      setByMovie(bm);
      setByProvince(bp);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(); /* eslint-disable-next-line */
  }, []);

  return (
    <Card className="bg-white border border-slate-200 rounded-2xl shadow-sm">
      <div className="px-5 pt-5 mb-2 flex items-center justify-between">
        <div className="font-semibold text-slate-900">Thống kê theo rạp / phim / tỉnh-thành</div>
      </div>

      <div className="px-5 pb-5">
        <TabView>
          {/* === Theo rạp: BAR === */}
          <TabPanel header="Theo rạp">
            <BreakdownTable rows={byCinema} loading={loading} />
            <div className="mt-4 h-[280px]">
              {loading ? (
                <Skeleton width="100%" height="100%" />
              ) : (
                <Chart type="bar" data={makeBarDataset(byCinema || [])} options={barOptions} />
              )}
            </div>
          </TabPanel>

          {/* === Theo phim: BAR === */}
          <TabPanel header="Theo phim">
            <BreakdownTable rows={byMovie} loading={loading} />
            <div className="mt-4 h-[280px]">
              {loading ? (
                <Skeleton width="100%" height="100%" />
              ) : (
                <Chart type="bar" data={makeBarDataset(byMovie || [])} options={barOptions} />
              )}
            </div>
          </TabPanel>

          {/* === Theo tỉnh/thành: DOUGHNUT === */}
          <TabPanel header="Theo tỉnh/thành">
            <BreakdownTable rows={byProvince} loading={loading} />
            <div className="mt-4 h-[280px]">
              {loading ? (
                <Skeleton width="100%" height="100%" />
              ) : (
                <Chart
                  type="doughnut"
                  data={makeDoughnutDataset(byProvince || [])}
                  options={doughnutOptions}
                />
              )}
            </div>
          </TabPanel>
        </TabView>
      </div>
    </Card>
  );
}
