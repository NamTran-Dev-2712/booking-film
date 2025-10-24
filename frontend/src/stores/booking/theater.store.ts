import { create } from 'zustand';
import { SeatType } from '../../common/constants/theater.constant';
import type { GetDetailTheaterResponse } from '../../services/theater/dto/get-theater.response';

export interface Seat {
  id: number;
  position: number;
  seatType: SeatType;
  name: string;
  row: number;
  col: number;
  isCenter: boolean;
  isBooked?: boolean;
  isActive?: boolean;
  isMaintain?: boolean;
}

export interface Theater {
  cinemaId: number;
  name: string;
  totalSeat: number;
  rows: number;
  cols: number;
}

export interface TheaterState {
  theater: Theater;
  seats: Seat[];
  setActiveSeat: (id: number) => void;
  setInactiveSeat: (id: number) => void;
  setTheater: (theater: Theater) => void;
  initTheater: (data: GetDetailTheaterResponse) => void;
  resetTheater: () => void;
}

// Zustand store
export const useTheaterState = create<TheaterState>(set => ({
  theater: {
    cinemaId: 0,
    name: '',
    totalSeat: 0,
    rows: 0,
    cols: 0,
  },
  isGenerate: false,
  seats: [],

  setTheater: (theater: Theater) => set({ theater }),

  initTheater: (data: GetDetailTheaterResponse) => {
    set({
      theater: {
        cinemaId: data.theater.cinemaId,
        name: data.theater.name,
        totalSeat: data.theater.total_seats,
        rows: data.theater.rows,
        cols: data.theater.columns,
      },
      seats: data.seats.map(seat => ({
        id: seat.id,
        name: seat.name,
        row: seat.row,
        col: seat.column,
        seatType: seat.type,
        position: seat.row * data.theater.columns + seat.column,
        isMaintain: seat.is_maintain,
        isCenter: seat.is_center,
        isBooked: seat.is_booking,
      })),
    });
  },

  setActiveSeat: id =>
    set(state => {
      const seats = [...state.seats];
      const idx = seats.findIndex(t => t.id === id);
      if (idx >= 0)
        seats[idx] = {
          ...seats[idx],
          isActive: true,
        };
      return { seats };
    }),
  setInactiveSeat: id =>
    set(state => {
      console.log(id);
      const seats = [...state.seats];
      const idx = seats.findIndex(t => t.id === id);
      if (idx >= 0)
        seats[idx] = {
          ...seats[idx],
          isActive: false,
        };
      return { seats };
    }),

  resetTheater: () =>
    set({
      theater: { cinemaId: 0, name: '', totalSeat: 0, rows: 0, cols: 0 },
      seats: [],
    }),
}));
