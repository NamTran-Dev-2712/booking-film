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
import CategoryTable from './category.table';
import CategoryPagination from './category.pagination';
import CategoryDialog from './category.dialog';
import type { GetCategoryRequest } from '../../../../../services/category/dto/get-category.request';
import { useCategoryQuery } from '../../../../../hooks/use-category.query';
import { debounce } from 'lodash';
import type { CategoryResponse } from '../../../../../services/category/dto/get-category.response';
import { useLocation } from 'react-router-dom';
import useQueryUpdater from '../../../../../hooks/use-query-updater';

interface Status {
  name: string;
  code: FilterOrderBy;
}

const CategoryManagement = () => {
  const [first, setFirst] = useState(0);

  const location = useLocation();
  const updateQueryParam = useQueryUpdater();

  // init filter by location search (url)
  const initialFilter = useMemo(() => {
    const params = new URLSearchParams(location.search);

    return {
      page: Number(params.get('page')) || DEFAULT_PAGE,
      limit: Number(params.get('limit')) || DEFAULT_LIMIT,
      search: params.get('search') || '',
      sort: (params.get('sort') as FilterOrderBy) || FilterOrderBy.ALL,
    };
  }, [location.search]);

  // Filter state
  const [search, setSearch] = useState(initialFilter.search);
  const [filter, setFilter] = useState<GetCategoryRequest>(initialFilter);

  // fetch category
  const { data: categories, isLoading } = useCategoryQuery(filter);

  const [visible, setVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editItem, setEditItem] = useState<CategoryResponse | null>(null);

  const status = [
    { name: 'All', code: FilterOrderBy.ALL },
    { name: 'Newest', code: FilterOrderBy.NEWEST },
    { name: 'Oldest', code: FilterOrderBy.OLDEST },
  ];

  useEffect(() => {
    const calculatedFirst = (filter.page - 1) * filter.limit;
    if (first !== calculatedFirst) {
      setFirst(calculatedFirst);
    }
  }, [filter.page, filter.limit, first]);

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

  const openCreateDialog = () => {
    setEditItem(null);
    setVisible(true);
    setIsEdit(false);
  };

  const openEditDialog = (item: CategoryResponse) => {
    setVisible(true);
    setIsEdit(true);
    setEditItem(item);
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      {/* Filter and create section */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <IconField iconPosition="left">
              <InputIcon className="pi pi-search"></InputIcon>
              <InputText
                placeholder="Search"
                className="py-1.5 w-full"
                onChange={e => {
                  handleSearch(e.target.value);
                  setSearch(e.target.value);
                }}
                value={search}
              />
            </IconField>
          </div>

          <div className="flex-1">
            <Dropdown
              value={filter.sort}
              onChange={e => onStatusChange(e.value)}
              options={status}
              optionLabel="name"
              editable
              placeholder="All Categories"
              className="[&_.p-dropdown-label]:py-1.5 [&_.p-inputtext]:py-1.5 w-full"
            />
          </div>
        </div>

        <Button
          label="Create Category"
          icon="pi pi-plus"
          className="py-1.5 bg-slate-950 hover:bg-slate-800 transition-colors w-full md:w-auto"
          onClick={openCreateDialog}
        />
      </div>

      {/* Table section */}
      <div className="overflow-x-auto">
        <CategoryTable
          loading={isLoading}
          rows={filter.limit}
          categories={categories?.categories || []}
          openEditDialog={openEditDialog}
        />
      </div>

      {/* Pagination */}
      <div className="flex justify-center mt-4">
        <CategoryPagination
          first={first}
          rows={filter.limit}
          totalRecords={categories?.total || 0}
          onPageChange={onPageChange}
        />
      </div>

      {/* Category Dialog */}
      <CategoryDialog
        visible={visible}
        setVisible={setVisible}
        isEdit={isEdit}
        editItem={editItem || undefined}
        initialNameEn={editItem?.name_en ?? ''}
        initialNameVi={editItem?.name_vi ?? ''}
      />
    </div>
  );
};

export default CategoryManagement;
