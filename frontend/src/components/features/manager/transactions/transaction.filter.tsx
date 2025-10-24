// components/transaction/TransactionFilter.tsx
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { InputText } from 'primereact/inputtext';
import { useEffect, useMemo, useState } from 'react';
import { Dropdown, type DropdownChangeEvent } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import type { Nullable } from 'primereact/ts-helpers';
import { Button } from 'primereact/button';
import type { GetTransactionRequest } from '../../../../services/transaction/dto/get-transaction.request';
import { TransactionStatus } from '../../../../common/constants/transaction.constant';

interface Props {
  filter: GetTransactionRequest;
  setFilter: (filter: GetTransactionRequest) => void;
}

const TransactionFilter = ({ filter, setFilter }: Props) => {
  // local state mirror để debounce
  const [internalFilter, setInternalFilter] = useState<GetTransactionRequest>(filter);

  useEffect(() => {
    const handler = setTimeout(() => {
      setFilter(internalFilter);
    }, 500);
    return () => clearTimeout(handler);
  }, [internalFilter, setFilter]);

  const toLabel = (v: string) =>
    v
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, c => c.toUpperCase());

  // Sinh options từ enum TransactionStatus (string enum)
  const statusOptions = useMemo(() => {
    const values = Object.values(TransactionStatus) as string[];
    return values.map(v => ({ name: toLabel(v), code: v as TransactionStatus }));
  }, []);

  // Handlers
  const onSearchChange = (value: string) => {
    setInternalFilter(prev => ({
      ...prev,
      search: value || undefined,
      page: 1,
    }));
  };

  const onStatusChange = (e: DropdownChangeEvent) => {
    setInternalFilter(prev => ({
      ...prev,
      status: e.value?.code || undefined,
      page: 1,
    }));
  };

  const onStartDateChange = (value: Nullable<Date>) => {
    setInternalFilter(prev => ({
      ...prev,
      start_date: value || undefined,
      page: 1,
    }));
  };

  const onEndDateChange = (value: Nullable<Date>) => {
    setInternalFilter(prev => ({
      ...prev,
      end_date: value || undefined,
      page: 1,
    }));
  };

  const clearFilter = () => {
    setInternalFilter({
      page: filter.page ?? 1,
      limit: filter.limit,
      start_date: undefined,
      end_date: undefined,
      status: undefined,
      search: undefined,
    });
  };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* search + status */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4">
        {/* search */}
        <div className="flex-1 w-full">
          <IconField iconPosition="left">
            <InputIcon className="pi pi-search" />
            <InputText
              placeholder="Search transaction..."
              className="py-1.5 w-full"
              value={internalFilter.search || ''}
              onChange={e => onSearchChange(e.target.value)}
            />
          </IconField>
        </div>

        {/* status */}
        <div className="w-full flex-1 flex items-center gap-2">
          <Dropdown
            value={
              internalFilter.status
                ? (statusOptions.find(s => s.code === internalFilter.status) ?? null)
                : null
            }
            onChange={onStatusChange}
            options={statusOptions}
            optionLabel="name"
            placeholder="All Statuses"
            showClear
            appendTo={document.body}
            className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-full"
          />
        </div>
      </div>

      {/* date range */}
      <div className="w-full flex items-center gap-4">
        <Calendar
          value={internalFilter.start_date || null}
          onChange={e => onStartDateChange(e.value as Nullable<Date>)}
          showIcon
          className="w-[50%]"
          dateFormat="dd/mm/yy"
          placeholder="Start Date"
        />
        <Calendar
          value={internalFilter.end_date || null}
          onChange={e => onEndDateChange(e.value as Nullable<Date>)}
          showIcon
          className="w-[50%]"
          dateFormat="dd/mm/yy"
          placeholder="End Date"
        />
      </div>

      {/* clear */}
      <Button
        label="Clear Filter"
        className="py-1.5"
        icon="pi pi-filter-slash"
        onClick={clearFilter}
      />
    </div>
  );
};

export default TransactionFilter;
