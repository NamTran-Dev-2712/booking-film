import { useEffect, useMemo, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import {
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  FilterOrderBy,
} from '../../../../../common/constants/filter.constants';
import ManufacturerTable from './manufacturer.table';
import ManufacturerPagination from './manufacturer.pagination';
import ManufacturerDialog from './manufacturer.dialog';
import type { GetManufacturerRequest } from '../../../../../services/manufacturer/dto/get-manufacturer.request';
import type { ManufacturerResponse } from '../../../../../services/manufacturer/dto/get-manufacturer.response';
import { useManufacturerQuery } from '../../../../../hooks/use-manufacturer.query';
import { debounce } from 'lodash';
import { useLocation } from 'react-router-dom';
import useQueryUpdater from '../../../../../hooks/use-query-updater';

interface Status {
  name: string;
  code: FilterOrderBy;
}

const ManufacturerManagement = () => {
  const [first, setFirst] = useState(0);
  const location = useLocation();
  const updateQueryParam = useQueryUpdater();

  // init filter from URL
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);

    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      search: params.get('search') || '',
      sort: (params.get('sort') as FilterOrderBy) || FilterOrderBy.ALL,
    };
  }, [location.search]);

  // state filter
  const [search, setSearch] = useState(initialFilter.search);
  const [filter, setFilter] = useState<GetManufacturerRequest>(initialFilter);

  // sync paginator when reload
  useEffect(() => {
    const calculatedFirst = (filter.page - 1) * filter.limit;
    if (first !== calculatedFirst) {
      setFirst(calculatedFirst);
    }
  }, [filter.page, filter.limit, first]);

  // fetch data
  const { data: manufacturers, isLoading } = useManufacturerQuery(filter);

  // dialog state
  const [visible, setVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editItem, setEditItem] = useState<ManufacturerResponse | null>(null);

  // dropdown status list
  const status = [
    { name: 'All', code: FilterOrderBy.ALL },
    { name: 'Newest', code: FilterOrderBy.NEWEST },
    { name: 'Oldest', code: FilterOrderBy.OLDEST },
  ];

  // pagination change
  const onPageChange = (event: { first: number; rows: number }) => {
    setFirst(event.first);
    const newPage = Math.floor(event.first / event.rows) + 1;
    if (newPage !== filter.page || event.rows !== filter.limit) {
      setFilter(prev => ({
        ...prev,
        page: newPage,
        limit: event.rows,
      }));
    }

    updateQueryParam({ page: newPage, limit: event.rows });
  };

  // sort change
  const onStatusChange = (value: Status) => {
    setFilter(prev => ({
      ...prev,
      sort: value.code,
      page: DEFAULT_PAGE,
    }));
    updateQueryParam({ sort: value.code, page: DEFAULT_PAGE });
  };

  // search change (debounced)
  const handleSearch = useMemo(
    () =>
      debounce((value: string) => {
        setFilter(prev => ({
          ...prev,
          page: DEFAULT_PAGE,
          search: value,
        }));
        updateQueryParam({ search: value, page: DEFAULT_PAGE });
      }, 500),
    []
  );

  // Cleanup debounce khi unmount
  useEffect(() => {
    return () => {
      handleSearch.cancel();
    };
  }, []);

  // open dialogs
  const openCreateDialog = () => {
    setEditItem(null);
    setVisible(true);
    setIsEdit(false);
  };

  const openEditDialog = (item: ManufacturerResponse) => {
    setVisible(true);
    setIsEdit(true);
    setEditItem(item);
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      {/* Filter and create section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search input */}
          <div className="flex-1">
            <IconField iconPosition="left">
              <InputIcon className="pi pi-search"></InputIcon>
              <InputText
                placeholder="Search Manufacturer"
                className="py-1.5 w-full"
                onChange={e => {
                  handleSearch(e.target.value);
                  setSearch(e.target.value);
                }}
                value={search}
              />
            </IconField>
          </div>

          {/* Sort dropdown */}
          <div className="flex-1">
            <Dropdown
              value={filter.sort}
              onChange={e => onStatusChange(e.value)}
              options={status}
              optionLabel="name"
              editable
              placeholder="All Manufacturers"
              className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-full"
            />
          </div>
        </div>

        {/* Create button */}
        <Button
          label="Create Manufacturer"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors w-full md:w-auto"
          onClick={openCreateDialog}
        />
      </div>

      {/* Table section */}
      <div className="overflow-x-auto">
        <ManufacturerTable
          loading={isLoading}
          rows={filter.limit}
          manufacturers={manufacturers?.manufacturers || []}
          openEditDialog={openEditDialog}
        />
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-4">
        <ManufacturerPagination
          first={first}
          rows={filter.limit}
          totalRecords={manufacturers?.total || 0}
          onPageChange={onPageChange}
        />
      </div>

      {/* Dialog */}
      <ManufacturerDialog
        visible={visible}
        setVisible={setVisible}
        isEdit={isEdit}
        editItem={editItem || undefined}
        initialName={editItem?.name || ''}
      />
    </div>
  );
};

export default ManufacturerManagement;
