// ui/card/participant-card.skeleton.tsx
export const ParticipantCardSkeleton = () => (
  <div className="flex flex-row gap-4 p-4 rounded-xl backdrop-blur-md border border-slate-600 w-full shadow-lg">
    {/* ảnh vuông */}
    <div className="flex-shrink-0 w-1/4 aspect-square rounded-lg bg-white/10 animate-pulse" />
    {/* nội dung */}
    <div className="flex flex-col flex-1">
      {/* tên + badges */}
      <div className="space-y-2">
        <div className="h-5 w-2/3 bg-white/10 rounded animate-pulse" />
        <div className="flex gap-2">
          <div className="h-6 w-32 bg-white/10 rounded animate-pulse" />
          <div className="h-6 w-28 bg-white/10 rounded animate-pulse" />
        </div>
      </div>
      {/* mô tả */}
      <div className="mt-3 space-y-2">
        <div className="h-3 w-full bg-white/10 rounded animate-pulse" />
        <div className="h-3 w-11/12 bg-white/10 rounded animate-pulse" />
        <div className="h-3 w-10/12 bg-white/10 rounded animate-pulse" />
      </div>
    </div>
  </div>
);
export default ParticipantCardSkeleton;
