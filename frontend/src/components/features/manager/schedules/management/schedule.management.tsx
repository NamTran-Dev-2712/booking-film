import { Button } from 'primereact/button';
import { useNavigate, useLocation } from 'react-router-dom';
import ScheduleTable from './schedule.table';
import SchedulePagination from './schedule.pagination';
import { useEffect, useMemo, useState } from 'react';
import type { GetScheduleRequest } from '../../../../../services/schedule/dto/get-schedule.request';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';
import { useScheduleQuery } from '../../../../../hooks/use-schedule.query';
import useQueryUpdater from '../../../../../hooks/use-query-updater';
import { debounce } from 'lodash';
import ScheduleFilter from './shedule.filter';
import type { ScheduleStatus } from '../../../../../common/constants/schedule.constant';

const ScheduleManagement = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const updateQueryParam = useQueryUpdater();

  // ======== INIT FILTER FROM URL ========
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);

    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      start_date: params.get('start_date')
        ? new Date(params.get('start_date') as string)
        : undefined,
      end_date: params.get('end_date') ? new Date(params.get('end_date') as string) : undefined,
      status: (params.get('status') as ScheduleStatus) || undefined,
      theater_id: params.get('theater_id') ? Number(params.get('theater_id')) : undefined,
    };
  }, [location.search]);

  // ======== STATE ========
  const [filter, setFilter] = useState<GetScheduleRequest>(initialFilter);
  const [first, setFirst] = useState(
    ((filter.page ?? DEFAULT_PAGE) - 1) * (filter.limit ?? DEFAULT_LIMIT)
  );

  // ======== DEBOUNCE UPDATE QUERY ========
  const debouncedUpdate = useMemo(
    () =>
      debounce((newFilter: GetScheduleRequest) => {
        const query: Record<string, string> = {
          page: newFilter.page?.toString() || DEFAULT_PAGE.toString(),
          limit: newFilter.limit?.toString() || DEFAULT_LIMIT.toString(),
        };

        if (newFilter.start_date) query.start_date = newFilter.start_date.toISOString();
        if (newFilter.end_date) query.end_date = newFilter.end_date.toISOString();
        if (newFilter.status) query.status = newFilter.status.toString();
        if (newFilter.theater_id) query.theater_id = newFilter.theater_id.toString();

        updateQueryParam(query);
      }, 500),
    []
  );

  // ======== FETCH SCHEDULES ========
  const { data: schedules, isLoading } = useScheduleQuery(filter);

  // ======== PAGE CALCULATION ========
  useEffect(() => {
    const calculatedFirst = ((filter.page ?? DEFAULT_PAGE) - 1) * (filter.limit ?? DEFAULT_LIMIT);
    if (first !== calculatedFirst) {
      setFirst(calculatedFirst);
    }
  }, [filter.page, filter.limit, first]);

  // ======== ON PAGE CHANGE ========
  const onPageChange = (event: { first: number; rows: number }) => {
    setFirst(event.first);
    const newPage = Math.floor(event.first / event.rows) + 1;
    if (newPage !== filter.page || event.rows !== filter.limit) {
      const updated = { ...filter, page: newPage, limit: event.rows };
      setFilter(updated);
      debouncedUpdate(updated);
    }
  };

  // ======== SHOWING TEXT ========
  const showingText = useMemo(() => {
    const total = schedules?.total ?? 0;
    const rows = filter.limit || DEFAULT_LIMIT;
    const start = total === 0 ? 0 : first + 1;
    const end = Math.min(first + rows, total);
    return `Showing ${start} - ${end} of ${total}`;
  }, [schedules?.total, filter.limit, first]);

  // ======== HANDLE FILTER CHANGES (FROM CHILD) ========
  const handleFilterChange = (newPartialFilter: Partial<GetScheduleRequest>) => {
    const updatedFilter = {
      ...filter,
      ...newPartialFilter,
      page: DEFAULT_PAGE, // reset về trang 1 khi filter thay đổi
    };
    setFilter(updatedFilter);
    debouncedUpdate(updatedFilter);
  };

  const handleClearFilter = () => {
    const cleared = {
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      start_date: undefined,
      end_date: undefined,
      theater_id: undefined,
      status: undefined,
    };
    setFilter(cleared);
    updateQueryParam(cleared);
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      {/* Filter */}
      <ScheduleFilter filter={filter} onChange={handleFilterChange} onClear={handleClearFilter} />

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-gray-500">{showingText}</span>
        <Button
          label="Create Schedule"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors"
          onClick={() => navigate('/manager/schedules/create')}
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <ScheduleTable
          loading={isLoading}
          rows={filter.limit ?? DEFAULT_LIMIT}
          schedules={schedules?.schedules || []}
        />
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-4">
        <SchedulePagination
          first={first}
          rows={filter.limit ?? DEFAULT_LIMIT}
          totalRecords={schedules?.total || 0}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
};

export default ScheduleManagement;
