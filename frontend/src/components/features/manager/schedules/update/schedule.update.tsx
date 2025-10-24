import { useEffect, useState } from 'react';
import type { GetScheduleByIdResponse } from '../../../../../services/schedule/dto/get-schedule.response';
import ScheduleForm from '../schedule.form';
import { ProgressSpinner } from 'primereact/progressspinner';
import { useParams } from 'react-router-dom';
import { scheduleService } from '../../../../../services/schedule/schedule.service';
import { useNavigate } from 'react-router-dom';

const ScheduleUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const [schedule, setSchedule] = useState<GetScheduleByIdResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSchedule = async () => {
      setLoading(true);
      const response = await scheduleService.getScheduleById(Number(id));
      if (response.success) {
        setSchedule(response.data ?? null);
      } else {
        navigate('/not-found', { replace: true });
      }
      setLoading(false);
    };

    fetchSchedule();
  }, [id, navigate]);

  return (
    <div className="flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">
        Update Schedule
      </h1>

      {loading ? (
        <div className="flex flex-col items-center gap-3">
          <ProgressSpinner style={{ width: '50px', height: '50px' }} />
          <span className="text-gray-600 flex items-center gap-2">
            <i className="pi pi-spin pi-refresh" /> Đang tải dữ liệu...
          </span>
        </div>
      ) : (
        <ScheduleForm isUpdate={true} schedule={schedule || undefined} />
      )}
    </div>
  );
};

export default ScheduleUpdate;
