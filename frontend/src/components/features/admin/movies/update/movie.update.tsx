import { useEffect, useState } from 'react';
import type { GetMovieDetailResponse } from '../../../../../services/movie/dto/get-movie.response';
import { useParams } from 'react-router-dom';
import { movieService } from '../../../../../services/movie/movie.service';
import { ProgressSpinner } from 'primereact/progressspinner';
import { useNavigate } from 'react-router-dom';
import MovieForm from '../movie.form';

const MovieUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<GetMovieDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchMovie = async (id: number) => {
    setLoading(true);
    try {
      const response = await movieService.getMovieDetail(id);

      if (response.success && response.data) {
        setMovie(response.data);
      } else {
        navigate('/not-found', { replace: true });
      }
    } catch (error) {
      console.error(error);
      navigate('/not-found', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchMovie(Number(id));
    }
  }, [id]);

  return (
    <div className="flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">
        Update New Movie
      </h1>

      {/* loading state */}
      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <ProgressSpinner style={{ width: '50px', height: '50px' }} />
          <span className="text-gray-600 flex items-center gap-2">
            <i className="pi pi-spin pi-refresh" /> Đang tải dữ liệu...
          </span>
        </div>
      ) : (
        movie && <MovieForm movie={movie} isUpdate />
      )}
    </div>
  );
};

export default MovieUpdate;
