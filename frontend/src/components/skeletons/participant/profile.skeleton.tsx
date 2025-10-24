import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { Skeleton } from 'primereact/skeleton';

export const ProfileSkeleton = () => (
  <Card className="overflow-hidden border border-white/10 bg-transparent backdrop-blur-md shadow-2xl shadow-blue-900/30">
    <div className="flex flex-col-reverse md:grid md:grid-cols-5">
      {/* Ảnh trái */}
      <div className="col-span-2 relative max-h-[520px] overflow-hidden md:h-full rounded-2xl">
        <Skeleton width="100%" height="520px" />
      </div>
      {/* Thông tin phải */}
      <div className="col-span-3 md:p-8 space-y-3">
        <Skeleton width="40%" height="18px" /> {/* breadcrumb fake */}
        <Skeleton width="70%" height="32px" /> {/* tên */}
        <Skeleton width="100%" height="60px" /> {/* mô tả */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i}>
              <Skeleton width="60%" height="12px" className="mb-2" />
              <Skeleton width="80%" height="16px" />
            </div>
          ))}
        </div>
        <Divider className="my-4" />
      </div>
    </div>
  </Card>
);
