import { Paginator } from 'primereact/paginator';

interface Props {
  first: number;
  rows: number;
  totalRecords: number;
  onPageChange: (event: { first: number; rows: number }) => void;
}

const TransactionPagination = ({ first, rows, totalRecords, onPageChange }: Props) => {
  return (
    <Paginator
      first={first}
      rows={rows}
      totalRecords={totalRecords}
      rowsPerPageOptions={[10, 20, 30]}
      onPageChange={onPageChange}
      template={{
        layout: 'PrevPageLink PageLinks NextPageLink RowsPerPageDropdown',
        PrevPageLink: options => (
          <button
            type="button"
            className={options.className}
            onClick={options.onClick}
            disabled={options.disabled}
          >
            <i className="pi pi-chevron-left"></i>
          </button>
        ),
        NextPageLink: options => (
          <button
            type="button"
            className={options.className}
            onClick={options.onClick}
            disabled={options.disabled}
          >
            <i className="pi pi-chevron-right"></i>
          </button>
        ),
      }}
    />
  );
};

export default TransactionPagination;
