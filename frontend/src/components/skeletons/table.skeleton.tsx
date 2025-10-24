import { Skeleton } from 'primereact/skeleton';

interface TableSkeletonProps {
  columns: number; // số cột
  rows?: number; // số hàng, mặc định 5
}

const TableSkeleton = ({ columns, rows = 5 }: TableSkeletonProps) => {
  return (
    <table className="w-full border-separate border-spacing-y-2">
      <thead>
        <tr className="bg-gray-50">
          {Array.from({ length: columns }).map((_, index) => (
            <th key={index} className="p-4">
              <Skeleton width="60%" height="1rem" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <tr key={rowIndex} className="bg-white rounded-md shadow-sm">
            {Array.from({ length: columns }).map((_, colIndex) => (
              <td key={`${rowIndex}-${colIndex}`} className="p-4">
                <Skeleton width="100%" height="1.2rem" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default TableSkeleton;
