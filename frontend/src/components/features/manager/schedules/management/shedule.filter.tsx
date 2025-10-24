import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { ScheduleStatus } from '../../../../../common/constants/schedule.constant';
import { useTheaterQuery } from '../../../../../hooks/use-theater.query';
import { ProgressSpinner } from 'primereact/progressspinner';
import type { GetScheduleRequest } from '../../../../../services/schedule/dto/get-schedule.request';

interface Props {
  filter: GetScheduleRequest;
  onChange: (partial: Partial<GetScheduleRequest>) => void;
  onClear: () => void;
}

const ScheduleFilter = ({ filter, onChange, onClear }: Props) => {
  const { data: theaters, isLoading } = useTheaterQuery({
    page: 1,
    limit: 999,
  });

  const statusOptions = [
    { label: 'Active', value: ScheduleStatus.ACTIVE },
    { label: 'Inactive', value: ScheduleStatus.INACTIVE },
  ];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-4">
        <ProgressSpinner style={{ width: '30px', height: '30px' }} />
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* date */}
      <div className="w-full flex items-center gap-4">
        <Calendar
          showIcon
          className="w-1/2"
          dateFormat="dd/mm/yy"
          placeholder="Start Date"
          value={filter.start_date || null}
          onChange={e => onChange({ start_date: e.value || undefined })}
        />
        <Calendar
          showIcon
          className="w-1/2"
          dateFormat="dd/mm/yy"
          placeholder="End Date"
          value={filter.end_date || null}
          onChange={e => onChange({ end_date: e.value || undefined })}
        />
      </div>

      {/* theater and status */}
      <div className="w-full flex items-center gap-4">
        <Dropdown
          value={
            filter.theater_id ? theaters?.theaters.find(t => t.id === filter.theater_id) : null
          }
          options={theaters?.theaters}
          optionLabel="name"
          placeholder="Select Theater"
          className="w-1/2"
          onChange={e => onChange({ theater_id: e.value?.id || undefined })}
        />

        <Dropdown
          value={filter.status || null}
          options={statusOptions}
          optionLabel="label"
          placeholder="Select Status"
          className="w-1/2"
          onChange={e => onChange({ status: e.value || undefined })}
        />
      </div>

      <Button label="Clear Filter" className="py-1.5" icon="pi pi-filter-slash" onClick={onClear} />
    </div>
  );
};

export default ScheduleFilter;
