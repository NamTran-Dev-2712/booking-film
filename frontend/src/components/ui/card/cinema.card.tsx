import { Button } from 'primereact/button';
import type { CinemaResponse } from '../../../services/cinema/dto/get-cinema.response';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export function CinemaCard({ cinema }: { cinema: CinemaResponse }) {
  const navigate = useNavigate();
  const { t } = useTranslation('introduce'); // dùng ns: introduce

  return (
    <div
      className="
        h-full
        relative rounded-3xl p-[1px]
        bg-gradient-to-br from-amber-400/25 via-fuchsia-400/20 to-cyan-400/25
        shadow-[0_10px_40px_-15px_rgba(0,0,0,0.6)]
        hover:shadow-[0_18px_60px_-12px_rgba(0,0,0,0.7)]
        transition-all duration-500
      "
    >
      {/* inner glass */}
      <div
        className="
          h-full
          rounded-3xl overflow-hidden
          bg-slate-900/70 backdrop-blur-xl border border-white/10
          flex flex-col
        "
      >
        {/* image */}
        <div className="relative w-full aspect-[16/9] md:h-56 overflow-hidden shrink-0">
          <img
            src={cinema.image}
            alt={cinema.name}
            loading="lazy"
            className="w-full h-full object-cover will-change-transform
                       transition-transform duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)] hover:scale-110"
          />
          {cinema.is_active && (
            <div
              className="absolute top-3 left-3 text-[11px] font-semibold tracking-wide
                          px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
            >
              {t('locations.openNow')}
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/10 to-transparent" />
        </div>

        {/* content */}
        <div className="p-4 flex flex-col gap-3 grow">
          <h3 className="text-xl font-semibold text-white/95 leading-snug hover:text-amber-300 transition-colors">
            {cinema.name}
          </h3>

          <p className="text-sm text-slate-300/90 leading-relaxed flex gap-2 items-center">
            <i className="pi pi-map-marker" />
            {cinema.address_detail}, {cinema.ward}, {cinema.province}
          </p>

          <div className="mt-auto flex items-center justify-between pt-5">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              {cinema.is_active && (
                <>
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{t('locations.openNow')}</span>
                </>
              )}
            </div>
            <Button
              label={t('locations.viewShowtimes')}
              icon="pi pi-arrow-right"
              iconPos="right"
              className="
                p-button p-button-sm !rounded-full !font-semibold
                !text-slate-900
                !bg-gradient-to-r !from-amber-300 !via-fuchsia-300 !to-cyan-300
                hover:!shadow-[0_8px_30px_-10px_rgba(250,204,21,.45)]
                transition-all duration-300
                focus:!ring-2 focus:!ring-amber-300/60 focus:!ring-offset-2 focus:!ring-offset-slate-900
              "
              onClick={() => navigate(`/theater/${cinema.slug}`)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
