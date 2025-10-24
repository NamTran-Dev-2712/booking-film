import { Paginator } from 'primereact/paginator';

interface Props {
  first: number;
  rows: number;
  totalRecords: number;
  onPageChange: (event: { first: number; rows: number }) => void;
}

const ManufacturerPagination = ({ first, rows, totalRecords, onPageChange }: Props) => {
  return (
    <Paginator
      first={first}
      rows={rows}
      totalRecords={totalRecords}
      rowsPerPageOptions={[5, 10, 20]}
      onPageChange={onPageChange}
      template={{
        layout: 'PrevPageLink PageLinks NextPageLink RowsPerPageDropdown',

        PrevPageLink: options => (
          <button type="button" className={options.className} onClick={options.onClick}>
            <i className="pi pi-chevron-left"></i>
          </button>
        ),

        NextPageLink: options => (
          <button type="button" className={options.className} onClick={options.onClick}>
            <i className="pi pi-chevron-right"></i>
          </button>
        ),

        PageLinks: options => {
          return (
            <button
              type="button"
              className={`${options.className} ${
                options.page === Math.floor(first / rows) ? 'bg-blue-500 text-white' : ''
              }`}
              onClick={options.onClick}
            >
              {options.page + 1}
            </button>
          );
        },
      }}
    />
  );
};

export default ManufacturerPagination;
