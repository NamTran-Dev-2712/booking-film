import { TicketStatus } from '../../../common/constants/ticket.constants';
import type { CreateTicketRequest } from './create-ticket.request';

export type UpdateTicketRequest = Partial<CreateTicketRequest> & {
  status?: TicketStatus;
};
