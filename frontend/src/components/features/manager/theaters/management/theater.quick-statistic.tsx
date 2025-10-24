const QuickStatistics = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* total theaters */}
      <div className="flex flex-col gap-4 p-4 rounded-lg shadow-md bg-gradient-to-br from-purple-500 to-blue-600 text-white">
        <div className="flex justify-between items-center">
          <span className="tracking-wider font-semibold">Total theaters</span>
          <i className="pi pi-building-columns"></i>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-2xl font-bold">10</span>
          <span className="text-sm text-white/80">+2 theaters this month</span>
        </div>
      </div>
    </div>
  );
};

export default QuickStatistics;
