import { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { ProgressSpinner } from 'primereact/progressspinner';
import { InputText } from 'primereact/inputtext';
import type { Nullable } from 'primereact/ts-helpers';
import type { GetTicketRequest } from '../../../../../services/tickets/dto/get-ticket.request';
import { SeatType } from '../../../../../common/constants/theater.constant';
import { useTicketQuery } from '../../../../../hooks/use-ticket';
import { DEFAULT_LIMIT, DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';
import { MovieType } from '../../../../../common/constants/movie.constant';

interface Props {
  filter: GetTicketRequest;
  setFilter: React.Dispatch<React.SetStateAction<GetTicketRequest>>;
}

const TicketFilter = ({ filter, setFilter }: Props) => {
  const { isLoading } = useTicketQuery({
    page: DEFAULT_PAGE,
    limit: DEFAULT_LIMIT,
    seatType: undefined,
    search: undefined,
    movieType: undefined,
  });

  const [searchText, setSearchText] = useState<string>(filter.search ?? '');

  useEffect(() => {
    const t = setTimeout(() => {
      setFilter(prev => ({
        ...prev,
        page: DEFAULT_PAGE,
        search: searchText.trim() || undefined,
      }));
    }, 300);
    return () => clearTimeout(t);
  }, [searchText, setFilter]);

  const typeOptions = [
    { label: '2D', value: MovieType.TWO_D_MOVIE },
    { label: '3D', value: MovieType.THREE_D_MOVIE },
  ];

  const seatOptions = [
    { label: 'Couple', value: SeatType.COUPLE },
    { label: 'Single', value: SeatType.SINGLE },
  ];

  if (isLoading) {
    return <ProgressSpinner />;
  }

  const onTypeChange = (value: Nullable<MovieType>) => {
    setFilter(prev => ({
      ...prev,
      page: DEFAULT_PAGE,
      movieType: value || undefined,
    }));
  };

  const onSeatTypeChange = (value: Nullable<SeatType>) => {
    setFilter(prev => ({
      ...prev,
      page: DEFAULT_PAGE,
      seatType: value || undefined,
    }));
  };

  const onClearFilter = () => {
    setSearchText('');
    setFilter(prev => ({
      ...prev,
      page: DEFAULT_PAGE,
      search: undefined,
      seatType: undefined,
      movieType: undefined,
    }));
  };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {/* search */}
      <div className="w-full">
        <span className="p-input-icon-left w-full">
          <InputText
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            placeholder="Search tickets..."
            className="w-full"
            aria-label="Search tickets"
          />
        </span>
      </div>

      {/* type and seatType */}
      <div className="w-full flex-1 flex items-center gap-2">
        <Dropdown
          value={filter.movieType ? filter.movieType : null}
          options={typeOptions}
          optionLabel="label"
          placeholder="Select Type"
          className="w-[50%]"
          onChange={e => onTypeChange(e.value)}
          showClear
        />
        <Dropdown
          value={filter.seatType ? filter.seatType : null}
          options={seatOptions}
          optionLabel="label"
          placeholder="Select Seat Type"
          className="w-[50%]"
          onChange={e => onSeatTypeChange(e.value)}
          showClear
        />
      </div>

      <Button
        label="Clear Filter"
        className="py-1.5"
        icon="pi pi-filter-slash"
        onClick={onClearFilter}
      />
    </div>
  );
};

export default TicketFilter;
