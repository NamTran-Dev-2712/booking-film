import { useMemo } from 'react';
import { Skeleton } from 'primereact/skeleton';
import type { CinemaResponse } from '../../../../services/cinema/dto/get-cinema.response';
import { CinemaCard } from '../../../ui/card/cinema.card';
import { useTranslation } from 'react-i18next'; // Import i18n

type Props = {
  cinemas: CinemaResponse[];
  isLoading?: boolean;
};

// Đổi tên component để khớp với import trong SearchPageComponent
export default function SearchCinema({ cinemas, isLoading }: Props) {
  const { t } = useTranslation('search'); // Sử dụng namespace 'search'

  // chỉ lấy rạp đang hoạt động
  const activeCinemas = useMemo(() => cinemas.filter(c => c.is_active), [cinemas]);

  return (
    <section
      className="w-full py-10
        bg-[radial-gradient(1200px_600px_at_50%_-10%,rgba(88,28,135,0.25),transparent_60%),radial-gradient(900px_500px_at_90%_10%,rgba(3,105,161,0.18),transparent_55%),#0b1220]"
    >
      <div className="w-full">
        {/* Header */}
        <h2
          className="text-center font-title m-5
          text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-fuchsia-300 to-cyan-300
          text-3xl md:text-4xl lg:text-5xl drop-shadow-[0_2px_12px_rgba(255,255,255,.08)] uppercase tracking-tight leading-[1.2] pt-1 overflow-visible "
        >
          {/* Dịch: Kết quả tìm kiếm rạp */}
          {t('cinema_result_title')}
        </h2>

        {/* Loading skeleton */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <Skeleton height="12rem" className="mb-4 rounded-xl" />
                <Skeleton width="70%" className="mb-2" />
                <Skeleton width="95%" className="mb-2" />
                <Skeleton width="50%" />
              </div>
            ))}
          </div>
        )}

        {/* List */}
        {!isLoading && activeCinemas.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeCinemas.map(c => (
              <CinemaCard key={c.id} cinema={c} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
