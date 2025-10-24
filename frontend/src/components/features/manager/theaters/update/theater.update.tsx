import { useEffect, useState } from 'react';
import { useTheaterState } from '../../../../../stores/management/theater/theater.store';
import TheaterForm from '../theater.form';
import TheaterSetupSeat from '../theater.setup-seat';
import { theaterService } from '../../../../../services/theater/theater.service';
import { useNavigate, useParams } from 'react-router-dom';
import { ProgressSpinner } from 'primereact/progressspinner';

const TheaterUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);
  const { isGenerate, initTheater, setGenerate } = useTheaterState();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTheater = async () => {
      setLoading(true);
      const response = await theaterService.getDetailTheater(Number(id));

      if (response && response.success && response.data) {
        initTheater(response.data);
        setGenerate(true);
      } else {
        navigate('/not-found', { replace: true });
      }

      setLoading(false);
    };

    fetchTheater();
  }, [id, navigate, initTheater, setGenerate]);

  return (
    <div className="w-full flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">
        Update Theater
      </h1>
      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <ProgressSpinner style={{ width: '50px', height: '50px' }} />
          <span className="text-gray-600 flex items-center gap-2">
            <i className="pi pi-spin pi-refresh" /> Đang tải dữ liệu...
          </span>
        </div>
      ) : (
        <>
          <TheaterForm />
          {isGenerate && <TheaterSetupSeat theaterId={Number(id)} isUpdate />}
        </>
      )}
    </div>
  );
};

export default TheaterUpdate;
