import { Dialog } from 'primereact/dialog';
import type { CinemaResponse } from '../../../../../services/cinema/dto/get-cinema.response';
import { Avatar } from 'primereact/avatar';
import { getDefaultAvatar } from '../../../../../common/helpers/get-default-avatar';

interface Props {
  visible: boolean;
  onHide: () => void;
  cinema: CinemaResponse | null;
}

const CinemaDetailModal = ({ visible, onHide, cinema }: Props) => {
  if (!cinema) {
    return null;
  }

  const renderManager = () => {
    if (!cinema.manager) {
      return <span className="text-gray-500 italic">Not assigned</span>;
    }
    return (
      <div className="flex items-center gap-2">
        <Avatar
          image={cinema.manager.avatar}
          shape="circle"
          size="large"
          label={getDefaultAvatar(cinema.manager.fullName)}
        />
        <span className="text-gray-700">{cinema.manager.fullName}</span>
      </div>
    );
  };

  return (
    <Dialog
      header="Cinema Details"
      visible={visible}
      style={{ width: '50vw' }}
      onHide={onHide}
      modal
    >
      <div className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="font-semibold text-gray-600">Theater Name</p>
            <p>{cinema.name}</p>
          </div>
          <div>
            <p className="font-semibold text-gray-600">Manager</p>
            {renderManager()}
          </div>
          <div>
            <p className="font-semibold text-gray-600">Province</p>
            <p>{cinema.province}</p>
          </div>
          <div>
            <p className="font-semibold text-gray-600">Ward</p>
            <p>{cinema.ward}</p>
          </div>
          <div>
            <p className="font-semibold text-gray-600">Address Detail</p>
            <p>{cinema.address_detail}</p>
          </div>
          <div>
            <p className="font-semibold text-gray-600">Status</p>
            <p>{cinema.is_active ? 'ACTIVE' : 'INACTIVE'}</p>
          </div>
          <div className="col-span-1 md:col-span-2">
            <p className="font-semibold text-gray-600">Image</p>
            <img src={cinema.image} alt={cinema.name} className="w-full h-auto rounded-md mt-2" />
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default CinemaDetailModal;
