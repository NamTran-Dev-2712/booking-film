export const TabSkeleton = ({ type }: { type: 'now' | 'soon' | 'price' }) => {
  const common = 'rounded-md bg-white/10 animate-pulse w-full h-40 md:h-52 lg:h-64';
  switch (type) {
    case 'now':
    case 'soon':
      return (
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-5 py-10">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={common} />
          ))}
        </div>
      );
    case 'price':
      return (
        <div className="w-full px-4 py-10 grid place-items-center" style={{ minHeight: 720 }}>
          <div className="w-full md:w-3/4 h-[500px] rounded-xl bg-white/10 animate-pulse" />
        </div>
      );
    default:
      return null;
  }
};
