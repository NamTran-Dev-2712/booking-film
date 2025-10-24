import type { ParticipantType } from '../../../common/constants/participant.constant';

export interface GetParticipantRequest {
  page?: number;
  limit?: number;
  type?: ParticipantType;
  min_height?: number;
  max_height?: number;
  min_age?: number;
  max_age?: number;
  country_code?: string;
  search?: string;
}
