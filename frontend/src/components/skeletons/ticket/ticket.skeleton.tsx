import React from 'react';

const TicketPriceSkeleton: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 7,
  cols = 3,
}) => {
  const shimmer =
    'relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.4s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent';
  return (
    <div className="mt-8 rounded-xl border border-white/10 bg-white/5 shadow-lg">
      <div className="px-4 py-3 border-b border-white/10">
        <div className={`h-6 w-40 rounded ${shimmer} bg-white/10`} />
      </div>
      <div className="divide-y divide-white/10">
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className="grid grid-cols-[160px_repeat(var(--cols),1fr)] gap-3 px-4 py-3"
            style={{ ['--cols' as string]: cols }}
          >
            <div className={`h-5 w-28 rounded ${shimmer} bg-white/10`} />
            {Array.from({ length: cols }).map((__, c) => (
              <div key={c} className={`h-5 w-20 rounded ${shimmer} bg-white/10`} />
            ))}
          </div>
        ))}
      </div>
      {/* keyframes */}
      <style>{`@keyframes shimmer{100%{transform:translateX(100%)}}`}</style>
    </div>
  );
};

export default TicketPriceSkeleton;
