import React from 'react';
import { Skeleton } from 'primereact/skeleton';

type Size = 'sm' | 'md';

export function KpiCard(props: {
  title: string;
  value: React.ReactNode;
  icon?: string;
  sub?: string;
  loading?: boolean;
  size?: Size;
}) {
  const { size = 'sm' } = props;

  // font / spacing responsive
  const titleCls = 'tracking-wider font-semibold text-sm sm:text-base';
  const valueCls = size === 'sm' ? 'text-2xl font-bold' : 'text-3xl font-extrabold';
  const subCls = 'text-sm text-white/80';

  return (
    <div
      className={`
        flex flex-col gap-4 p-4 rounded-lg shadow-md
        bg-gradient-to-br from-purple-600 to-indigo-600 text-white
        transition-transform duration-300 hover:scale-[1.02]
      `}
    >
      {/* header */}
      <div className="flex justify-between items-center">
        <span className={titleCls} title={props.title}>
          {props.title}
        </span>

        {props.icon && (
          <i className={`pi ${props.icon} text-white/80 text-lg sm:text-xl`} aria-hidden />
        )}
      </div>

      {/* body */}
      <div className="flex flex-col gap-2">
        {props.loading ? (
          <Skeleton
            width="8rem"
            height={size === 'sm' ? '1.8rem' : '2.2rem'}
            className="rounded-lg bg-white/20"
          />
        ) : (
          <span className={valueCls}>{props.value}</span>
        )}

        {props.sub && (
          <span className={subCls} title={props.sub}>
            {props.sub}
          </span>
        )}
      </div>
    </div>
  );
}
