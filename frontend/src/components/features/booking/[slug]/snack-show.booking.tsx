import { useSnackBooking } from '../../../../hooks/use-snack-cinema.query';
import { SnackCard } from '../../../ui/card/snack.card';
import { SnackType } from '../../../../common/constants/snack.constants';
import { useTranslation } from 'react-i18next';

const SnackShowBooking = () => {
  const { t } = useTranslation('booking');

  const { data: snacks = [], isLoading: isLoadingSnack, isError: isErrorSnack } = useSnackBooking();
  const hasSnack = Array.isArray(snacks) && snacks.length > 0;

  const combos = snacks.filter(ti => ti.type === SnackType.COMBO);
  const drinks = snacks.filter(ti => ti.type === SnackType.DRINK);
  const popcorns = snacks.filter(ti => ti.type === SnackType.POPCORN);

  return (
    <div>
      <div className="w-full flex justify-center">
        <h1 className="text-lg md:text-3xl lg:text-5xl font-title tracking-wider uppercase">
          {t('combo.title', { defaultValue: 'Chọn Bắp Nước' })}
        </h1>
      </div>

      <div className="w-full max-w-7xl">
        {isLoadingSnack ? (
          <div className="py-12 text-center opacity-80">
            {t('combo.loading', { defaultValue: 'Đang tải bắp nước…' })}
          </div>
        ) : isErrorSnack ? (
          <div className="py-12 text-center text-red-400">
            {t('combo.loadError', { defaultValue: 'Không tải được danh sách đồ ăn' })}
          </div>
        ) : hasSnack ? (
          <>
            {/* Combos */}
            {combos.length > 0 && (
              <section className="w-full flex flex-col">
                <div className="w-full flex justify-center my-5">
                  <h3 className="text-md md:text-2xl lg:text-3xl text-yellow-300 font-title tracking-wider uppercase">
                    {t('combo.groups.combo', { defaultValue: 'Combo 2 ngăn' })}
                  </h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                  {combos.map(s => (
                    <SnackCard key={s.id} snack={s} />
                  ))}
                </div>
              </section>
            )}

            {/* Popcorns */}
            {popcorns.length > 0 && (
              <section className="w-full flex flex-col mt-8">
                <div className="w-full flex justify-center my-5">
                  <h3 className="text-md md:text-2xl lg:text-3xl text-yellow-300 font-title tracking-wider uppercase">
                    {t('combo.groups.popcorn', { defaultValue: 'Bắp rang' })}
                  </h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                  {popcorns.map(s => (
                    <SnackCard key={s.id} snack={s} />
                  ))}
                </div>
              </section>
            )}

            {/* Drinks */}
            {drinks.length > 0 && (
              <section className="w-full flex flex-col mt-8">
                <div className="w-full flex justify-center my-5">
                  <h3 className="text-md md:text-2xl lg:text-3xl text-yellow-300 font-title tracking-wider uppercase">
                    {t('combo.groups.drink', { defaultValue: 'Đồ uống' })}
                  </h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                  {drinks.map(s => (
                    <SnackCard key={s.id} snack={s} />
                  ))}
                </div>
              </section>
            )}

            {/* Không có item ở bất kỳ nhóm nào */}
            {combos.length === 0 && popcorns.length === 0 && drinks.length === 0 && (
              <div className="max-w-7xl rounded flex items-center border justify-center py-12 gap-3 text-yellow-300">
                <i className="pi pi-shopping text-3xl" />
                <span className="text-sm md:text-base lg:text-3xl">
                  {t('combo.empty', { defaultValue: 'Không có bắp nước nào hoạt động' })}
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="max-w-7xl rounded flex items-center border justify-center mt-10 py-12 gap-3 text-yellow-300">
            <i className="pi pi-shopping text-3xl" />
            <span className="text-sm md:text-base lg:text-3xl">
              {t('combo.empty', { defaultValue: 'Không có bắp nước nào hoạt động' })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default SnackShowBooking;
