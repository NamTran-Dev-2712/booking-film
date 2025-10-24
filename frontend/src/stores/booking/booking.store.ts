// stores/booking/booking.store.ts
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { SeatType } from '../../common/constants/theater.constant';
import { useTheaterState } from './theater.store';
import type { SnackResponse } from '../../services/snack/dto/get-snack.response';
import type { MovieType } from '../../common/constants/movie.constant';

/** ===== Types ===== */
export interface MovieBooking {
  id: number;
  slug: string;
  title: string;
  movieType: MovieType;
  age_condition: number;
}
export interface CinemaBooking {
  id: number;
  name: string;
  province: string;
  ward: string;
  address_detail: string;
}
export interface ShowtimeBooking {
  id?: number;
  date?: string;
  day?: string;
  time?: string;
  theater?: string;
}

export interface SnackBooking {
  id: number;
  name: string;
  quantity: number;
  price: number;
}
export interface TicketBooking {
  id: number;
  name: string;
  quantity: number;
  price: number;
  movieType: MovieType;
  seatType: SeatType;
}
export interface SeatBooking {
  id: number;
  name: string;
  seatType: SeatType;
}

type AddSeatResult =
  | { ok: true }
  | { ok: false; reason: 'DUPLICATE' | 'NO_TICKET' | 'LIMIT_REACHED' };

/** ===== Root state  ===== */
export interface BookingRootState {
  // Showtime
  showtime: ShowtimeBooking | null;
  cinema: CinemaBooking | null;
  movie: MovieBooking | null;

  // Booking
  orderCode: string | null;
  totalTicket: number;
  totalPrice: number;
  snackBooking: SnackBooking[];
  ticketBooking: TicketBooking[];
  seatBooking: SeatBooking[];

  /** Persist controls */
  shouldPersist: boolean; // bật/tắt persist
  _tick: number;

  /** Actions (showtime) */
  setShowtime: (
    value: Partial<ShowtimeBooking> | ShowtimeBooking | null,
    opts?: { replace?: boolean }
  ) => void;
  setTheater: (theater: string) => void;
  clearShowtime: () => void;
  clearShowtimeExceptMovie: () => void;
  setMovieActive: (movie: MovieBooking | null) => void;
  setCinema: (cinema: CinemaBooking | null) => void;

  /** Actions (booking) */
  setOrderCode: (code: string | null) => void;

  increaseSnack: (snack: SnackResponse) => void;
  decreaseSnack: (id: number) => void;

  increaseTicket: (ticket: Omit<TicketBooking, 'quantity'>) => void;
  decreaseTicket: (id: number) => void;

  addSeat: (seat: SeatBooking) => AddSeatResult;
  removeSeatBooking: (id: number) => void;

  calculateTotal: () => void;
  clearBooking: () => void;

  /** Persist actions */
  commitPersist: () => void; // gọi khi đi checkout
  revokePersist: () => void; // gọi khi huỷ/thoát
}

/** ===== Helpers ===== */
const computeTotals = (state: Pick<BookingRootState, 'snackBooking' | 'ticketBooking'>) => {
  const snackTotal = state.snackBooking.reduce((s, x) => s + x.price * x.quantity, 0);
  const ticketTotal = state.ticketBooking.reduce((s, x) => s + x.price * x.quantity, 0);
  const totalTicket = state.ticketBooking.reduce((s, x) => s + x.quantity, 0);
  return { totalPrice: snackTotal + ticketTotal, totalTicket };
};

/** ===== Store  ===== */
export const useBookingStore = create<BookingRootState>()(
  persist(
    (set, get) => ({
      // Showtime
      showtime: null,
      cinema: null,
      movie: null,

      // Booking
      orderCode: null,
      totalTicket: 0,
      totalPrice: 0,
      snackBooking: [],
      ticketBooking: [],
      seatBooking: [],

      // Persist controls
      shouldPersist: false,
      _tick: 0,

      /** Showtime actions */
      setShowtime: (value, opts) => {
        if (opts?.replace) {
          set({ showtime: (value as ShowtimeBooking) ?? null });
          return;
        }
        const prev = get().showtime ?? {};
        const next = { ...prev, ...(value ?? {}) } as ShowtimeBooking;
        set({ showtime: next });
      },
      setTheater: theater => set({ showtime: { ...get().showtime, theater } }),
      clearShowtime: () => set({ showtime: null, cinema: null, movie: null }),
      clearShowtimeExceptMovie: () => set({ showtime: null, cinema: null }),
      setMovieActive: movie => set({ movie }),
      setCinema: cinema => set({ cinema }),

      /** Booking actions */
      setOrderCode: code => set({ orderCode: code }),

      increaseSnack: (snack: SnackResponse) =>
        set(state => {
          const snackBooking = [...state.snackBooking];
          const idx = snackBooking.findIndex(s => s.id === snack.id);
          if (idx >= 0) {
            snackBooking[idx] = { ...snackBooking[idx], quantity: snackBooking[idx].quantity + 1 };
          } else {
            snackBooking.push({ ...snack, quantity: 1 });
          }
          const totals = computeTotals({ snackBooking, ticketBooking: state.ticketBooking });
          return { snackBooking, ...totals };
        }),

      decreaseSnack: id =>
        set(state => {
          const snackBooking = [...state.snackBooking];
          const idx = snackBooking.findIndex(s => s.id === id);
          if (idx >= 0) {
            const q = snackBooking[idx].quantity;
            if (q > 1) snackBooking[idx] = { ...snackBooking[idx], quantity: q - 1 };
            else snackBooking.splice(idx, 1);
          }
          const totals = computeTotals({ snackBooking, ticketBooking: state.ticketBooking });
          return { snackBooking, ...totals };
        }),

      increaseTicket: ticket =>
        set(state => {
          const ticketBooking = [...state.ticketBooking];
          const idx = ticketBooking.findIndex(t => t.id === ticket.id);
          if (idx >= 0) {
            ticketBooking[idx] = {
              ...ticketBooking[idx],
              quantity: ticketBooking[idx].quantity + 1,
            };
          } else {
            ticketBooking.push({ ...ticket, quantity: 1 });
          }
          const totals = computeTotals({ snackBooking: state.snackBooking, ticketBooking });
          return { ticketBooking, ...totals };
        }),

      decreaseTicket: id =>
        set(state => {
          const ticketBooking = [...state.ticketBooking];
          const idx = ticketBooking.findIndex(t => t.id === id);
          if (idx >= 0) {
            const q = ticketBooking[idx].quantity;
            if (q > 1) ticketBooking[idx] = { ...ticketBooking[idx], quantity: q - 1 };
            else ticketBooking.splice(idx, 1);
          }
          const totals = computeTotals({ snackBooking: state.snackBooking, ticketBooking });
          return { ticketBooking, ...totals };
        }),

      addSeat: seat => {
        const state = get();
        const current = state.seatBooking ?? [];
        const ticketBooking = state.ticketBooking ?? [];

        const ticketOfType = ticketBooking.reduce(
          (sum, t) => sum + (t.seatType === seat.seatType ? t.quantity : 0),
          0
        );
        const seatOfType = current.reduce(
          (sum, s) => sum + (s.seatType === seat.seatType ? 1 : 0),
          0
        );

        if (current.some(s => s.id === seat.id)) return { ok: false, reason: 'DUPLICATE' };
        if (!ticketBooking.some(t => t.seatType === seat.seatType))
          return { ok: false, reason: 'NO_TICKET' };
        if (seatOfType >= ticketOfType) return { ok: false, reason: 'LIMIT_REACHED' };

        const seatBooking = [...current, seat];
        set({ seatBooking });

        useTheaterState.getState().setActiveSeat?.(seat.id);

        return { ok: true };
      },

      removeSeatBooking: id =>
        set(state => {
          useTheaterState.getState().setInactiveSeat?.(id);
          return { seatBooking: (state.seatBooking ?? []).filter(s => s.id !== id) };
        }),

      calculateTotal: () => {
        const { snackBooking, ticketBooking } = get();
        set(computeTotals({ snackBooking, ticketBooking }));
      },

      clearBooking: () =>
        set({
          orderCode: null,
          totalTicket: 0,
          totalPrice: 0,
          snackBooking: [],
          ticketBooking: [],
          seatBooking: [],
        }),

      /** Persist actions */
      commitPersist: () => {
        if (!get().shouldPersist) {
          set({ shouldPersist: true, _tick: get()._tick + 1 });
        } else {
          set({ _tick: get()._tick + 1 });
        }
      },
      revokePersist: () => {
        set({ shouldPersist: false });
        useBookingStore.persist?.clearStorage?.();
      },
    }),
    {
      name: 'booking',
      storage: createJSONStorage(() => sessionStorage),
      partialize: state =>
        state.shouldPersist
          ? {
              // Showtime
              showtime: state.showtime,
              cinema: state.cinema,
              movie: state.movie,
              // Booking
              orderCode: state.orderCode,
              snackBooking: state.snackBooking,
              ticketBooking: state.ticketBooking,
              seatBooking: state.seatBooking,
              shouldPersist: true, // lưu cờ để trang đích biết đã commit
            }
          : {},
      onRehydrateStorage: () => state => {
        if (!state) return;
        const { totalPrice, totalTicket } = computeTotals({
          snackBooking: state.snackBooking,
          ticketBooking: state.ticketBooking,
        });
        state.totalPrice = totalPrice;
        state.totalTicket = totalTicket;
      },
    }
  )
);

/** ===== Selectors tiện dụng ===== */

export const useTicketQty = (id: number) =>
  useBookingStore(s => s.ticketBooking?.find(t => t.id === id)?.quantity ?? 0);
export const useShowtime = () => useBookingStore(s => s.showtime);
export const useCinema = () => useBookingStore(s => s.cinema);
export const useMovie = () => useBookingStore(s => s.movie);
export const useTotalPrice = () => useBookingStore(s => s.totalPrice);
export const useTotalTicket = () => useBookingStore(s => s.totalTicket);

/** ===== Helpers khi điều hướng ===== */
export const commitBookingPersist = () => useBookingStore.getState().commitPersist();
export const revokeBookingPersist = () => useBookingStore.getState().revokePersist();

/** Reset tất cả ngoại trừ movie */
export const purgeAndRevokeExceptMovie = () => {
  const state = useBookingStore.getState();
  const movie = state.movie ?? null;

  state.revokePersist();

  useBookingStore.setState({
    movie,
    showtime: null,
    cinema: null,
    orderCode: null,
    snackBooking: [],
    ticketBooking: [],
    seatBooking: [],
    totalPrice: 0,
    totalTicket: 0,
  });
};
