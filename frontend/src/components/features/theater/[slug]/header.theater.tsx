import type { CinemaResponse } from '../../../../services/cinema/dto/get-cinema.response';

interface Props {
  cinema: CinemaResponse | null;
}

const HeaderTheater = ({ cinema }: Props) => {
  return (
    <div className="w-full">
      {/* Header info */}
      <div className="flex flex-col md:flex-row bg-gradient-to-r from-purple-900 via-purple-900 to-blue-900">
        <img src={cinema?.image} alt={cinema?.name} className="w-full md:w-1/3 object-cover" />
        <div className="flex-1 flex flex-col justify-around p-2 md:px-10 md:p-6">
          <h1 className="text-white text-xl md:text-2xl lg:text-5xl font-title mb-2">
            {cinema?.name}
          </h1>
          <p className="text-white">
            <i className="pi pi-map-marker text-yellow-400 mr-2" />
            {cinema?.address_detail} - {cinema?.ward} - {cinema?.province}
          </p>
        </div>
      </div>
    </div>
  );
};

export default HeaderTheater;
