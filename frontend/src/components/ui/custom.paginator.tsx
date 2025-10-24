import { useEffect, useState } from 'react';
import { Paginator } from 'primereact/paginator';

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const m = window.matchMedia(query);
    const handler = () => setMatches(m.matches);
    handler();
    m.addEventListener('change', handler);
    return () => m.removeEventListener('change', handler);
  }, [query]);
  return matches;
}

interface Props {
  first: number;
  rows: number;
  totalRecords: number;
  onPageChange: (e: { first: number; rows: number }) => void;
}

const CustomPaginator = ({ first, onPageChange, rows, totalRecords }: Props) => {
  const isSmall = useMediaQuery('(max-width: 640px)'); // Tailwind "sm"

  const totalPages = Math.max(1, Math.ceil(totalRecords / rows));
  const currentPage = Math.floor(first / rows) + 1;

  return (
    <div className="flex justify-center w-full">
      <Paginator
        className="!bg-transparent border border-slate-600 p-2 md:p-3 rounded-md"
        first={first}
        rows={rows}
        totalRecords={totalRecords}
        onPageChange={onPageChange}
        template={{
          // Ở mobile: chỉ Prev | Report | Next. Ở desktop: thêm PageLinks.
          layout: isSmall
            ? 'PrevPageLink CurrentPageReport NextPageLink'
            : 'PrevPageLink PageLinks NextPageLink',

          PrevPageLink: options => {
            const isDisabled = options.className.includes('p-disabled');
            return (
              <button
                type="button"
                className={`${options.className} bg-transparent hover:bg-slate-700 text-white px-2 py-1 md:px-3 md:py-2 rounded-md transition`}
                onClick={options.onClick}
                disabled={isDisabled}
                aria-label="Previous page"
              >
                <i className="pi pi-chevron-left" />
              </button>
            );
          },

          PageLinks: options => {
            const isActive = options.className.includes('p-highlight');
            const isDisabled = options.className.includes('p-disabled');
            return (
              <button
                type="button"
                className={`${options.className} ${
                  isActive
                    ? 'bg-blue-500 text-white'
                    : 'bg-transparent text-gray-300 hover:bg-slate-700'
                } px-2 py-1 md:px-3 md:py-2 rounded-md transition`}
                onClick={options.onClick}
                disabled={isDisabled}
              >
                {options.page + 1}
              </button>
            );
          },

          NextPageLink: options => {
            const isDisabled = options.className.includes('p-disabled');
            return (
              <button
                type="button"
                className={`${options.className} bg-transparent hover:bg-slate-700 text-white px-2 py-1 md:px-3 md:py-2 rounded-md transition`}
                onClick={options.onClick}
                disabled={isDisabled}
                aria-label="Next page"
              >
                <i className="pi pi-chevron-right" />
              </button>
            );
          },

          // Hiện "trang hiện tại / tổng trang" (chỉ dùng ở layout mobile ở trên)
          CurrentPageReport: () => (
            <span className="text-gray-300 text-xs md:text-sm px-2">
              {currentPage} / {totalPages}
            </span>
          ),
        }}
      />
    </div>
  );
};

export default CustomPaginator;
