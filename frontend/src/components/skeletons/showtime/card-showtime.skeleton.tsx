import { Divider } from 'primereact/divider';

const CardShowtimeSkeleton = () => {
  return (
    <div className="w-full animate-pulse">
      <div className="w-full flex flex-row gap-5">
        {/* Khung poster + thông tin phim */}
        <div className="w-5/10 md:w-4/12 flex flex-col gap-4">
          {/* Poster */}
          <div className="w-full aspect-[6/7] bg-gray-700 rounded-md"></div>

          {/* Title */}
          <div className="h-6 bg-gray-700 rounded-md w-3/4"></div>

          {/* Extra info */}
          <ul className="text-white mb-4 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-700 rounded-sm" />
                <div className="h-4 bg-gray-700 rounded-md w-1/2"></div>
              </li>
            ))}
          </ul>
        </div>

        {/* Thông tin rạp + lịch chiếu */}
        <div className="flex-1 flex flex-col gap-5">
          {/* Mỗi rạp */}
          {Array.from({ length: 2 }).map((_, idx) => (
            <div key={idx} className="flex flex-col md:flex-row gap-5">
              {/* Thông tin rạp */}
              <div className="w-full md:w-4/10 flex flex-col gap-2">
                <div className="h-5 bg-gray-700 rounded-md w-1/3"></div>
                <div className="h-6 bg-gray-700 rounded-md w-3/4"></div>
                <div className="h-4 bg-gray-700 rounded-md w-5/6"></div>
              </div>

              {/* Lịch chiếu */}
              <div className="w-full md:w-6/10 flex flex-col gap-2">
                <div className="h-5 bg-gray-700 rounded-md w-1/4"></div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="w-16 h-8 bg-gray-700 rounded-md"></div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Divider />
    </div>
  );
};

export default CardShowtimeSkeleton;
