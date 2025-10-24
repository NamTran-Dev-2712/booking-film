// SnackCard.tsx
import React, { useMemo } from 'react';
import type { SnackResponse } from '../../../services/snack/dto/get-snack.response';
import { formatVND } from '../../../common/helpers/convert.price';
import { useBookingStore } from '../../../stores/booking/booking.store';

type SnackCardProps = { snack: SnackResponse };

export const SnackCard: React.FC<SnackCardProps> = ({ snack }) => {
  const qty = useBookingStore(s => s.snackBooking.find(x => x.id === snack.id)?.quantity ?? 0);
  const increaseSnack = useBookingStore(s => s.increaseSnack);
  const decreaseSnack = useBookingStore(s => s.decreaseSnack);

  const priceText = useMemo(() => formatVND(snack.price), [snack.price]);

  const handleDec = () => {
    if (qty <= 0) return;
    decreaseSnack(snack.id);
  };
  const handleInc = () => increaseSnack(snack);

  return (
    <div className="text-white">
      <div className="w-full md:h-full flex flex-col md:flex-row gap-1 md:gap-2 items-start">
        {/* Image */}
        <div className="w-full min-w-[120px] md:w-1/3 aspect-[3/4] rounded-xl overflow-hidden bg-white/5">
          <img
            src={snack.thumbnail}
            alt={snack.name}
            className="w-full h-full object-cover"
            loading="lazy"
            draggable={false}
          />
        </div>

        {/* Content */}
        <div className="w-full h-full md:w-2/3 flex flex-col md:justify-between gap-3">
          <div className="w-full">
            {/* Tiêu đề: cố định chiều cao 2 dòng */}
            <h3
              className="
                text-xs md:text-sm lg:text-lg font-extrabold tracking-wide uppercase
                leading-snug line-clamp-2
                min-h-[2.2rem] md:min-h-[2.6rem] lg:min-h-[3.2rem]
              "
              title={snack.name}
            >
              {snack.name}
            </h3>

            {/* Mô tả: tùy chọn cố định 2 dòng để các item cân bằng hơn */}
            {snack.description && (
              <div
                className="
                  text-xs md:text-sm lg:text-base leading-relaxed opacity-95
                  line-clamp-2
                  min-h-[2.0rem] md:min-h-[2.4rem] lg:min-h-[2.8rem]
                "
                title={snack.description}
              >
                {snack.description}
              </div>
            )}

            <div className="text-xs md:text-sm lg:text-base font-semibold">{priceText}</div>
          </div>

          {/* Counter */}
          <div className="w-full max-w-40 inline-flex items-center justify-center gap-3 rounded-md text-white hover:text-black bg-white/30 py-2 hover:bg-yellow-500 transition">
            <button
              type="button"
              className="w-6 h-6 flex items-center justify-center rounded-full text-sm md:text-base lg:text-lg font-bold leading-none hover:bg-[#663399] hover:text-yellow-500 cursor-pointer transition disabled:opacity-50"
              onClick={handleDec}
              aria-label="Giảm"
              disabled={qty <= 0}
            >
              –
            </button>

            <span className="min-w-6 text-center text-sm md:text-base lg:text-lg font-bold tabular-nums">
              {qty}
            </span>

            <button
              type="button"
              onClick={handleInc}
              aria-label="Tăng"
              className="w-6 h-6 flex items-center justify-center rounded-full text-sm md:text-base lg:text-lg font-bold leading-none hover:bg-[#663399] hover:text-yellow-500 cursor-pointer transition"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
