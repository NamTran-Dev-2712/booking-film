import { Button } from 'primereact/button';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import { useMovieQuery } from '../../../../hooks/use-movie.query';
import { MovieStatus } from '../../../../common/constants/movie.constant';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import {
  scheduleSchema,
  type ScheduleFormData,
} from '../../../../common/libs/zod/manager/schedule/create-schedule.schema';
import { useTheaterQuery } from '../../../../hooks/use-theater.query';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import type { CreateScheduleRequest } from '../../../../services/schedule/dto/create-schedule.request';
import { scheduleService } from '../../../../services/schedule/schedule.service';
import { useToast } from '../../../../hooks/use-toast';
import type { GetScheduleByIdResponse } from '../../../../services/schedule/dto/get-schedule.response';
import type { UpdateScheduleRequest } from '../../../../services/schedule/dto/update-schedule.request';

dayjs.extend(utc);
dayjs.extend(timezone);

interface Props {
  isUpdate?: boolean;
  schedule?: GetScheduleByIdResponse;
}

const ScheduleForm = ({ isUpdate, schedule }: Props) => {
  const { data: movies } = useMovieQuery({
    page: 1,
    limit: 999,
    status: MovieStatus.SHOWING,
  });

  const { data: theaters } = useTheaterQuery({
    page: 1,
    limit: 999,
  });

  const toastRef = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
  } = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      movie: null,
      theater: null,
      date: new Date(),
      time: new Date(),
    },
  });

  // Register custom fields cho PrimeReact components
  useEffect(() => {
    register('movie');
    register('theater');
    register('date');
    register('time');
  }, [register]);

  // default value schedule
  useEffect(() => {
    if (schedule) {
      if (!movies || !theaters) return;

      const movie = movies.movies.find(m => m.id === schedule.movie_id) ?? null;
      const theater = theaters.theaters.find(t => t.id === schedule.theater_id) ?? null;

      setValue('movie', movie);
      setValue('movie.id', schedule.movie_id);

      setValue('theater', theater);
      setValue('theater.id', schedule.theater_id);

      const dateTime = new Date(schedule.release_date_time);
      setValue('date', dateTime);
      setValue('time', dateTime);
    }
  }, [schedule, setValue, movies, theaters]);

  const onSubmit = async (data: ScheduleFormData) => {
    const combinedDateTime = combineDateAndTime(data.date, data.time);

    // convert Viet Nam time to UTC
    const vnDateTime = dayjs(combinedDateTime).tz('Asia/Ho_Chi_Minh');

    if (!data.movie || !data.theater) {
      toastRef.current.show({
        severity: 'error',
        summary: 'Error',
        detail: 'Please select a movie and theater',
        life: 3000,
      });
      return;
    }

    const request = {
      movie_id: data.movie.id,
      theater_id: data.theater.id,
      datetime: vnDateTime.format(),
    } as typeof isUpdate extends true ? UpdateScheduleRequest : CreateScheduleRequest;

    const res = isUpdate
      ? await scheduleService.updateSchedule(Number(schedule?.id), request)
      : await scheduleService.createSchedule(request);

    if (res.success) {
      toastRef.current.show({
        severity: 'success',
        summary: 'Success',
        detail: isUpdate ? 'Schedule updated successfully' : 'Schedule created successfully',
        life: 3000,
      });
    } else {
      toastRef.current.show({
        severity: 'error',
        summary: 'Error',
        detail: res.message,
        life: 3000,
      });
    }
  };

  const combineDateAndTime = (date: Date, time: Date): Date => {
    const combined = new Date(date);
    combined.setHours(time.getHours());
    combined.setMinutes(time.getMinutes());
    combined.setSeconds(0);
    combined.setMilliseconds(0);
    return combined;
  };

  const selectedMovie = watch('movie');
  const selectedTheater = watch('theater');
  const selectedDate = watch('date');
  const selectedTime = watch('time');

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full flex flex-col items-center gap-6 max-w-3xl p-4 md:p-6 bg-white rounded-lg shadow-md"
    >
      {/* movie */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="movie">
            Movie <span className="text-red-500">*</span>
          </label>
          <Dropdown
            value={selectedMovie}
            options={movies?.movies}
            optionLabel="title_vi"
            placeholder="Select Movie"
            filter
            onChange={e => setValue('movie', e.value, { shouldValidate: true })}
            className={errors.movie ? 'p-invalid' : ''}
          />
          {errors.movie && <small className="text-red-500">{errors.movie.message}</small>}
        </div>
      </div>

      {/* theater */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="theater">
            Theater <span className="text-red-500">*</span>
          </label>
          <Dropdown
            value={selectedTheater}
            options={theaters?.theaters}
            optionLabel="name"
            placeholder="Select Theater"
            filter
            onChange={e => setValue('theater', e.value, { shouldValidate: true })}
            className={errors.theater ? 'p-invalid' : ''}
          />
          {errors.theater && <small className="text-red-500">{errors.theater.message}</small>}
        </div>
      </div>

      {/* date and time */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="date">
            Date <span className="text-red-500">*</span>
          </label>
          <Calendar
            value={selectedDate}
            locale="vi"
            showIcon
            placeholder="Select Date"
            onChange={e => setValue('date', e.value as Date, { shouldValidate: true })}
            className={errors.date ? 'p-invalid' : ''}
            minDate={new Date()}
            dateFormat="dd/mm/yy"
          />
          {errors.date && <small className="text-red-500">{errors.date.message}</small>}
        </div>

        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="time">
            Time <span className="text-red-500">*</span>
          </label>
          <Calendar
            value={selectedTime}
            locale="vi"
            showIcon
            timeOnly
            icon={() => <i className="pi pi-clock" />}
            placeholder="Select Time"
            onChange={e => setValue('time', e.value as Date, { shouldValidate: true })}
            className={errors.time ? 'p-invalid' : ''}
          />
          {errors.time && <small className="text-red-500">{errors.time.message}</small>}
        </div>
      </div>

      {/* submit */}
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

export default ScheduleForm;
