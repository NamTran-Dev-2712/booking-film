interface EmptyTableProps {
  columns: number;
  message?: string;
}

const EmptyTable = ({ columns, message = 'No data found' }: EmptyTableProps) => {
  return (
    <table className="w-full text-sm border-separate border-spacing-y-2">
      <tbody>
        <tr className="bg-white rounded-md shadow-sm hover:bg-gray-50">
          <td colSpan={columns} className="p-6 text-center text-gray-500 italic">
            {message}
          </td>
        </tr>
      </tbody>
    </table>
  );
};

export default EmptyTable;
