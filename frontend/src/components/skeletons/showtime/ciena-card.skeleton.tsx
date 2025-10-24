import { motion } from 'framer-motion';

export const CinemaCardSkeleton: React.FC = () => {
  return (
    <motion.div
      layout="position"
      initial={false}
      className="rounded bg-[#663399] border border-white/10 overflow-hidden animate-pulse"
    >
      {/* Header Skeleton */}
      <div className="w-full flex items-center justify-between p-2 md:p-5 text-left">
        <div className="flex flex-col gap-2">
          <div className="h-6 md:h-8 lg:h-10 w-48 bg-white/20 rounded" />
          <div className="h-3 md:h-4 w-64 bg-white/10 rounded" />
        </div>
        <div className="h-5 w-5 bg-white/20 rounded-full" />
      </div>

      {/* Body Skeleton */}
      <div className="px-2 md:px-5 pb-4">
        <div className="h-3 w-24 bg-white/10 rounded mb-4" />

        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-8 md:h-10 w-20 md:w-24 bg-white/20 rounded-md" />
          ))}
        </div>
      </div>
    </motion.div>
  );
};
