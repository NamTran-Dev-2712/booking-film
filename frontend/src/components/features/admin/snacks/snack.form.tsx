import { useMemo, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { FileUpload } from 'primereact/fileupload';
import { InputTextarea } from 'primereact/inputtextarea';
import { Button } from 'primereact/button';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '../../../../hooks/use-toast';
import { Dropdown } from 'primereact/dropdown';
import { SnackType } from '../../../../common/constants/snack.constants';
import {
  createSnackSchema,
  type CreateSnackSchema,
} from '../../../../common/libs/zod/admin/snack/create-snack.schema';
import type { SnackResponse } from '../../../../services/snack/dto/get-snack.response';
import { snackService } from '../../../../services/snack/snack.service';

interface Props {
  snack?: SnackResponse;
  isUpdate?: boolean;
}

const SnackForm = ({ snack, isUpdate }: Props) => {
  const [loading, setLoading] = useState(false);
  const [isNewThumbnail, setIsNewThumnail] = useState<boolean>(false);
  const toast = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateSnackSchema>({
    resolver: zodResolver(createSnackSchema),
    defaultValues: {
      name: snack?.name ?? undefined,
      price: snack?.price ?? undefined,
      type: snack?.type ?? SnackType.POPCORN,
      thumbnail: snack?.thumbnail,
      description: snack?.description ?? undefined,
    },
  });

  const snackType = useMemo(
    () => [
      { name: 'POPCORN', code: SnackType.POPCORN },
      { name: 'DRINK', code: SnackType.DRINK },
      { name: 'COMBO', code: SnackType.COMBO },
    ],
    []
  );

  const onSubmit = async (data: CreateSnackSchema) => {
    setLoading(true);

    const formData = new FormData();
    if (data.thumbnail instanceof File && isNewThumbnail) {
      formData.append('thumbnail', data.thumbnail);
    }
    console.log(data.price, String(data.price));
    // common fields
    formData.append('name', data.name);
    formData.append('description', data.description || '');
    formData.append('type', data.type);
    formData.append('price', String(data.price));

    // call API
    let res;
    if (isUpdate && snack) {
      res = await snackService.updateSnack(snack.id, formData);
    } else {
      res = await snackService.createSnack(formData);
    }

    if (res.success) {
      toast.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: isUpdate ? 'Snack updated successfully!' : 'Snack created successfully!',
        life: 3000,
      });

      if (!isUpdate) {
        reset();
      }

      queryClient.invalidateQueries({ queryKey: ['snack'] });
    } else {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: res.message,
        life: 3000,
      });
    }

    queryClient.invalidateQueries({ queryKey: ['snack'] });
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
          Food Name <span className="text-red-500">*</span>
        </label>
        <InputText
          id="name"
          aria-describedby="name-help"
          placeholder="Enter food name"
          {...register('name')}
          className={errors.name ? 'p-invalid' : ''}
        />
        {errors.name && <small className="p-error">{errors.name.message}</small>}
      </div>
      {/* price */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="price">
          Price <span className="text-red-500">*</span>
        </label>
        <InputText
          id="price"
          type="number"
          onWheel={e => (e.target as HTMLInputElement).blur()}
          aria-describedby="price-help"
          placeholder="Enter director's fullname"
          {...register('price', { valueAsNumber: true })}
          className={errors.name ? 'p-invalid' : ''}
        />
        {errors.price && <small className="p-error">{errors.price.message}</small>}
      </div>

      {/* description */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="description">Description</label>
        <InputTextarea
          id="description"
          aria-describedby="description-help"
          placeholder="Enter director's description (optional)"
          rows={5}
          {...register('description')}
          className={errors.description ? 'p-invalid' : ''}
        />
        {errors.description && <small className="p-error">{errors.description.message}</small>}
      </div>

      {/* type */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="type">
          Type<span className="text-red-500">*</span>
        </label>
        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <Dropdown
              options={snackType}
              optionLabel="name"
              optionValue="code"
              placeholder="Select Snack Type"
              value={field.value}
              onChange={e => field.onChange(e.value)}
            />
          )}
        />
        {errors.type && <small className="p-error">{errors.type.message}</small>}
      </div>

      {/* thumbnail */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="thumbnail">
          Thumbnail <span className="text-red-500">*</span>
        </label>
        <Controller
          name="thumbnail"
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
                  setIsNewThumnail(true);
                }}
                emptyTemplate={
                  isUpdate && snack?.thumbnail ? (
                    <img
                      src={snack?.thumbnail}
                      alt="thumbnail"
                      className="w-52 h-52 object-cover rounded"
                    />
                  ) : (
                    <p className="m-0">Drag and drop an thumbnail here to upload.</p>
                  )
                }
                auto
                className={
                  errors.thumbnail
                    ? 'p-invalid custom-fileupload-square'
                    : 'custom-fileupload-square'
                }
              />
            </div>
          )}
        />
        {errors.thumbnail && <small className="p-error">{errors.thumbnail.message}</small>}
      </div>

      {/* create snack */}
      <div className="w-full flex flex-col gap-2">
        <Button
          label={isUpdate ? 'Update Snack' : 'Create Snack'}
          type="submit"
          loading={loading}
        />
      </div>
    </form>
  );
};

export default SnackForm;
