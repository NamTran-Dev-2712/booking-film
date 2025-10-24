import { Card } from 'primereact/card';
import { Skeleton } from 'primereact/skeleton';

export const FilmItemSkeleton = () => (
  <Card className="overflow-hidden border border-white/10 bg-transparent shadow-xl shadow-blue-900/30 backdrop-blur">
    <div className="grid grid-cols-5">
      <Skeleton className="col-span-2 h-full" height="160px" />
      <div className="col-span-3 p-4">
        <Skeleton width="80%" height="18px" className="mb-2" />
        <Skeleton width="50%" height="14px" className="mb-3" />
        <Skeleton width="30%" height="22px" />
      </div>
    </div>
  </Card>
);
