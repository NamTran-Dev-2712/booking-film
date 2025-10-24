import { SeatType } from '../../../common/constants/theater.constant';
import { useTheaterState, type Seat } from '../../../stores/management/theater/theater.store';

interface Props {
  position: number;
  seatType: SeatType;
}

const AddSeat = ({ position, seatType }: Props) => {
  const { theater, addSeat, seats, updateSeatNames } = useTheaterState();
  const { cols } = theater;

  const handleAddSeat = () => {
    const row = Math.floor(position / cols);
    const col = position % cols;

    // check if seat already exists
    const existingSeat = seats.find(s => s.position === position);
    if (existingSeat) {
      return;
    }

    // check couple seat: ensure next cell empty
    if (seatType === SeatType.COUPLE) {
      const nextPosition = position + 1;
      const nextRow = Math.floor(nextPosition / cols);

      // if next row is not the same or next seat already exists
      if (nextRow !== row || seats.find(s => s.position === nextPosition)) {
        return;
      }
    }

    // create tmp name, updateSeatNames will fill correct
    const seat: Seat = {
      position: position,
      seatType: seatType,
      name: '',
      row: row,
      col: col,
      isCenter: false,
    };

    addSeat(seat);

    // update all seat names
    updateSeatNames(row);
  };

  return (
    <div
      className="
                w-full h-full flex items-center justify-center 
                mx-auto 
                bg-blue-50 border-2 border-dashed border-blue-200 
                rounded-xl 
                cursor-pointer 
                transition-all duration-300 ease-in-out
                hover:bg-blue-100 hover:border-blue-400 hover:scale-105 hover:shadow-md
                active:scale-95
              "
      style={{
        maxWidth: seatType === 'COUPLE' ? '100%' : '50px',
        minWidth: seatType === 'COUPLE' ? '100%' : '50px',
        maxHeight: '50px',
        minHeight: '50px',
      }}
      onClick={handleAddSeat}
    >
      <span className="pi pi-plus-circle text-blue-400 text-xl transition-colors duration-300 hover:text-blue-600"></span>
    </div>
  );
};

export default AddSeat;
