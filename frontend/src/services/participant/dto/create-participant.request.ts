import type { ParticipantType } from '../../../common/constants/participant.constant';

export interface CreateParticipantRequest {
  name: string;
  birthday: string;
  height: number;
  country_code: string;
  country: string;
  avatar: File;
  biography: string;
  type: ParticipantType;
}
