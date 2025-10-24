import { useEffect, useMemo, useRef, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  cinemaSchema,
  type CinemaSchema,
} from '../../../../common/libs/zod/admin/cinema/cinema.schema';
import { FileUpload } from 'primereact/fileupload';
import type { CinemaResponse } from '../../../../services/cinema/dto/get-cinema.response';
import { userService } from '../../../../services/user/user.service';
import { useToast } from '../../../../hooks/use-toast';
import type { UserResponse } from '../../../../services/user/dto/get-user.response';
import { Avatar } from 'primereact/avatar';
import { getDefaultAvatar } from '../../../../common/helpers/get-default-avatar';
import { cinemaService } from '../../../../services/cinema/cinema.service';
import { useQueryClient } from '@tanstack/react-query';

export interface Province {
  province: string;
  wards: Ward[];
}
interface Ward {
  name: string;
}

interface Props {
  cinema?: CinemaResponse;
  isUpdate?: boolean;
}

const CinemaForm = ({ cinema, isUpdate }: Props) => {
  const toastRef = useToast();
  const queryClient = useQueryClient();

  // ---- Form ----
  const {
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
    setValue,
  } = useForm<CinemaSchema>({
    resolver: zodResolver(cinemaSchema),
    defaultValues: {
      name: cinema?.name ?? '',
      userId: cinema?.manager?.id ?? undefined,
      province: cinema?.province ?? undefined,
      ward: cinema?.ward ?? undefined,
      street: cinema?.address_detail ?? '',
      image: cinema?.image ?? undefined,
      status: cinema?.is_active ?? undefined,
    },
  });

  // ---- Local state ----
  const [loading, setLoading] = useState(false);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [listProvinces, setListProvinces] = useState<Province[]>([]);
  const [listManager, setListManager] = useState<UserResponse[]>([]);
  const [isNewImage, setIsNewImage] = useState(false);

  const provinceValue = watch('province');

  // Selected province from form, used to show wards
  const selectedProvince = useMemo(
    () => listProvinces.find(p => p.province === provinceValue) ?? null,
    [listProvinces, provinceValue]
  );

  // Reset ward when province changes
  const prevProvince = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (prevProvince.current === undefined) {
      prevProvince.current = provinceValue;
      return;
    }

    if (provinceValue !== prevProvince.current) {
      setValue('ward', '', { shouldValidate: true, shouldDirty: true });
    }

    prevProvince.current = provinceValue;
  }, [provinceValue, setValue]);

  // ---- Fetch provinces & managers ----
  useEffect(() => {
    const fetchData = async () => {
      setLoadingProvinces(true);
      setLoadingManagers(true);

      const [provinceResult, managerResult] = await Promise.allSettled([
        fetch('https://vietnamlabs.com/api/vietnamprovince').then(res => res.json()),
        userService.getManager(),
      ]);

      // Provinces
      if (provinceResult.status === 'fulfilled') {
        const provinces: Province[] = (provinceResult.value?.data ?? []).map((p: Province) => ({
          province: p.province,
          wards: p.wards ?? [],
        }));
        setListProvinces(provinces);
      } else {
        console.error(provinceResult.reason);
        toastRef.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load provinces.',
        });
      }

      // Managers
      if (managerResult.status === 'fulfilled') {
        setListManager(managerResult.value?.data?.users ?? []);
      } else {
        console.error(managerResult.reason);
        toastRef.current?.show({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load managers.',
        });
      }

      setLoadingProvinces(false);
      setLoadingManagers(false);
    };

    fetchData();
  }, [toastRef]);

  // ---- Submit ----
  const onSubmit = async (data: CinemaSchema) => {
    setLoading(true);
    const formData = new FormData();
    if (data.image instanceof File && isNewImage) {
      formData.append('image', data.image);
    }
    // common fields
    formData.append('name', data.name);
    formData.append('userId', String(data.userId));
    formData.append('province', data.province || '');
    formData.append('ward', data.ward);
    formData.append('addressDetail', data.street);

    if (isUpdate) {
      formData.append('isActive', String(data.status));
    }
    console.log(String(data.status));
    // call API
    let res;
    if (isUpdate && cinema) {
      res = await cinemaService.updateCinema(cinema.id, formData);
    } else {
      res = await cinemaService.createCinema(formData);
    }
    if (res.success) {
      toastRef.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: isUpdate ? 'Cinema updated successfully.' : 'Cinema created successfully.',
      });

      if (!isUpdate) {
        reset();
      }
    } else {
      console.error(res.message);
      toastRef.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: res.message,
      });
    }
    queryClient.invalidateQueries({ queryKey: ['cinema'] });
    setLoading(false);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full flex flex-col gap-6 max-w-2xl p-6 bg-white rounded-lg shadow"
    >
      {/* Cinema name */}
      <div className="flex flex-col gap-2">
        <label htmlFor="name">
          Cinema Name <span className="text-red-500">*</span>
        </label>
        <Controller
          name="name"
          control={control}
          render={({ field }) => <InputText id="name" placeholder="Enter cinema name" {...field} />}
        />
        {errors.name && <small className="p-error">{errors.name.message}</small>}
      </div>

      {/* Manager */}
      <div className="flex flex-col gap-2">
        <label htmlFor="userId">
          Manager <span className="text-red-500">*</span>
        </label>
        <Controller
          name="userId"
          control={control}
          render={({ field }) => (
            <Dropdown
              id="userId"
              options={listManager}
              optionLabel="full_name"
              optionValue="id"
              placeholder={loadingManagers ? 'Loading...' : 'Select manager'}
              filter
              showClear
              value={field.value}
              onChange={e => field.onChange(e.value)}
              itemTemplate={(option: UserResponse) => (
                <div className="flex items-center gap-2">
                  <Avatar
                    image={option.avatar ?? ''}
                    shape="circle"
                    size="normal"
                    label={getDefaultAvatar(option.full_name)}
                  />
                  <span>{option.full_name}</span>
                </div>
              )}
              disabled={loadingManagers}
            />
          )}
        />
        {errors.userId && <small className="p-error">{errors.userId.message}</small>}
      </div>

      {/* Image */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="image">
          Image <span className="text-red-500">*</span>
        </label>
        <Controller
          name="image"
          control={control}
          render={({ field }) => (
            <div className="card">
              <FileUpload
                mode="advanced"
                name="image"
                accept="image/*"
                maxFileSize={4 * 1024 * 1024}
                chooseLabel="Select image"
                onSelect={e => {
                  field.onChange(e.files?.[0]);
                  setIsNewImage(true);
                }}
                emptyTemplate={
                  isUpdate && cinema?.image ? (
                    <img
                      src={cinema.image}
                      alt="thumbnail"
                      className="w-full h-52 object-cover rounded"
                    />
                  ) : (
                    <p className="m-0">Drag and drop an image here to upload.</p>
                  )
                }
                auto
                className={errors.image ? 'p-invalid custom-fileupload' : 'custom-fileupload'}
              />
            </div>
          )}
        />
        {errors.image && <small className="p-error">{errors.image.message}</small>}
      </div>

      {/* Province */}
      <div className="flex flex-col gap-2">
        <label htmlFor="province">
          Province <span className="text-red-500">*</span>
        </label>
        <Controller
          name="province"
          control={control}
          render={({ field }) => (
            <Dropdown
              id="province"
              options={listProvinces}
              optionLabel="province"
              optionValue="province"
              placeholder={loadingProvinces ? 'Loading...' : 'Select province'}
              filter
              showClear
              value={field.value}
              onChange={e => field.onChange(e.value)}
              disabled={loadingProvinces}
            />
          )}
        />
        {errors.province && <small className="p-error">{errors.province.message}</small>}
      </div>

      {/* Ward */}
      <div className="flex flex-col gap-2">
        <label htmlFor="ward">
          Ward <span className="text-red-500">*</span>
        </label>
        <Controller
          name="ward"
          control={control}
          render={({ field }) => (
            <Dropdown
              id="ward"
              options={selectedProvince?.wards ?? []}
              optionLabel="name"
              optionValue="name"
              placeholder={selectedProvince ? 'Select ward' : 'Select province first'}
              filter
              showClear
              value={field.value}
              onChange={e => field.onChange(e.value)}
              disabled={!selectedProvince}
            />
          )}
        />
        {errors.ward && <small className="p-error">{errors.ward.message}</small>}
      </div>

      {/* Street */}
      <div className="flex flex-col gap-2">
        <label htmlFor="street">
          Street Address <span className="text-red-500">*</span>
        </label>
        <Controller
          name="street"
          control={control}
          render={({ field }) => (
            <InputText id="street" placeholder="Enter street address" {...field} />
          )}
        />
        {errors.street && <small className="p-error">{errors.street.message}</small>}
      </div>
      {/* status */}
      {isUpdate && (
        <div className="flex flex-col gap-2">
          <label htmlFor="is_active">Status</label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Dropdown
                id="status"
                value={field.value}
                options={[
                  { label: 'Active', value: true },
                  { label: 'Inactive', value: false },
                ]}
                onChange={e => field.onChange(e.value)}
                placeholder="Select Status"
                className="w-full"
              />
            )}
          />
        </div>
      )}

      {/* Submit */}
      <Button
        type="submit"
        label={isUpdate ? 'Update Cinema' : 'Create Cinema'}
        loading={loading}
      />
    </form>
  );
};

export default CinemaForm;
