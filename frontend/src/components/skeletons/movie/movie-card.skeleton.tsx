export const MovieCardSkeleton = () => (
  <div className="snap-start flex-shrink-0 bg-transparent rounded-md overflow-hidden">
    <div className="relative group w-full aspect-[2/3] rounded-md overflow-hidden">
      <div className="absolute inset-0 bg-white/10 animate-pulse" />
      <div className="absolute top-2 left-2 flex items-center space-x-1 z-10">
        <div className="h-5 w-10 rounded bg-black/30" />
        <div className="h-5 w-9 rounded bg-black/30" />
      </div>
      <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/80 to-black/70 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>

    <div className="py-4 text-center px-2">
      <div className="mx-auto h-4 md:h-5 rounded bg-white/10 w-11/12 mb-2" />
      <div className="mx-auto h-3 rounded bg-white/10 w-7/12" />
    </div>

    <div className="flex gap-2 justify-between pb-4">
      <div className="hidden md:flex w-1/2 items-center gap-2 px-3">
        <div className="h-5 w-5 rounded-full bg-white/10" />
        <div className="h-4 w-24 rounded bg-white/10" />
      </div>
      <div className="w-full md:w-1/2 px-0 md:px-0">
        <div className="h-9 md:h-10 w-full rounded bg-yellow-300/40 animate-pulse" />
      </div>
    </div>
  </div>
);
