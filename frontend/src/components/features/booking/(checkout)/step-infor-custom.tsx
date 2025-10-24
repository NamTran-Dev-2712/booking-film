import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { Controller, useFormContext } from 'react-hook-form';
import type { Checkout } from '../../../../common/libs/zod/checkout.schema';
import InputWithIcon from '../../../ui/input/custom-input';
import TicketSummary from './ticket.summary';
import {
  useBookingStore,
  type SeatBooking,
  type TicketBooking,
} from '../../../../stores/booking/booking.store';
import type {
  CreateTransactionRequest,
  CreateTransactionTicketDto,
} from '../../../../services/transaction/dto/create-transaction.request';
import { TransactionStatus } from '../../../../common/constants/transaction.constant';
import { transactionService } from '../../../../services/transaction/transaction.service';
import { useAuthStore } from '../../../../stores/auth.store';
import { paymentService } from '../../../../services/payment/payment.service';
import { useToast } from '../../../../hooks/use-toast';

type Props = {
  onNext: () => void;
  canNext: boolean;
};

// duyet tu quantity ve dang mang
function buildTicketDtos(
  tickets: TicketBooking[],
  seats: SeatBooking[]
): CreateTransactionTicketDto[] {
  // 1) Gom ghế theo loại ve dang map "key" => [value]
  const seatsByType = seats.reduce<Map<string, SeatBooking[]>>((m, s) => {
    const list = m.get(s.seatType);
    if (list) list.push(s);
    else m.set(s.seatType, [s]);
    return m;
  }, new Map());

  // 2) Duyệt tickets và "tiêu thụ" ghế
  const result: CreateTransactionTicketDto[] = [];

  for (const t of tickets) {
    const pool = seatsByType.get(t.seatType) ?? [];
    if (pool.length < t.quantity) {
      throw new Error(
        `Không đủ ghế cho loại "${t.seatType}": cần ${t.quantity}, chỉ còn ${pool.length}`
      );
    }

    // Lấy đúng quantity ghế từ đầu danh sách (đồng thời remove khỏi pool)
    const chosen = pool.splice(0, t.quantity);

    for (const s of chosen) {
      result.push({
        id: t.id,
        seatId: s.id,
        movieType: t.movieType,
        price: t.price,
      });
    }
  }

  return result;
}

const StepCustomerInfo = ({ onNext, canNext }: Props) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useFormContext<Checkout>();
  const toast = useToast();

  const onSubmit = async () => {
    const showtime = useBookingStore.getState().showtime;
    const movie = useBookingStore.getState().movie;

    const snacks = useBookingStore.getState().snackBooking;
    const seats = useBookingStore.getState().seatBooking;
    const tickets = useBookingStore.getState().ticketBooking;

    const totalTicketFromStore = useBookingStore.getState().totalTicket;
    const totalPriceFromStore = useBookingStore.getState().totalPrice;

    const orderCode = useBookingStore.getState().orderCode;

    const user = useAuthStore.getState().user;

    // ======= Guards (narrow type) =======
    if (!showtime || typeof showtime.id !== 'number') {
      console.log('Showtime không hợp lệ');
      return;
    }
    if (!movie || typeof movie.slug !== 'string') {
      console.log('movie không hợp lệ');
      return;
    }
    if (!user) {
      console.log('user không hợp lệ');
      return;
    }
    // Map seat cho từng ticket; nếu không tìm thấy seat tương ứng seatType -> báo lỗi
    const ticketDtos = buildTicketDtos(tickets, seats);

    console.log(ticketDtos, tickets);

    const snackDtos = snacks.map(s => ({
      snackId: s.id,
      quantity: s.quantity,
      totalPrice: s.quantity * s.price,
    }));

    const overallTotalPrice = totalPriceFromStore;

    const request: CreateTransactionRequest = {
      movieSlug: movie.slug,
      userId: user?.id,
      scheduleId: showtime.id,
      totalTicket: totalTicketFromStore,
      totalPrice: overallTotalPrice,
      status: TransactionStatus.PENDING,
      tickets: ticketDtos,
      snacks: snackDtos,
    };

    let res;
    if (orderCode) {
      res = await transactionService.updateTransaction(orderCode, request);
    } else {
      res = await transactionService.createTransaction(request);
    }
    if (res.success && res.data) {
      const qr = await paymentService.getQrByOrderCode(res.data?.orderCode);
      if (qr.success && qr.data) {
        useBookingStore.getState().setOrderCode(res.data.orderCode);
        onNext();
      }
    } else {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: res.message,
        life: 3000,
      });
    }
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <section className="rounded-2xl p-6 border border-white/15 bg-transparent">
        <form className="grid gap-5" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="fullName"
            control={control}
            render={({ field }) => (
              <InputWithIcon
                id="fullName"
                label="Họ và tên"
                iconClass="pi pi-user"
                placeholder="Nhập họ và tên"
                value={field.value}
                onChange={field.onChange}
                error={errors.fullName?.message}
                disabled
              />
            )}
          />
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <InputWithIcon
                id="phone"
                label="Số điện thoại"
                iconClass="pi pi-phone"
                value={field.value}
                onChange={field.onChange}
                error={errors.phone?.message}
                disabled
              />
            )}
          />
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <InputWithIcon
                id="email"
                label="Email"
                iconClass="pi pi-envelope"
                type="email"
                placeholder="Nhập email"
                value={field.value}
                onChange={field.onChange}
                error={errors.email?.message}
                disabled
              />
            )}
          />

          <div className="flex items-center gap-3">
            <Controller
              control={control}
              name="confirmAge"
              render={({ field: { value, onChange } }) => (
                <Checkbox
                  inputId="confirmAge"
                  checked={value}
                  onChange={e => onChange(!!e.checked)}
                />
              )}
            />
            <label htmlFor="confirmAge" className="text-sm">
              Đảm bảo mua vé đúng độ tuổi.
            </label>
          </div>
          {errors.confirmAge && (
            <p className="text-xs text-red-400 -mt-3">{errors.confirmAge.message}</p>
          )}

          <div className="flex items-center gap-3">
            <Controller
              control={control}
              name="acceptTerms"
              render={({ field: { value, onChange } }) => (
                <Checkbox
                  inputId="acceptTerms"
                  checked={value}
                  onChange={e => onChange(!!e.checked)}
                />
              )}
            />
            <label htmlFor="acceptTerms" className="text-sm">
              Đồng ý với <u>điều khoản</u>.
            </label>
          </div>
          {errors.acceptTerms && (
            <p className="text-xs text-red-400 -mt-3">{errors.acceptTerms.message}</p>
          )}

          <div className="pt-2 flex gap-3">
            <Button
              type="submit"
              label="Tiếp tục"
              className="w-full bg-yellow-400 border-none text-slate-900 hover:bg-yellow-300"
              disabled={!canNext}
            />
          </div>
        </form>
      </section>
      {/* RIGHT — summary */}
      <div className="lg:pl-2">
        <TicketSummary />
      </div>
    </div>
  );
};

export default StepCustomerInfo;
