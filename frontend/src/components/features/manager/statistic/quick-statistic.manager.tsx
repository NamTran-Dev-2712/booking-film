import { formatVND } from '../../../../common/helpers/convert.price';
import { KpiCard } from '../../../ui/card/kpi-card';
import { fmtInt, type OverviewDTO } from '../../admin/statistic/stats-shared';

export function KpiGrid(props: { data?: OverviewDTO; loading?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        title="Doanh thu"
        value={props.data ? formatVND(props.data.totalRevenue) : '—'}
        icon="pi-dollar"
        loading={props.loading}
      />
      <KpiCard
        title="Tổng vé"
        value={props.data ? fmtInt(props.data.totalTickets) : '—'}
        icon="pi-ticket"
        loading={props.loading}
      />
      <KpiCard
        title="Bắp/Nước"
        value={props.data ? fmtInt(props.data.totalSnacks) : '—'}
        icon="pi-chart-bar"
        loading={props.loading}
      />
      <KpiCard
        title="Suất chiếu"
        value={props.data ? fmtInt(props.data.showtimes) : '—'}
        icon="pi-calendar"
        loading={props.loading}
      />
    </div>
  );
}
