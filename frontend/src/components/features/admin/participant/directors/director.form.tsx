import type { CountryData } from 'emoji-flags';
import emojiFlags from 'emoji-flags';
import { useEffect, useState } from 'react';
import { useToast } from '../../../../../hooks/use-toast';
import { InputText } from 'primereact/inputtext';
import { Calendar } from 'primereact/calendar';
import CountryDropdown from '../../../../ui/dropdown/country.dropdown';
import { FileUpload } from 'primereact/fileupload';
import { InputTextarea } from 'primereact/inputtextarea';
import { Button } from 'primereact/button';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createDirectorSchema,
  type CreateDirectorSchema,
} from '../../../../../common/libs/zod/admin/participant/create-director.schema';
import { participantService } from '../../../../../services/participant/participant.service';
import { ParticipantType } from '../../../../../common/constants/participant.constant';
import dayjs from 'dayjs';
import type { ParticipantResponse } from '../../../../../services/participant/dto/get-participant.response';
import { useQueryClient } from '@tanstack/react-query';

interface Props {
  participant?: ParticipantResponse;
  isUpdate?: boolean;
}

const DirectorForm = ({ participant, isUpdate }: Props) => {
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateDirectorSchema>({
    resolver: zodResolver(createDirectorSchema),
  });

  useEffect(() => {
    fetchCountries();
  }, []);

  useEffect(() => {
    if (isUpdate && participant) {
      const country: CountryData | undefined = countries.find(
        country => country.code === participant.country_code
      );

      reset({
        name: participant.name,
        birthday: participant.birthday ? dayjs(participant.birthday).toDate() : undefined,
        height: participant.height || undefined,
        country: country,
        avatar: participant.avatar || undefined,
        biography: participant.biography || undefined,
      });
    }
  }, [participant, isUpdate, reset, countries]);

  const fetchCountries = async () => {
    const dataCountry: CountryData[] = emojiFlags.data;
    setCountries(dataCountry);
  };

  const onSubmit = async (data: CreateDirectorSchema) => {
    setLoading(true);

    let country: CountryData | undefined = undefined;
    if (data.country) {
      country = countries.find(c => c.code === data.country?.code);
    }

    const formData = new FormData();

    // avatar
    if (isUpdate) {
      // new avatar update
      if (data.avatar instanceof File) {
        formData.append('avatar', data.avatar);
      }
    } else {
      if (data.avatar instanceof File) {
        formData.append('avatar', data.avatar);
      }
    }

    // common fields
    formData.append('name', data.name);
    if (data.birthday) {
      formData.append('birthday', dayjs(data.birthday).format('YYYY-MM-DD'));
    }
    formData.append('height', data.height?.toString() || '');
    formData.append('country_code', country?.code || '');
    formData.append('country', country?.name || '');
    formData.append('biography', data.biography || '');

    if (!isUpdate) {
      formData.append('type', ParticipantType.DIRECTOR);
    }

    // call API
    let res;
    if (isUpdate && participant) {
      res = await participantService.updateParticipant(participant.id, formData);
    } else {
      res = await participantService.createParticipant(formData);
    }

    if (res.success) {
      toast.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: isUpdate ? 'Director updated successfully!' : 'Director created successfully!',
        life: 3000,
      });

      if (!isUpdate) {
        reset();
      }

      queryClient.invalidateQueries({ queryKey: ['participant'] });
    } else {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: res.message,
        life: 3000,
      });
    }

    setLoading(false);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full flex flex-col items-center gap-6 max-w-3xl p-4 md:p-6 bg-white rounded-lg shadow-md"
    >
      {/* name */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="name">
          Fullname <span className="text-red-500">*</span>
        </label>
        <InputText
          id="name"
          aria-describedby="name-help"
          placeholder="Enter director's fullname"
          {...register('name')}
          className={errors.name ? 'p-invalid' : ''}
        />
        {errors.name && <small className="p-error">{errors.name.message}</small>}
      </div>

      {/* birthday and height */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="birthday">Birthday</label>
          <Controller
            name="birthday"
            control={control}
            render={({ field }) => (
              <Calendar
                id="birthday"
                locale="vi"
                showIcon
                maxDate={new Date()}
                placeholder="Enter director's birthday"
                value={field.value}
                onChange={e => field.onChange(e.value || undefined)}
                className={errors.birthday ? 'p-invalid' : ''}
              />
            )}
          />
          {errors.birthday && <small className="p-error">{errors.birthday.message}</small>}
        </div>

        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="height">Height (cm)</label>
          <InputText
            id="height"
            aria-describedby="height-help"
            placeholder="Enter director's height"
            keyfilter={'int'}
            maxLength={3}
            {...register('height', {
              setValueAs: v => (v === '' ? undefined : Number(v)),
            })}
            className={errors.height ? 'p-invalid' : ''}
          />
          {errors.height && <small className="p-error">{errors.height.message}</small>}
        </div>
      </div>

      {/* country */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="country">Country</label>
        <Controller
          name="country"
          control={control}
          render={({ field }) => (
            <CountryDropdown
              countries={countries}
              value={field.value}
              onChange={e => field.onChange(e.value)}
              optionLabel="name"
              editable
              filter
              placeholder="Select a country"
              className={errors.country ? 'p-invalid' : ''}
            />
          )}
        />
        {errors.country && <small className="p-error">{errors.country.message}</small>}
      </div>

      {/* avatar */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="avatar">
          Avatar <span className="text-red-500">*</span>
        </label>
        <Controller
          name="avatar"
          control={control}
          render={({ field }) => (
            <div className="card">
              <FileUpload
                mode="advanced"
                name="avatar"
                accept="image/*"
                maxFileSize={4 * 1024 * 1024}
                chooseLabel="Select Avatar"
                onSelect={e => field.onChange(e.files[0])}
                emptyTemplate={
                  isUpdate ? (
                    <img
                      src={participant?.avatar}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <p className="m-0">Drag and drop files to here to upload.</p>
                  )
                }
                auto
                className={errors.avatar ? 'p-invalid' : ''}
              />
            </div>
          )}
        />
        {errors.avatar && <small className="p-error">{errors.avatar.message}</small>}
      </div>

      {/* biography */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="biography">Biography</label>
        <InputTextarea
          id="biography"
          aria-describedby="biography-help"
          placeholder="Enter director's biography (optional)"
          rows={5}
          {...register('biography')}
          className={errors.biography ? 'p-invalid' : ''}
        />
        {errors.biography && <small className="p-error">{errors.biography.message}</small>}
      </div>

      {/* create actor */}
      <div className="w-full flex flex-col gap-2">
        <Button
          label={isUpdate ? 'Update Director' : 'Create Director'}
          type="submit"
          loading={loading}
        />
      </div>
    </form>
  );
};

export default DirectorForm;
