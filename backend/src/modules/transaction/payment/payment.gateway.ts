import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { PayloadJwt } from 'src/common/interfaces/payload-jwt.interface';
import { TransactionService } from '../transaction/transaction.service';
import { UseGuards } from '@nestjs/common';
import { WsJwtGuard } from 'src/common/guards/ws-jwt.guard';
import { GetUserSocket } from 'src/common/decorators/socket/get-user';

@UseGuards(WsJwtGuard)
@WebSocketGateway({
  namespace: '/payments',
  path: '/socket.io',
  cors: { origin: process.env.CLIENT_URL, credentials: true },
})
export class PaymentsGateway {
  constructor(private readonly transactionService: TransactionService) {}
  @WebSocketServer() server: Server;

  private room(orderCode: string) {
    return `order:${orderCode}`;
  }

  @SubscribeMessage('watch_order')
  async handleWatchOrder(
    @MessageBody() data: { orderCode: string },
    @ConnectedSocket() client: Socket,
    @GetUserSocket() user: PayloadJwt,
    ack?: (resp: { ok: boolean }) => void,
  ) {
    console.log('[watch_order] data=', data, 'user=', user?.id);
    if (!data?.orderCode) return ack?.({ ok: false });

    const allowed = await this.transactionService
      .checkUserTransaction(user.id, data.orderCode)
      .catch(() => false);
    if (!allowed) return ack?.({ ok: false });

    const targetRoom = this.room(data.orderCode);
    if (client.data?.currentOrderRoom === targetRoom) {
      return ack?.({ ok: true });
    }

    if (client.data?.currentOrderRoom) {
      client.leave(client.data.currentOrderRoom);
    }

    client.join(targetRoom);
    client.data.currentOrderRoom = targetRoom;

    console.log('[watch_order] joined room:', targetRoom, 'client:', client.id);
    ack?.({ ok: true });
  }

  @SubscribeMessage('leave_all_orders')
  leaveAll(@ConnectedSocket() client: Socket) {
    for (const r of client.rooms) if (r.startsWith('order:')) client.leave(r);
    client.data.currentOrderRoom = undefined;
  }

  async pushToUser(orderCode: string | number | bigint, ok: boolean) {
    const code = String(orderCode);
    const room = this.room(code);
    const ids = await this.server.in(room).allSockets();
    console.log(`[emit] room=${room} subs=${ids.size} ok=${ok}`);
    this.server.to(room).emit('payment_update', ok);
  }
}
