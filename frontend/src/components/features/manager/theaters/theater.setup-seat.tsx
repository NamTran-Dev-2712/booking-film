import { Image } from 'primereact/image';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { Tag } from 'primereact/tag';
import { useEffect, useState } from 'react';

import { Button } from 'primereact/button';
import { useTheaterState } from '../../../../stores/management/theater/theater.store';
import { SeatType } from '../../../../common/constants/theater.constant';
import { useToast } from '../../../../hooks/use-toast';
import type { CreateTheaterRequest } from '../../../../services/theater/dto/create-theater.request';
import { theaterService } from '../../../../services/theater/theater.service';
import Screen from '../../../ui/screen';
import { convertRowToLabel } from '../../../../common/helpers/convert-row-to-label';
import SingleSeatLabel from '../../../ui/label/single-seat.label';
import CoupleSeatLabel from '../../../ui/label/couple-seat.label';
import AddSeat from '../../../ui/button/add-seat.button';
import type { UpdateTheaterRequest } from '../../../../services/theater/dto/update-theater.request';

interface Props {
  theaterId?: number;
  isUpdate?: boolean;
}

const TheaterSetupSeat = ({ theaterId, isUpdate }: Props) => {
  const { theater, seats, resetTheater } = useTheaterState();
  const [selectedSeat, setSelectedSeat] = useState<SeatType>(SeatType.SINGLE);
  const [isLoading, setIsLoading] = useState(false);
  const { cols, rows, totalSeat } = theater;
  const toastRef = useToast();

  // create grid cells, ensure all cells are displayed
  const gridCells = [];

  for (let row = 0; row < rows; row++) {
    const rowSeats = seats.filter(seat => Math.floor(seat.position / cols) === row);
    const occupiedPositions = new Set(rowSeats.map(seat => seat.position));

    for (let col = 0; col < cols; col++) {
      const currentPosition = row * cols + col;
      const seat = rowSeats.find(s => s.position === currentPosition);

      // check if the current cell is occupied by a couple seat (part 2)
      const isOccupiedByCouple = rowSeats.some(
        s => s.seatType === SeatType.COUPLE && s.position === currentPosition - 1
      );

      if (isOccupiedByCouple) {
        // cell is occupied by a couple seat from the previous cell, skip
        continue;
      }

      if (seat) {
        if (seat.seatType === SeatType.SINGLE) {
          // single seat occupy 1 cell
          gridCells.push({
            position: currentPosition,
            seat,
            colSpan: 1,
            rowSpan: 1,
            type: 'seat',
            row,
            col,
          });
        } else {
          // couple seat occupy 2 cells
          gridCells.push({
            position: currentPosition,
            seat,
            colSpan: 2,
            rowSpan: 1,
            type: 'seat',
            row,
            col,
          });
        }
      } else {
        // empty cell
        if (selectedSeat === SeatType.SINGLE) {
          gridCells.push({
            position: currentPosition,
            seat: null,
            colSpan: 1,
            rowSpan: 1,
            type: 'add',
            row,
            col,
          });
        } else {
          // check if there are enough empty cells to form a couple seat
          const nextPosition = currentPosition + 1;
          const nextCol = col + 1;
          const isNextCellAvailable =
            nextCol < cols &&
            !occupiedPositions.has(nextPosition) &&
            !rowSeats.some(s => s.seatType === SeatType.COUPLE && s.position === nextPosition - 1);

          if (isNextCellAvailable) {
            gridCells.push({
              position: currentPosition,
              seat: null,
              colSpan: 2,
              rowSpan: 1,
              type: 'add',
              row,
              col,
            });
            // skip the next cell because it is already included in the couple seat
            col += 1;
          } else {
            gridCells.push({
              position: currentPosition,
              seat: null,
              colSpan: 1,
              rowSpan: 1,
              type: 'add-single',
              row,
              col,
            });
          }
        }
      }
    }
  }

  useEffect(() => {
    console.log(seats);
    console.log(theater);
  }, [seats, theater]);

  const handleTheaterAction = async () => {
    setIsLoading(true);
    const baseRequest = {
      name: theater.name,
      cols,
      rows,
      total_seats: totalSeat,
      total_seat_maintain: seats.filter(s => s.isMaintain).length,
    };

    console.log(baseRequest);

    const request = {
      ...baseRequest,
      seats: seats.map(seat => ({
        row: seat.row,
        col: seat.col,
        name: seat.name,
        is_center: seat.isCenter,
        seat_type: seat.seatType,
        ...(isUpdate ? { is_maintain: seat.isMaintain } : {}),
      })),
    } as typeof isUpdate extends true ? UpdateTheaterRequest : CreateTheaterRequest;

    if (isUpdate && !theaterId) {
      toastRef.current.show({
        severity: 'error',
        summary: 'Error',
        detail: 'Theater ID is required',
        life: 3000,
      });
      return;
    }

    const res = isUpdate
      ? await theaterService.updateTheater(Number(theaterId), request as UpdateTheaterRequest)
      : await theaterService.createTheater(request as CreateTheaterRequest);

    if (res && res.success) {
      toastRef.current.show({
        severity: 'success',
        summary: 'Success',
        detail: isUpdate ? 'Theater updated successfully' : 'Theater created successfully',
        life: 3000,
      });
      if (!isUpdate) {
        resetTheater();
      }
    } else {
      toastRef.current.show({
        severity: 'error',
        summary: 'Error',
        detail: res.message,
        life: 3000,
      });
    }

    setIsLoading(false);
  };

  return (
    <div className="w-full p-4">
      <Screen />

      {/* Info rows and cols */}
      <Card className="my-4 shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Setup seat</h2>
          <div className="flex gap-4">
            {isUpdate && (
              <div className="relative rounded-lg border-2 border-blue-500">
                <span className="text-blue-500 px-1">Double Click is center</span>
              </div>
            )}
            <div className="relative rounded-lg border-2 border-black w-16">
              <span className="px-1">Normal</span>
            </div>
            <div className="relative rounded-lg border-2 border-red-500 w-16">
              <span className="text-red-500 px-1">Center</span>
            </div>
            <Tag value={`${rows} rows`} severity="info" />
            <Tag value={`${cols} cols`} severity="info" />
          </div>
        </div>

        <Divider />

        <div className="flex flex-row items-center gap-6 justify-center my-4">
          {/* Single Seat */}
          <div
            className={`
            flex flex-col items-center p-2 rounded-xl cursor-pointer 
            transition-all duration-300
            ${
              selectedSeat === SeatType.SINGLE
                ? 'ring-2 ring-green-500 bg-green-50 shadow-lg scale-105'
                : 'hover:scale-105 hover:shadow-md'
            }
          `}
            onClick={() => setSelectedSeat(SeatType.SINGLE)}
          >
            <Image src="/src/assets/images/seat-single.png" alt="seat" className="w-16 h-auto" />
            <span className="text-sm mt-1">Single Seat</span>
          </div>

          {/* Couple Seat */}
          <div
            className={`
            flex flex-col items-center p-2 rounded-xl cursor-pointer 
            transition-all duration-300
            ${
              selectedSeat === SeatType.COUPLE
                ? 'ring-2 ring-pink-500 bg-pink-50 shadow-lg scale-105'
                : 'hover:scale-105 hover:shadow-md'
            }
          `}
            onClick={() => setSelectedSeat(SeatType.COUPLE)}
          >
            <Image
              src="/src/assets/images/seat-couple.png"
              alt="couple seat"
              className="w-16 h-auto"
            />
            <span className="text-sm mt-1">Couple Seat</span>
          </div>
        </div>
      </Card>

      {/* Grid container with row labels */}
      <div className="flex">
        {/* Column for row labels */}
        <div className="flex flex-col mr-3 justify-center">
          {Array.from({ length: rows }, (_, rowIndex) => (
            <div
              key={rowIndex}
              className="h-[50px] flex items-center justify-center font-bold text-gray-600 mb-4"
              style={{ height: '50px' }}
            >
              {convertRowToLabel(rowIndex)}
            </div>
          ))}
        </div>

        {/* Grid main */}
        <div
          className="grid gap-4 flex-1"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          }}
        >
          {gridCells.map((cell, index) => {
            const style = {
              gridColumn: `span ${cell.colSpan}`,
            };

            if (cell.type === 'seat') {
              return (
                <div
                  key={index}
                  className="w-full h-full flex justify-center items-center"
                  style={style}
                >
                  {cell.seat && cell.seat.seatType === SeatType.SINGLE ? (
                    <div className="w-full h-8">
                      <SingleSeatLabel
                        seat={{ ...cell.seat, id: cell.seat.id || 0 }}
                        isAdmin
                        isUpdate
                      />
                    </div>
                  ) : cell.seat && cell.seat.seatType === SeatType.COUPLE ? (
                    <div className="w-full h-8">
                      <CoupleSeatLabel
                        seat={{ ...cell.seat, id: cell.seat.id || 0 }}
                        isAdmin
                        isUpdate
                      />
                    </div>
                  ) : null}
                </div>
              );
            } else if (cell.type === 'add-single') {
              return (
                <div key={index} className="w-full h-full" style={style}>
                  <AddSeat position={cell.position} seatType={SeatType.SINGLE} />
                </div>
              );
            } else {
              return (
                <div key={index} className="w-full h-full" style={style}>
                  <AddSeat position={cell.position} seatType={selectedSeat} />
                </div>
              );
            }
          })}
        </div>
      </div>

      {/* submit seat */}
      <div className="mt-4 flex items-center justify-center">
        <Button
          label={isUpdate ? 'Update Theater' : 'Create Theater'}
          onClick={handleTheaterAction}
          loading={isLoading}
        />
      </div>
    </div>
  );
};

export default TheaterSetupSeat;
