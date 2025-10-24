import { useEffect, useState } from 'react';
import type { ParticipantResponse } from '../../../../../../services/participant/dto/get-participant.response';
import { participantService } from '../../../../../../services/participant/participant.service';
import { useNavigate, useParams } from 'react-router-dom';
import DirectorForm from '../director.form';

// PrimeReact
import { ProgressSpinner } from 'primereact/progressspinner';

const DirectorUpdate = () => {
  const { id } = useParams<{ id: string }>();
  const [participant, setParticipant] = useState<ParticipantResponse>();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchParticipant = async () => {
    if (!id) return;
    setLoading(true);
    const response = await participantService.getParticipantById(Number(id));
    if (response.success) {
      setParticipant(response.data);
    } else {
      navigate('/not-found', { replace: true });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchParticipant();
  }, [id]);

  return (
    <div className="flex flex-col items-center justify-around gap-6 p-4 md:p-8">
      {/* title */}
      <h1 className="text-2xl md:text-3xl font-bold tracking-wider text-gray-800">
        Update Director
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
        participant && <DirectorForm participant={participant} isUpdate />
      )}
    </div>
  );
};

export default DirectorUpdate;
