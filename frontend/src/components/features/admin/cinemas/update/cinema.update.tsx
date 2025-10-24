import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

// PrimeReact
import { ProgressSpinner } from 'primereact/progressspinner';
import CinemaForm from '../cinema.form';
import type { CinemaResponse } from '../../../../../services/cinema/dto/get-cinema.response';
import { cinemaService } from '../../../../../services/cinema/cinema.service';

const CinemaUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const [cinema, setCinema] = useState<CinemaResponse>();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchParticipant = async () => {
    if (!id) return;
    setLoading(true);
    const response = await cinemaService.getCinemaDetail(Number(id));
    if (response.success) {
      setCinema(response.data);
    } else {
      navigate('/not-found');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchParticipant();
  }, [id]);

  return (
    <div className="flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">Update Cinema</h1>

      {/* loading state */}
      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <ProgressSpinner style={{ width: '50px', height: '50px' }} />
          <span className="text-gray-600 flex items-center gap-2">
            <i className="pi pi-spin pi-refresh" /> Đang tải dữ liệu...
          </span>
        </div>
      ) : (
        cinema && <CinemaForm cinema={cinema} isUpdate />
      )}
    </div>
  );
};

export default CinemaUpdate;
