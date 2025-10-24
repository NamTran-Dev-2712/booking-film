import type { GetMovieDetailResponse } from '../../services/movie/dto/get-movie.response';
import { SubType, SubTypeShowEn, SubTypeShowVi } from '../constants/movie.constant';
import type { ParticipantType } from '../constants/participant.constant';

type Participants = NonNullable<GetMovieDetailResponse['participants']>;
type Categories = NonNullable<GetMovieDetailResponse['categories']>;

export const formatNameParticipantByType = (
  items: Participants | undefined,
  type: ParticipantType
): string => {
  return (items ?? [])
    .filter(p => p?.participant?.type === type)
    .map(p => p?.participant?.name)
    .filter((n): n is string => Boolean(n))
    .join(', ');
};

export const formatCategories = (isVn: boolean, cats: Categories | undefined): string => {
  return (cats ?? [])
    .map(c => (isVn ? c?.category?.nameVi : c?.category?.nameEn))
    .filter((n): n is string => Boolean(n))
    .join(', ');
};

export const formatSubType = (isVn: boolean, subType: SubType): string => {
  if (isVn) {
    return subType === SubType.DUBBING ? SubTypeShowVi.DUBBING : SubTypeShowVi.VIETSUB;
  }
  return subType === SubType.DUBBING ? SubTypeShowEn.DUBBING : SubTypeShowEn.VIETSUB;
};
