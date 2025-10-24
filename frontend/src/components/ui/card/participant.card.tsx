import { useNavigate } from 'react-router-dom';
import type { ParticipantResponse } from '../../../services/participant/dto/get-participant.response';
import { ParticipantType } from '../../../common/constants/participant.constant';
import { useTranslation } from 'react-i18next';

interface ActorCardProps {
  participant: ParticipantResponse;
  type: ParticipantType;
}

const ParticipantCard = ({ participant, type }: ActorCardProps) => {
  const navigate = useNavigate();
  const { t } = useTranslation('participant');

  const nationalityText = participant.country
    ? t('card.nationality', { country: participant.country })
    : t('card.nationalityUpdating');

  const heightText =
    typeof participant.height === 'number'
      ? t('card.height', { height: participant.height })
      : t('card.heightUpdating');

  const bioText = participant.biography ?? t('detail.updating');

  return (
    <div
      onClick={() =>
        navigate(
          `/cinematic/${type === ParticipantType.ACTOR ? 'actor' : 'director'}/${participant.slug}`
        )
      }
      className="flex flex-row gap-4 p-4 rounded-xl backdrop-blur-md border border-slate-600 transition-all duration-300 w-full shadow-lg cursor-pointer hover:shadow-xl hover:border-blue-500 hover:bg-slate-600/40"
    >
      {/* Hình ảnh */}
      <div className="flex-shrink-0 w-1/4 aspect-square">
        <img
          src={participant.avatar}
          alt={participant.name}
          className="w-full h-full object-cover rounded-lg"
        />
      </div>

      {/* Nội dung */}
      <div className="flex flex-col flex-1">
        {/* Tên + country , height */}
        <div className="flex flex-col flex-wrap gap-2">
          <h2 className="text-lg font-bold text-white">{participant.name}</h2>
          <div className="flex flex-row gap-2">
            <div className="flex items-center gap-1 bg-blue-800 text-white px-3 py-1 rounded text-xs md:text-sm">
              {nationalityText}
            </div>
            <div className="flex items-center gap-1 text-slate-200 bg-slate-600/50 px-3 py-1 rounded text-xs md:text-sm">
              {heightText}
            </div>
          </div>
        </div>

        {/* Mô tả */}
        <p className="mt-2 text-slate-300 text-xs md:text-sm leading-relaxed line-clamp-3">
          {bioText}
        </p>
      </div>
    </div>
  );
};

export default ParticipantCard;
