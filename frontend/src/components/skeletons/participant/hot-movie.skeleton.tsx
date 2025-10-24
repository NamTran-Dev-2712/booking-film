import { Card } from 'primereact/card';
import { Skeleton } from 'primereact/skeleton';

export const HotMovieSkeleton = () => (
  <Card className="overflow-hidden border border-white/10 bg-transparent shadow-xl shadow-cyan-900/30 backdrop-blur">
    <Skeleton width="100%" height="180px" className="mb-3 rounded-2xl" />
    <div className="p-2">
      <Skeleton width="70%" height="16px" className="mb-2" />
      <Skeleton width="40%" height="32px" />
    </div>
  </Card>
);
