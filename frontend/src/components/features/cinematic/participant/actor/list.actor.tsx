// ListActor.tsx
import { useEffect, useMemo, useState } from 'react';
import ParticipantCard from '../../../../ui/card/participant.card';
import CustomPaginator from '../../../../ui/custom.paginator';

import type { GetParticipantRequest } from '../../../../../services/participant/dto/get-participant.request';
import { DEFAULT_PAGE } from '../../../../../common/constants/filter.constants';
import { ParticipantType } from '../../../../../common/constants/participant.constant';
import { useParticipantQuery } from '../../../../../hooks/use-participant.query';

import { Button } from 'primereact/button';
import { participantService } from '../../../../../services/participant/participant.service';

import { DropdownSelector, type Option } from '../../../../ui/dropdown/dropdown.menu';
import type { CountryResponse } from '../../../../../services/movie/dto/get-movie.response';
import ParticipantCardSkeleton from '../../../../skeletons/participant/participant-card.skeleton';
import { useTranslation } from 'react-i18next';

const ListActor = () => {
  const { t } = useTranslation('participant');

  const [countries, setCountries] = useState<CountryResponse[]>([]);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [first, setFirst] = useState(0);

  // Filter state
  const [filter, setFilter] = useState<GetParticipantRequest>({
    page: DEFAULT_PAGE,
    limit: 10,
    country_code: undefined,
    type: ParticipantType.ACTOR,
  });

  // fetch actors
  const { data: actors, isLoading } = useParticipantQuery(filter);

  // fetch countries
  useEffect(() => {
    (async () => {
      const res = await participantService.getCountriesParticipant();
      if (res.success) {
        setCountries(res.data?.countries ?? []);
      }
    })();
  }, []);

  // ======= Options (label/value) =======
  const countryOptions: Option<string>[] = useMemo(
    () => [
      { label: t('filters.country'), value: '' },
      ...countries.map(c => ({ label: c.country, value: c.country_code ?? '' })),
    ],
    [countries, t]
  );

  const onCountryChange = (code: string) => {
    setFilter(prev => ({
      ...prev,
      page: DEFAULT_PAGE,
      country_code: code || undefined,
    }));
    setFirst(0);
    setOpenMenu(null);
  };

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
  };

  const clearFilter = () => {
    setFilter(prev => ({
      ...prev,
      page: DEFAULT_PAGE,
      country_code: undefined,
    }));
    setFirst(0);
  };

  return (
    <div className="w-full mb-10">
      {/* Filter */}
      <div className="w-full flex gap-2">
        <DropdownSelector
          label={t('filters.country')}
          value={filter.country_code ?? ''}
          options={countryOptions}
          open={openMenu === 'country'}
          onToggle={() => setOpenMenu(openMenu === 'country' ? null : 'country')}
          onChange={onCountryChange}
        />
        <Button
          label={t('actions.clear')}
          icon="pi pi-filter-slash"
          className="p-1.5 w-[10%] min-w-30"
          onClick={clearFilter}
        />
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-10">
          {Array.from({ length: filter.limit || 10 }).map((_, i) => (
            <ParticipantCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Có dữ liệu */}
      {!isLoading && actors?.participants?.length ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-10">
            {actors.participants.map(p => (
              <ParticipantCard key={p.id} participant={p} type={ParticipantType.ACTOR} />
            ))}
          </div>

          {actors.total > 0 && (
            <CustomPaginator
              first={first}
              rows={filter.limit || 10}
              totalRecords={actors.total}
              onPageChange={onPageChange}
            />
          )}
        </>
      ) : null}

      {/* Empty state */}
      {!isLoading && (!actors || !actors.participants || actors.participants.length === 0) && (
        <div className="mb-5 w-full py-16 flex flex-col items-center justify-center text-center bg-white/5 rounded-lg border border-white/10">
          <i className="pi pi-user-minus text-4xl mb-3 text-white/60" />
          <p className="text-white/80 text-lg font-semibold">{t('empty.noActors')}</p>
          <p className="text-white/60 text-sm mt-1">{t('empty.hint')}</p>
          <button
            onClick={clearFilter}
            className="mt-4 px-4 py-2 rounded-md bg-[#663399] hover:bg-[#7318cd] text-white font-medium"
          >
            {t('actions.clearFilters')}
          </button>
        </div>
      )}
    </div>
  );
};

export default ListActor;
