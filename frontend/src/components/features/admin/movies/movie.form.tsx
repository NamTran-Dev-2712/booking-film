import { Calendar } from 'primereact/calendar';
import { FileUpload } from 'primereact/fileupload';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { useEffect, useMemo, useState } from 'react';
import type { CountryData } from 'emoji-flags';
import emojiFlags from 'emoji-flags';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createMovieSchema,
  type CreateMovieSchema,
} from '../../../../common/libs/zod/admin/movies/create-movie.schema';
import { DEFAULT_LIMIT } from '../../../../common/constants/filter.constants';
import MultiSelect from '../../../ui/dropdown/multi-select';
import CountryDropdown from '../../../ui/dropdown/country.dropdown';
import { categoryService } from '../../../../services/category/category.service';
import { participantService } from '../../../../services/participant/participant.service';
import { ParticipantType } from '../../../../common/constants/participant.constant';
import { debounce } from 'lodash';
import { manufacturerService } from '../../../../services/manufacturer/manufacturer.service';
import dayjs from 'dayjs';
import { movieService } from '../../../../services/movie/movie.service';
import { useToast } from '../../../../hooks/use-toast';
import type { GetMovieDetailResponse } from '../../../../services/movie/dto/get-movie.response';
import { MovieStatus, MovieType, SubType } from '../../../../common/constants/movie.constant';
import { urlToFile } from '../../../../common/helpers/convert-image';
import { useQueryClient } from '@tanstack/react-query';

interface Manufacturer {
  id: number;
  name: string;
}

interface Category {
  id: number;
  name: string;
}

interface Actor {
  id: number;
  name: string;
  avatar: string;
}

interface Director {
  id: number;
  name: string;
  avatar: string;
}

interface Props {
  movie?: GetMovieDetailResponse;
  isUpdate?: boolean;
}

const MovieForm = ({ movie, isUpdate }: Props) => {
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [isNewThumbnail, setIsNewThumbnail] = useState(false);
  const [loading, setLoading] = useState(false);
  const toastRef = useToast();
  const queryClient = useQueryClient();

  const fetchManufacturers = async () => {
    const response = await manufacturerService.getAllManufacturer();
    if (response.data) {
      setManufacturers(response.data.manufacturers);
    }
  };

  // State for Categories
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryPage, setCategoryPage] = useState(1);
  const [hasMoreCategories, setHasMoreCategories] = useState(true);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);
  const [categorySearch] = useState('');

  // State for Actors
  const [actors, setActors] = useState<Actor[]>([]);
  const [actorPage, setActorPage] = useState(1);
  const [hasMoreActors, setHasMoreActors] = useState(true);
  const [isLoadingActors, setIsLoadingActors] = useState(false);
  const [actorSearch] = useState('');

  // State for Directors
  const [directors, setDirectors] = useState<Director[]>([]);
  const [directorPage, setDirectorPage] = useState(1);
  const [hasMoreDirectors, setHasMoreDirectors] = useState(true);
  const [isLoadingDirectors, setIsLoadingDirectors] = useState(false);
  const [directorSearch] = useState('');

  const limit = DEFAULT_LIMIT;

  const fetchCategories = async (page: number, search: string, append: boolean) => {
    if (!hasMoreCategories && append) return;
    setIsLoadingCategories(true);
    try {
      const response = await categoryService.getCategory({
        limit,
        page,
        search,
      });

      if (response.data) {
        const newCategories = response.data.categories.map(category => ({
          id: category.id,
          name: category.name_en,
        }));
        setCategories(prev => (append ? [...prev, ...newCategories] : newCategories));
        const totalPagesCategories = Math.ceil(response.data.total / limit);
        setHasMoreCategories(totalPagesCategories > page);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    } finally {
      setIsLoadingCategories(false);
    }
  };

  const fetchActors = async (page: number, search: string, append: boolean) => {
    if (!hasMoreActors && append) return;
    setIsLoadingActors(true);
    try {
      const response = await participantService.getParticipant({
        limit,
        page,
        type: ParticipantType.ACTOR,
        search,
      });

      if (response.data) {
        const newActors = response.data.participants.map(actor => ({
          id: actor.id,
          name: actor.name,
          avatar: actor.avatar,
        }));
        setActors(prev => (append ? [...prev, ...newActors] : newActors));
        const totalPagesActors = Math.ceil(response.data.total / limit);
        setHasMoreActors(totalPagesActors > page);
      }
    } catch (error) {
      console.error('Failed to fetch actors:', error);
    } finally {
      setIsLoadingActors(false);
    }
  };

  const fetchDirectors = async (page: number, search: string, append: boolean) => {
    if (!hasMoreDirectors && append) return;
    setIsLoadingDirectors(true);
    try {
      const response = await participantService.getParticipant({
        limit,
        page,
        type: ParticipantType.DIRECTOR,
        search,
      });

      if (response.data) {
        const newDirectors = response.data.participants.map(director => ({
          id: director.id,
          name: director.name,
          avatar: director.avatar,
        }));
        setDirectors(prev => (append ? [...prev, ...newDirectors] : newDirectors));
        const totalPagesDirectors = Math.ceil(response.data.total / limit);
        setHasMoreDirectors(totalPagesDirectors > page);
      }
    } catch (error) {
      console.error('Failed to fetch directors:', error);
    } finally {
      setIsLoadingDirectors(false);
    }
  };

  // Debounced search handlers
  const debouncedCategorySearch = debounce((searchTerm: string) => {
    setCategoryPage(1);
    setHasMoreCategories(true);
    fetchCategories(1, searchTerm, false);
  }, 500);

  const debouncedActorSearch = debounce((searchTerm: string) => {
    setActorPage(1);
    setHasMoreActors(true);
    fetchActors(1, searchTerm, false);
  }, 500);

  const debouncedDirectorSearch = debounce((searchTerm: string) => {
    setDirectorPage(1);
    setHasMoreDirectors(true);
    fetchDirectors(1, searchTerm, false);
  }, 500);

  // Scroll handlers for infinite scroll
  const handleCategoryScroll = () => {
    if (hasMoreCategories && !isLoadingCategories) {
      const nextPage = categoryPage + 1;
      setCategoryPage(nextPage);
      fetchCategories(nextPage, categorySearch, true);
    }
  };

  const handleActorScroll = () => {
    if (hasMoreActors && !isLoadingActors) {
      const nextPage = actorPage + 1;
      setActorPage(nextPage);
      fetchActors(nextPage, actorSearch, true);
    }
  };

  const handleDirectorScroll = () => {
    if (hasMoreDirectors && !isLoadingDirectors) {
      const nextPage = directorPage + 1;
      setDirectorPage(nextPage);
      fetchDirectors(nextPage, directorSearch, true);
    }
  };

  useEffect(() => {
    fetchCategories(1, '', false);
    fetchActors(1, '', false);
    fetchDirectors(1, '', false);
    fetchManufacturers();
  }, []);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateMovieSchema>({
    resolver: zodResolver(createMovieSchema),
    defaultValues: {
      titleVietnamese: '',
      titleEnglish: '',
      descriptionVietnamese: '',
      descriptionEnglish: '',
      thumbnail: undefined,
      premiereDate: undefined,
      duration: undefined,
      country: undefined,
      ageCondition: undefined,
      movieType: undefined,
      movieSubType: undefined,
      manufacturer: undefined,
      trailerUrl: '',
      categories: [],
      actors: [],
      directors: [],
      status: undefined,
    },
  });

  const movieType = useMemo(
    () => [
      { name: '2D', code: MovieType.TWO_D_MOVIE },
      { name: '3D', code: MovieType.THREE_D_MOVIE },
    ],
    []
  );

  const movieSubType = useMemo(
    () => [
      { name: 'Dubbing', code: SubType.DUBBING },
      { name: 'VietSub', code: SubType.VIETSUB },
    ],
    []
  );

  const movieStatus = useMemo(
    () => [
      {
        name: 'Showing',
        code: MovieStatus.SHOWING,
      },
      {
        name: 'Inactive',
        code: MovieStatus.INACTIVE,
      },
      {
        name: 'Coming Soon',
        code: MovieStatus.COMING,
      },
    ],
    []
  );

  useEffect(() => {
    const initForm = async () => {
      if (isUpdate && movie) {
        // find country
        let country: CountryData | undefined = undefined;
        if (movie.country) {
          country = countries.find(country => country.code === movie.country_code);
        }

        // set image preview
        if (movie.thumbnail) {
          setThumbnailPreview(movie.thumbnail);
        }

        // init manufacturer, categories, actors, directors
        const manufacturer = manufacturers.find(m => m.id === movie.manufacturer?.id);
        const categories =
          movie.categories?.map(cat => ({ id: cat.category.id, name: cat.category.nameEn })) || [];
        const actors =
          movie.participants
            ?.map(actor => {
              return actor.participant.type === ParticipantType.ACTOR
                ? {
                    id: actor.participant.id,
                    name: actor.participant.name,
                    avatar: actor.participant.avatar || undefined,
                  }
                : null;
            })
            ?.filter(actor => actor !== null) || [];
        const directors =
          movie.participants
            ?.map(director => {
              return director.participant.type === ParticipantType.DIRECTOR
                ? {
                    id: director.participant.id,
                    name: director.participant.name,
                    avatar: director.participant.avatar || undefined,
                  }
                : null;
            })
            ?.filter(director => director !== null) || [];

        // init thumbnail
        let thumbnailFile: File | undefined = undefined;
        if (movie.thumbnail) {
          try {
            thumbnailFile = await urlToFile(movie.thumbnail, 'thumbnail.jpg');
          } catch (error) {
            console.error('Failed to convert thumbnail URL to file:', error);
          }
        }

        reset({
          titleVietnamese: movie.title_vi,
          titleEnglish: movie.title_en,
          descriptionVietnamese: movie.description_vi ?? '',
          descriptionEnglish: movie.description_en ?? '',
          premiereDate: movie.premiere_date ? dayjs(movie.premiere_date).toDate() : undefined,
          duration: movie.duration,
          ageCondition: movie.age_condition ?? null,
          country: country,
          movieType: movieType.find(movieType => movieType.code === movie.movie_type),
          movieSubType: movieSubType.find(movieSubType => movieSubType.code === movie.sub_type),
          manufacturer: manufacturer,
          trailerUrl: movie.trailer_link ?? '',
          categories: categories,
          actors: actors,
          directors: directors,
          thumbnail: thumbnailFile,
          status: movieStatus.find(status => status.code === movie.status),
        });
      }
    };

    initForm();
  }, [reset, isUpdate, movie, countries, movieType, movieSubType, manufacturers]);

  const onSubmit = async (data: CreateMovieSchema) => {
    setLoading(true);

    if (data.country) {
      data.country = countries.find(country => country.code === data.country?.code);
    }

    const formData: FormData = new FormData();
    formData.append('title_vi', data.titleVietnamese);
    formData.append('title_en', data.titleEnglish);
    formData.append('description_vi', data.descriptionVietnamese || '');
    formData.append('description_en', data.descriptionEnglish || '');

    if (data.premiereDate) {
      formData.append('premiere_date', dayjs(data.premiereDate).format('YYYY-MM-DD'));
    }

    if (data.thumbnail instanceof File && isNewThumbnail) {
      formData.append('thumbnail', data.thumbnail);
    }

    formData.append('duration', data.duration ? data.duration.toString() : '');
    formData.append('country_code', data.country ? data.country.code : '');
    formData.append('country', data.country ? data.country.name : '');
    formData.append('age_condition', data.ageCondition ? data.ageCondition.toString() : '');
    formData.append('movie_type', data.movieType.code);
    formData.append('sub_type', data.movieSubType.code);
    formData.append('trailer_url', data.trailerUrl || '');
    formData.append('manufacturer_id', data.manufacturer ? data.manufacturer.id.toString() : '');

    data.categories.map(category => {
      formData.append('category_ids', category.id.toString());
    });
    data.actors.map(actor => {
      formData.append('actor_ids', actor.id.toString());
    });
    data.directors.map(director => {
      formData.append('director_ids', director.id.toString());
    });
    if (isUpdate) {
      formData.append('status', data.status ? data.status.code : '');
    }

    let res;
    if (isUpdate && movie) {
      res = await movieService.updateMovie(movie.id, formData);
    } else {
      res = await movieService.createMovie(formData);
    }

    if (res.success) {
      toastRef.current?.show({
        severity: 'success',
        summary: 'Success',
        detail: isUpdate ? 'Movie updated successfully' : 'Movie created successfully',
        life: 3000,
      });

      if (!isUpdate) {
        reset();
        setThumbnailPreview(null);
      }
    } else {
      toastRef.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: isUpdate ? 'Movie update failed' : 'Movie creation failed',
        life: 3000,
      });
    }
    queryClient.invalidateQueries({ queryKey: ['movie'] });

    setLoading(false);
  };

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    const dataCountry: CountryData[] = emojiFlags.data;
    setCountries(dataCountry);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="w-full flex flex-col items-center gap-6 max-w-3xl p-4 md:p-6 bg-white rounded-lg shadow-md"
    >
      {/* title vietnamese */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="titleVietnamese">
          Title Vietnamese <span className="text-red-500">*</span>
        </label>
        <Controller
          name="titleVietnamese"
          control={control}
          render={({ field }) => (
            <InputText
              id="titleVietnamese"
              aria-describedby="titleVietnamese-help"
              placeholder="Enter movie's title"
              {...field}
            />
          )}
        />
        {errors.titleVietnamese && (
          <small className="p-error">{errors.titleVietnamese.message}</small>
        )}
      </div>

      {/* title english */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="titleEnglish">
          Title English <span className="text-red-500">*</span>
        </label>
        <Controller
          name="titleEnglish"
          control={control}
          render={({ field }) => (
            <InputText
              id="titleEnglish"
              aria-describedby="titleEnglish-help"
              placeholder="Enter movie's title"
              {...field}
            />
          )}
        />
        {errors.titleEnglish && <small className="p-error">{errors.titleEnglish.message}</small>}
      </div>

      {/* description vietnamese */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="descriptionVietnamese">Description Vietnamese</label>
        <Controller
          name="descriptionVietnamese"
          control={control}
          render={({ field }) => (
            <InputTextarea
              id="descriptionVietnamese"
              rows={5}
              cols={30}
              placeholder="Enter movie's description"
              {...field}
            />
          )}
        />
        {errors.descriptionVietnamese && (
          <small className="p-error">{errors.descriptionVietnamese.message}</small>
        )}
      </div>

      {/* description english */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="descriptionEnglish">Description English</label>
        <Controller
          name="descriptionEnglish"
          control={control}
          render={({ field }) => (
            <InputTextarea
              id="descriptionEnglish"
              rows={5}
              cols={30}
              placeholder="Enter movie's description"
              {...field}
            />
          )}
        />
        {errors.descriptionEnglish && (
          <small className="p-error">{errors.descriptionEnglish.message}</small>
        )}
      </div>

      {/* thumbnail */}
      <div className="w-full flex flex-col gap-2">
        <label htmlFor="thumbnail">
          Thumbnail <span className="text-red-500">*</span>
        </label>

        {/* show thumbnail preview */}
        {thumbnailPreview && (
          <div className="mb-3">
            <img
              src={thumbnailPreview}
              alt="Thumbnail preview"
              className="w-32 h-32 object-cover rounded-md border"
            />
          </div>
        )}

        <Controller
          name="thumbnail"
          control={control}
          render={({ field: { onChange, ...field } }) => (
            <div className="card">
              <FileUpload
                mode="basic"
                accept="image/*"
                maxFileSize={4 * 1024 * 1024}
                chooseLabel="Select Thumbnail"
                onSelect={e => {
                  const file = e.files[0];
                  onChange(file);

                  // create preview
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = event => {
                      setThumbnailPreview(event.target?.result as string);
                    };
                    reader.readAsDataURL(file);
                    setIsNewThumbnail(true);
                  }
                }}
                onClear={() => {
                  onChange(undefined);
                  setThumbnailPreview(null);
                  setIsNewThumbnail(false);
                }}
                {...field}
              />
            </div>
          )}
        />
        {errors.thumbnail && <small className="p-error">{errors.thumbnail.message}</small>}
      </div>

      {/* premiere date and duration */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="premiereDate">Premiere Date</label>
          <Controller
            name="premiereDate"
            control={control}
            render={({ field }) => (
              <Calendar
                id="premiereDate"
                locale="vi"
                showIcon
                placeholder="Enter movie's premiere date"
                value={field.value}
                onChange={e => field.onChange(e.value)}
              />
            )}
          />
          {errors.premiereDate && <small className="p-error">{errors.premiereDate.message}</small>}
        </div>

        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="duration">Duration (min)</label>
          <Controller
            name="duration"
            control={control}
            render={({ field }) => (
              <InputNumber
                id="duration"
                placeholder="Enter movie's duration"
                suffix=" min"
                mode="decimal"
                maxLength={7}
                value={field.value}
                onValueChange={e => field.onChange(e.value)}
              />
            )}
          />
          {errors.duration && <small className="p-error">{errors.duration.message}</small>}
        </div>
      </div>

      {/* country and age condition */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="country">Country</label>
          <Controller
            name="country"
            control={control}
            render={({ field }) => (
              <CountryDropdown
                countries={countries}
                optionLabel="name"
                editable
                filter
                placeholder="Select a country"
                value={field.value}
                onChange={e => field.onChange(e.value)}
              />
            )}
          />
          {errors.country && <small className="p-error">{errors.country.message}</small>}
        </div>

        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="ageCondition">Age Condition</label>
          <Controller
            name="ageCondition"
            control={control}
            render={({ field }) => (
              <InputNumber
                id="ageCondition"
                placeholder="Enter movie's age condition"
                suffix=" years"
                mode="decimal"
                maxLength={8}
                value={field.value}
                onValueChange={e => field.onChange(e.value)}
              />
            )}
          />
          {errors.ageCondition && <small className="p-error">{errors.ageCondition.message}</small>}
        </div>
      </div>

      {/* movie type and sub type */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="movieType">
            Movie Type <span className="text-red-500">*</span>
          </label>
          <Controller
            name="movieType"
            control={control}
            render={({ field }) => (
              <Dropdown
                options={movieType}
                optionLabel="name"
                placeholder="Select Movie Type"
                value={field.value}
                onChange={e => field.onChange(e.value)}
              />
            )}
          />
          {errors.movieType && <small className="p-error">{errors.movieType.message}</small>}
        </div>

        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="movieSubType">
            Movie Sub Type <span className="text-red-500">*</span>
          </label>
          <Controller
            name="movieSubType"
            control={control}
            render={({ field }) => (
              <Dropdown
                options={movieSubType}
                optionLabel="name"
                placeholder="Select Movie Sub Type"
                value={field.value}
                onChange={e => field.onChange(e.value)}
              />
            )}
          />
          {errors.movieSubType && <small className="p-error">{errors.movieSubType.message}</small>}
        </div>
      </div>

      {/* manufacturer */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="manufacturer">Manufacturer</label>
          <Controller
            name="manufacturer"
            control={control}
            render={({ field }) => (
              <Dropdown
                options={manufacturers}
                optionLabel="name"
                placeholder="Select Manufacturer"
                value={field.value}
                onChange={e => field.onChange(e.value)}
                filter
              />
            )}
          />
          {errors.manufacturer && <small className="p-error">{errors.manufacturer.message}</small>}
        </div>
      </div>

      {/* trailer url */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="trailerUrl">Trailer URL</label>
          <Controller
            name="trailerUrl"
            control={control}
            render={({ field }) => (
              <InputText id="trailerUrl" placeholder="Enter movie's trailer url" {...field} />
            )}
          />
          {errors.trailerUrl && <small className="p-error">{errors.trailerUrl.message}</small>}
        </div>
      </div>

      {/* categories */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="categories">
            Categories <span className="text-red-500">*</span>
          </label>
          <Controller
            name="categories"
            control={control}
            render={({ field }) => (
              <MultiSelect
                options={categories}
                value={field.value || []}
                onChange={e => field.onChange(e)}
                placeholder="Select Categories"
                onMenuScrollToBottom={handleCategoryScroll}
                onInputChange={debouncedCategorySearch}
                isLoading={isLoadingCategories}
              />
            )}
          />
          {errors.categories && <small className="p-error">{errors.categories.message}</small>}
        </div>
      </div>

      {/* actors */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="actors">
            Actors <span className="text-red-500">*</span>
          </label>
          <Controller
            name="actors"
            control={control}
            render={({ field }) => (
              <MultiSelect
                options={actors}
                value={field.value || []}
                onChange={e => field.onChange(e)}
                placeholder="Select Actors"
                image
                optionImage="avatar"
                onMenuScrollToBottom={handleActorScroll}
                onInputChange={debouncedActorSearch}
                isLoading={isLoadingActors}
              />
            )}
          />
          {errors.actors && <small className="p-error">{errors.actors.message}</small>}
        </div>
      </div>

      {/* directors */}
      <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
        <div className="w-full flex-1 flex flex-col gap-2">
          <label htmlFor="directors">
            Directors <span className="text-red-500">*</span>
          </label>
          <Controller
            name="directors"
            control={control}
            render={({ field }) => (
              <MultiSelect
                options={directors}
                value={field.value || []}
                onChange={e => field.onChange(e)}
                placeholder="Select Directors"
                image
                optionImage="avatar"
                onMenuScrollToBottom={handleDirectorScroll}
                onInputChange={debouncedDirectorSearch}
                isLoading={isLoadingDirectors}
              />
            )}
          />
          {errors.directors && <small className="p-error">{errors.directors.message}</small>}
        </div>
      </div>

      {/* status */}
      {isUpdate && (
        <div className="w-full flex flex-col md:flex-row items-center gap-4 justify-between">
          <div className="w-full flex-1 flex flex-col gap-2">
            <label htmlFor="status">
              Status <span className="text-red-500">*</span>
            </label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Dropdown
                  options={movieStatus}
                  optionLabel="name"
                  placeholder="Select Status"
                  value={field.value}
                  onChange={e => field.onChange(e.value)}
                />
              )}
            />
          </div>
        </div>
      )}

      {/* create button */}
      <div className="w-full flex flex-col gap-2">
        <Button
          label={isUpdate ? 'Update Movie' : 'Create Movie'}
          type="submit"
          loading={loading}
        />
      </div>
    </form>
  );
};

export default MovieForm;
