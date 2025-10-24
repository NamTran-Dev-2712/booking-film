import { Card } from 'primereact/card';
import { Skeleton } from 'primereact/skeleton';
import { Chart } from 'primereact/chart';
import { useMemo } from 'react';
import type { TooltipItem } from 'chart.js';
import type { TrendPoint } from '../../features/admin/statistic/stats-shared';

interface TrendCardProps {
  title: string;
  datasetLabel: string;
  points?: TrendPoint[];
  loading?: boolean;
  valueFormat?: (n: number) => string;
}

export function TrendCard({ title, datasetLabel, points, loading, valueFormat }: TrendCardProps) {
  const labels = points?.map(p => p.label) ?? [];
  const data = points?.map(p => p.value) ?? [];

  const chartData = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: datasetLabel,
          data,
          borderRadius: 10,
          barThickness: 46,
          maxBarThickness: 60,
        },
      ],
    }),
    [labels, data, datasetLabel]
  );

  const latestChange = useMemo(() => {
    if (!points || points.length < 2) return null;
    const first = points[0].value;
    const last = points[points.length - 1].value;
    if (first === 0) return null;
    return ((last - first) / first) * 100;
  }, [points]);

  const options = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: TooltipItem<'bar'>) =>
              `${ctx.dataset.label}:
                // valueFormat ? valueFormat(ctx.parsed.y ?? 0) : ctx.parsed.y.toLocaleString()`,
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#1e293b', font: { size: 13 } },
        },
        y: {
          beginAtZero: true,
          suggestedMax: data.length ? Math.max(...data) * 1.2 : undefined,
          ticks: {
            color: '#1e293b',
            font: { size: 13 },
            callback: (v: number) =>
              valueFormat ? valueFormat(v) : v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v,
          },
          grid: { color: 'rgba(148,163,184,0.2)' },
        },
      },
    }),
    [data, valueFormat]
  );

  return (
    <Card className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="font-semibold text-slate-900 text-lg">{title}</div>
        {!loading && latestChange !== null && (
          <div
            className={`text-sm font-semibold ${latestChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}
          >
            {latestChange >= 0 ? '▲' : '▼'} {latestChange.toFixed(1)}%
          </div>
        )}
      </div>

      <div className="h-[420px]">
        {loading ? (
          <Skeleton width="100%" height="100%" className="rounded-lg" />
        ) : data.length ? (
          <Chart type="bar" data={chartData} options={options} />
        ) : (
          <div className="flex items-center justify-center h-full text-slate-500 text-sm italic">
            Không có dữ liệu để hiển thị
          </div>
        )}
      </div>
    </Card>
  );
}
