import { create } from 'zustand';
import { SeatType } from '../../../common/constants/theater.constant';
import { convertRowToLabel } from '../../../common/helpers/convert-row-to-label';
import type { GetDetailTheaterResponse } from '../../../services/theater/dto/get-theater.response';

export interface Seat {
  id?: number;
  position: number;
  seatType: SeatType;
  name: string;
  row: number;
  col: number;
  isCenter: boolean;
  isMaintain?: boolean;
  isBooked?: boolean;
}

export interface Theater {
  name: string;
  totalSeat: number;
  rows: number;
  cols: number;
}

export interface TheaterState {
  theater: Theater;
  seats: Seat[];
  isGenerate: boolean;
  setGenerate: (value: boolean) => void;
  setTheater: (theater: Theater) => void;
  initTheater: (data: GetDetailTheaterResponse) => void;
  resetTheater: () => void;
  addSeat: (seat: Seat) => void;
  removeSeat: (position: number) => void;
  updateSeatNames: (row: number) => void;
  getRowSeats: (row: number) => Seat[];
  updateCenterSeat: (position: number) => void;
  updateMaintainSeat: (position: number) => void;
}

// Zustand store
export const useTheaterState = create<TheaterState>((set, get) => ({
  theater: {
    name: '',
    totalSeat: 0,
    rows: 0,
    cols: 0,
  },
  isGenerate: false,
  seats: [],

  setGenerate: (value: boolean) => set({ isGenerate: value }),

  setTheater: (theater: Theater) => set({ theater }),

  initTheater: (data: GetDetailTheaterResponse) => {
    set({
      theater: {
        name: data.theater.name,
        totalSeat: data.theater.total_seats,
        rows: data.theater.rows,
        cols: data.theater.columns,
      },
      seats: data.seats.map(seat => ({
        name: seat.name,
        row: seat.row,
        col: seat.column,
        seatType: seat.type,
        position: seat.row * data.theater.columns + seat.column,
        isMaintain: seat.is_maintain,
        isCenter: seat.is_center,
      })),
    });
  },

  resetTheater: () =>
    set({
      theater: { name: '', totalSeat: 0, rows: 0, cols: 0 },
      seats: [],
      isGenerate: false,
    }),

  addSeat: (seat: Seat) => {
    const state = get();
    const existingSeat = state.seats.find(s => s.position === seat.position);

    if (existingSeat) {
      return;
    }

    set(state => ({
      seats: [...state.seats, seat],
      theater: {
        ...state.theater,
        totalSeat: state.theater.totalSeat + 1,
      },
    }));
  },

  removeSeat: (position: number) => {
    const state = get();
    const seatToRemove = state.seats.find(s => s.position === position);

    if (!seatToRemove) return;

    const row = seatToRemove.row;

    set(state => ({
      seats: state.seats.filter(s => s.position !== position),
      theater: {
        ...state.theater,
        totalSeat: state.theater.totalSeat - 1,
      },
    }));

    // update all name seat in row
    get().updateSeatNames(row);
  },

  updateSeatNames: (row: number) => {
    const state = get();
    const { seats } = state;

    // get all seat in row and sort by col
    const rowSeats = seats.filter(seat => seat.row === row).sort((a, b) => a.col - b.col);

    let seatCounter = 1;
    const updatedSeats = [...seats];

    // renumber all seat in row
    for (const seat of rowSeats) {
      const seatIndex = updatedSeats.findIndex(s => s.position === seat.position);

      if (seat.seatType === SeatType.SINGLE) {
        updatedSeats[seatIndex] = {
          ...seat,
          name: `${convertRowToLabel(row)}${seatCounter}`,
        };
        seatCounter++;
      } else {
        // couple occopy 2 cols
        updatedSeats[seatIndex] = {
          ...seat,
          name: `${convertRowToLabel(row)}${seatCounter}-${seatCounter + 1}`,
        };
        seatCounter += 2;
      }
    }

    set({ seats: updatedSeats });
  },

  getRowSeats: (row: number) => {
    const state = get();
    return state.seats.filter(seat => seat.row === row).sort((a, b) => a.col - b.col);
  },

  updateCenterSeat: (position: number) => {
    const state = get();
    const seat = state.seats.find(s => s.position === position);

    if (!seat) return;

    set(state => ({
      seats: state.seats.map(s => {
        if (s.position === position) {
          return {
            ...s,
            isCenter: !s.isCenter,
          };
        }
        return s;
      }),
    }));
  },

  updateMaintainSeat: (position: number) => {
    const state = get();
    const seat = state.seats.find(s => s.position === position);

    if (!seat) return;

    set(state => ({
      seats: state.seats.map(s => {
        if (s.position === position) {
          return {
            ...s,
            isMaintain: !s.isMaintain,
          };
        }
        return s;
      }),
    }));
  },
}));
