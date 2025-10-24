import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '../../../../hooks/use-toast';
import {
  ticketSchema,
  type ticket,
} from '../../../../common/libs/zod/manager/ticket/ticket.schema';
import { SeatType } from '../../../../common/constants/theater.constant';
import { TicketStatus } from '../../../../common/constants/ticket.constants';
import type { TicketResponse } from '../../../../services/tickets/dto/get-ticket.response';
import type { UpdateTicketRequest } from '../../../../services/tickets/dto/update-ticket.request';
import type { CreateTicketRequest } from '../../../../services/tickets/dto/create-ticket.request';
import { ticketService } from '../../../../services/tickets/ticket.service';
import { MovieType } from '../../../../common/constants/movie.constant';

interface Props {
  isUpdate?: boolean;
  ticket?: TicketResponse;
}

const TicketForm = ({ isUpdate, ticket }: Props) => {
  const toastRef = useToast();

  const {
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<ticket>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      name: ticket ? ticket.name : '',
      price: ticket ? ticket.price : undefined,
      seatType: ticket ? (ticket.seatType as SeatType) : undefined,
      movieType: ticket ? (ticket.movieType as MovieType) : undefined,
      status: isUpdate && ticket ? (ticket.status as TicketStatus) : undefined,
    },
  });

  const selectedSeatType = watch('seatType');
  const selectedMovieType = watch('movieType');
  const selectedStatus = watch('status');
  const nameValue = watch('name');
  const priceValue = watch('price');

  const onSubmit = async (data: ticket) => {
    const base = {
      name: data.name,
      price: data.price,
      seatType: data.seatType,
      movieType: data.movieType,
    };

    const request: UpdateTicketRequest | CreateTicketRequest = isUpdate
      ? { ...base, status: data.status as TicketStatus }
      : base;

    const res = isUpdate
      ? await ticketService.updateTicket(Number(ticket?.id), request as UpdateTicketRequest)
      : await ticketService.createTicket(request as CreateTicketRequest);

    if (res.success) {
      toastRef.current.show({
        severity: 'success',
        summary: 'Success',
        detail: isUpdate ? 'Ticket updated successfully' : 'Ticket created successfully',
        life: 3000,
      });
      reset();
    } else {
      toastRef.current.show({
        severity: 'error',
        summary: 'Error',
        detail: res.message,
        life: 3000,
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full flex flex-col items-center gap-6 max-w-3xl p-4 md:p-6 bg-white rounded-lg shadow-md"
    >
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="name">
          Name <span className="text-red-500">*</span>
        </label>
        <InputText
          id="name"
          value={nameValue ?? ''}
          placeholder="Ticket name (e.g. Weekday Standard)"
          onChange={e => setValue('name', e.target.value, { shouldValidate: true })}
          className={errors.name ? 'p-invalid' : ''}
        />
        {errors.name && <small className="text-red-500">{errors.name.message}</small>}
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="seatType">
            Seat Type <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="seatType"
            value={selectedSeatType}
            options={Object.values(SeatType).filter(type => type !== SeatType.UNAVAILABLE)}
            placeholder="Select Seat Type"
            onChange={e => setValue('seatType', e.value as SeatType, { shouldValidate: true })}
            className={errors.seatType ? 'p-invalid' : ''}
          />
          {errors.seatType && <small className="text-red-500">{errors.seatType.message}</small>}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="ticketType">
            Ticket Type <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="movieType"
            value={selectedMovieType}
            options={Object.values(MovieType)}
            placeholder="Select Ticket Type"
            onChange={e => setValue('movieType', e.value as MovieType, { shouldValidate: true })}
            className={errors.movieType ? 'p-invalid' : ''}
          />
          {errors.movieType && <small className="text-red-500">{errors.movieType.message}</small>}
        </div>
      </div>

      {isUpdate && (
        <div className="w-full flex flex-col gap-2">
          <label htmlFor="status">
            Status <span className="text-red-500">*</span>
          </label>
          <Dropdown
            id="status"
            value={selectedStatus ?? null}
            options={(Object.values(TicketStatus) as TicketStatus[]).filter(
              s => s !== TicketStatus.DELETED
            )}
            placeholder="Select Status"
            onChange={e => setValue('status', e.value as TicketStatus, { shouldValidate: true })}
            className={errors.status ? 'p-invalid' : ''}
          />
          {errors.status && <small className="text-red-500">{errors.status.message}</small>}
        </div>
      )}

      <div className="w-full flex flex-col gap-2">
        <label htmlFor="price">
          Price <span className="text-red-500">*</span>
        </label>
        <InputNumber
          id="price"
          value={priceValue}
          placeholder="Enter price"
          mode="currency"
          currency="VND"
          locale="vi-VN"
          onValueChange={e => setValue('price', (e.value as number) ?? 1, { shouldValidate: true })}
          className={errors.price ? 'p-invalid' : ''}
        />
        {errors.price && <small className="text-red-500">{errors.price.message}</small>}
      </div>

      <Button
        type="submit"
        label={
          isSubmitting
            ? isUpdate
              ? 'Updating...'
              : 'Submitting...'
            : isUpdate
              ? 'Update'
              : 'Submit'
        }
        className="w-full"
        disabled={isSubmitting}
      />
    </form>
  );
};

export default TicketForm;
