import { DataTable } from 'primereact/datatable';
import { fmtInt, type BreakdownRow } from '../stats-shared';
import { Column } from 'primereact/column';
import { formatVND } from '../../../../../common/helpers/convert.price';

export function BreakdownTable(props: { rows?: BreakdownRow[]; loading?: boolean }) {
  return (
    <div className="grid grid-cols-1">
      <div className="col-span-1">
        <DataTable
          value={props.rows}
          loading={props.loading}
          size="small"
          stripedRows
          showGridlines
          paginator
          rows={8}
          emptyMessage="Không có dữ liệu"
        >
          <Column field="name" header="Tên" sortable />
          <Column
            field="tickets"
            header="Vé"
            sortable
            body={(r: BreakdownRow) => fmtInt(r.tickets)}
            style={{ width: 120 }}
          />
          <Column
            field="revenue"
            header="Doanh thu"
            sortable
            body={(r: BreakdownRow) => formatVND(r.revenue)}
            style={{ width: 180 }}
          />
        </DataTable>
      </div>
    </div>
  );
}
