const QuickStatistics = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* total theaters */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total theaters</span>
          <i className="pi pi-building-columns"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">10</span>
          <span className="text-sm text-white/80">Active theaters</span>
        </div>
      </div>

      {/* today Screenings */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-pink-500 to-rose-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Today Screenings</span>
          <i className="pi pi-calendar"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">10</span>
          <span className="text-sm text-white/80">Schedule today</span>
        </div>
      </div>

      {/* active movies */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-green-400 to-emerald-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Active movies</span>
          <i className="pi pi-video"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">10</span>
          <span className="text-sm text-white/80">Current showing</span>
        </div>
      </div>

      {/* total bookings */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-yellow-400 to-orange-500 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total bookings</span>
          <i className="pi pi-ticket"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">10</span>
          <span className="text-sm text-white/80">Total bookings</span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
