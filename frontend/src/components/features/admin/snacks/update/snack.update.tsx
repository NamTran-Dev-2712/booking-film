import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

// PrimeReact
import { ProgressSpinner } from 'primereact/progressspinner';
import SnackForm from '../snack.form';
import type { SnackResponse } from '../../../../../services/snack/dto/get-snack.response';
import { snackService } from '../../../../../services/snack/snack.service';

const SnackUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const [snack, setSnack] = useState<SnackResponse>();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchSnack = async () => {
    if (!id) return;
    setLoading(true);
    const response = await snackService.getSnackById(Number(id));
    if (response.success) {
      setSnack(response.data);
    } else {
      navigate('/not-found');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSnack();
  }, [id]);

  return (
    <div className="flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">Update Snack</h1>

      {/* loading state */}
      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <ProgressSpinner style={{ width: '50px', height: '50px' }} />
          <span className="text-gray-600 flex items-center gap-2">
            <i className="pi pi-spin pi-refresh" /> Đang tải dữ liệu...
          </span>
        </div>
      ) : (
        snack && <SnackForm snack={snack} isUpdate />
      )}
    </div>
  );
};

export default SnackUpdate;
