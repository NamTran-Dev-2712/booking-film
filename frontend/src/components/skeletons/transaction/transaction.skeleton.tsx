const TransactionSkeleton = () => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/10 p-4">
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-[linear-gradient(110deg,transparent,rgba(255,255,255,.08),transparent)]" />
      <div className="mb-3 h-5 w-1/3 rounded bg-white/20" />
      <div className="mb-2 h-4 w-2/3 rounded bg-white/15" />
      <div className="mb-4 h-4 w-1/2 rounded bg-white/15" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-12 rounded-lg bg-white/15" />
        <div className="h-12 rounded-lg bg-white/15" />
      </div>
      <div className="ml-auto mt-4 h-9 w-24 rounded-lg bg-white/15" />
    </div>
  );
};

export default TransactionSkeleton;
