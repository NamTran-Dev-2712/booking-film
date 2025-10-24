export const HeaderSkeleton: React.FC = () => {
  return (
    <div className="w-full bg-gradient-to-r from-purple-900 via-purple-900 to-blue-900 py-8 md:py-12 animate-pulse">
      <div className="flex flex-col md:flex-row items-center max-w-6xl mx-auto px-4 gap-6">
        {/* Ảnh đại diện rạp */}
        <div className="w-full md:w-1/3 h-56 md:h-72 bg-white/10 rounded-xl" />

        {/* Thông tin rạp */}
        <div className="flex-1 flex flex-col justify-around space-y-4">
          <div className="h-8 md:h-10 bg-white/10 rounded w-2/3" />
          <div className="h-5 bg-white/10 rounded w-1/2" />
          <div className="h-5 bg-white/10 rounded w-1/3" />
        </div>
      </div>
    </div>
  );
};
