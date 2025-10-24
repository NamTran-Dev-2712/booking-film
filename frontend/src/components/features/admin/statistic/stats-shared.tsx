// stats-shared.ts (clean)
import type { ChartData, ChartOptions, TooltipItem } from 'chart.js';
import type { Calendar } from 'primereact/calendar';
import { formatVND } from '../../../../common/helpers/convert.price';

// -------------------- Types --------------------
export type Granularity = 'DAY' | 'MONTH' | 'YEAR';

export interface OverviewDTO {
  totalRevenue: number;
  totalTickets: number;
  totalSnacks: number;
  showtimes: number;
  activeCinemas: number;
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface BreakdownRow {
  key: string;
  name: string;
  revenue: number;
  tickets: number;
}

// -------------------- Helpers --------------------
export const fmtInt = (n: number) => new Intl.NumberFormat('vi-VN').format(n || 0);

export type CalendarOnChangeEvent = Parameters<
  NonNullable<React.ComponentProps<typeof Calendar>['onChange']>
>[0];

// -------------------- Chart options --------------------
const commonPlugins = {
  legend: { display: true, labels: { color: '#64748b' } }, // slate-500
};

const barTooltip = {
  callbacks: { label: (ctx: TooltipItem<'bar'>) => fmtInt((ctx.parsed?.y ?? 0) as number) },
};

export const barOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { ...commonPlugins, tooltip: barTooltip },
  scales: {
    x: { ticks: { color: '#1f2937' }, grid: { color: 'rgba(148,163,184,.15)' } },
    y: { ticks: { color: '#1f2937' }, grid: { color: 'rgba(148,163,184,.15)' } },
  },
};

export const doughnutOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    ...commonPlugins,
    tooltip: {
      callbacks: {
        label: (ctx: TooltipItem<'doughnut'>) => formatVND((ctx.parsed as number) ?? 0),
      },
    },
  },
};

// -------------------- Dataset builders --------------------
export function makeBarDataset(rows: BreakdownRow[], label = 'Doanh thu'): ChartData<'bar'> {
  return { labels: rows.map(r => r.name), datasets: [{ label, data: rows.map(r => r.revenue) }] };
}

export function makeDoughnutDataset(
  rows: BreakdownRow[],
  label = 'Tỷ trọng doanh thu'
): ChartData<'doughnut'> {
  return { labels: rows.map(r => r.name), datasets: [{ label, data: rows.map(r => r.revenue) }] };
}

// -------------------- Mock service --------------------
const USE_MOCK = true;

export const AdminStatsService = {
  async fetchOverview(_: {
    from?: string;
    to?: string;
    granularity: Granularity;
  }): Promise<OverviewDTO> {
    if (!USE_MOCK) {
      // TODO: fetch thật
    }
    return new Promise(r =>
      setTimeout(
        () =>
          r({
            totalRevenue: 423_500_000,
            totalTickets: 18_342,
            totalSnacks: 8_910,
            showtimes: 345,
            activeCinemas: 18,
          }),
        300
      )
    );
  },

  // chỉ giữ 3 metric đang dùng
  async fetchTrend(_: {
    from?: string;
    to?: string;
    granularity: Granularity;
    metric: 'revenue' | 'tickets' | 'snacks';
  }): Promise<TrendPoint[]> {
    const labels = Array.from({ length: 14 }, (_, i) => `${i + 1}/10`);
    switch (_.metric) {
      case 'revenue':
        return new Promise(r =>
          setTimeout(
            () => r(labels.map((l, i) => ({ label: l, value: 10_000_000 + i * 1_200_000 }))),
            400
          )
        );
      case 'tickets':
        return new Promise(r =>
          setTimeout(() => r(labels.map((l, i) => ({ label: l, value: 900 + i * 37 }))), 360)
        );
      case 'snacks':
        return new Promise(r =>
          setTimeout(
            () =>
              r(labels.map((l, i) => ({ label: l, value: 420 + Math.round(Math.sin(i) * 40) }))),
            340
          )
        );
      default:
        return Promise.resolve([]);
    }
  },

  async fetchRevenueByCinema(_: {
    from?: string;
    to?: string;
    top?: number;
  }): Promise<BreakdownRow[]> {
    return new Promise(r =>
      setTimeout(
        () =>
          r([
            { key: 'cgv-ct', name: 'CGV Cần Thơ', revenue: 92_200_000, tickets: 4_021 },
            { key: 'cgv-dn', name: 'CGV Đà Nẵng', revenue: 81_400_000, tickets: 3_566 },
            { key: 'bhd-q7', name: 'BHD Q7', revenue: 62_300_000, tickets: 2_310 },
            { key: 'galaxy-nt', name: 'Galaxy Nha Trang', revenue: 58_100_000, tickets: 2_189 },
          ]),
        350
      )
    );
  },

  async fetchRevenueByMovie(_: {
    from?: string;
    to?: string;
    top?: number;
  }): Promise<BreakdownRow[]> {
    return new Promise(r =>
      setTimeout(
        () =>
          r([
            { key: 'mv-1', name: 'Dune: Part Two', revenue: 120_000_000, tickets: 4_200 },
            { key: 'mv-2', name: 'Inside Out 2', revenue: 98_500_000, tickets: 3_880 },
            { key: 'mv-3', name: 'Deadpool & Wolverine', revenue: 77_300_000, tickets: 3_102 },
          ]),
        360
      )
    );
  },

  async fetchRevenueByProvince(_: {
    from?: string;
    to?: string;
    top?: number;
  }): Promise<BreakdownRow[]> {
    return new Promise(r =>
      setTimeout(
        () =>
          r([
            { key: 'hcm', name: 'TP.HCM', revenue: 210_400_000, tickets: 8_021 },
            { key: 'hn', name: 'Hà Nội', revenue: 160_900_000, tickets: 6_210 },
            { key: 'dn', name: 'Đà Nẵng', revenue: 51_300_000, tickets: 1_800 },
          ]),
        340
      )
    );
  },
};
