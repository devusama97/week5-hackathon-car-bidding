import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { BidsService } from './bids.service';
import { PlaceBidDto } from './dto/place-bid.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { NotificationsService } from '../notifications/notifications.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class BidsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, string>(); // socketId -> userId

  constructor(
    private bidsService: BidsService,
    private notificationsService: NotificationsService
  ) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
    this.connectedUsers.delete(client.id);
  }

  @SubscribeMessage('authenticate')
  handleAuthenticate(@MessageBody() data: { userId: string }, @ConnectedSocket() client: Socket) {
    this.connectedUsers.set(client.id, data.userId);
    client.emit('authenticated', { success: true });
  }

  @SubscribeMessage('joinAuction')
  handleJoinAuction(@MessageBody() data: { auctionId: string }, @ConnectedSocket() client: Socket) {
    client.join(`auction-${data.auctionId}`);
    client.emit('joinedAuction', { auctionId: data.auctionId });
    
    // Send current auction data
    this.sendAuctionUpdate(data.auctionId);
  }

  @SubscribeMessage('leaveAuction')
  handleLeaveAuction(@MessageBody() data: { auctionId: string }, @ConnectedSocket() client: Socket) {
    client.leave(`auction-${data.auctionId}`);
    client.emit('leftAuction', { auctionId: data.auctionId });
  }

  @SubscribeMessage('placeBid')
  async handlePlaceBid(@MessageBody() data: { auctionId: string; amount: number; userId: string }, @ConnectedSocket() client: Socket) {
    try {
      console.log('Received bid placement request:', data);
      
      const userId = this.connectedUsers.get(client.id) || data.userId;
      if (!userId) {
        console.log('User not authenticated');
        client.emit('bidError', { message: 'User not authenticated' });
        return;
      }

      const placeBidDto = {
        auction: data.auctionId,
        amount: data.amount
      };

      console.log('Placing bid with DTO:', placeBidDto, 'for user:', userId);
      const bid = await this.bidsService.placeBid(placeBidDto, userId);
      console.log('Bid placed successfully:', bid);
      
      // Get bid count for this auction
      const bidCount = await this.bidsService.getBidStats(data.auctionId);
      
      // Emit to all users in the auction room
      this.server.to(`auction-${data.auctionId}`).emit('bidPlaced', {
        auctionId: data.auctionId,
        amount: data.amount,
        bidsCount: bidCount.totalBids || 1,
        userName: (bid as any).bidder?.name || 'Anonymous',
        timestamp: new Date(),
      });

      // Send new bid notifications to other participants
      const auctionParticipants = await this.getAuctionParticipants(data.auctionId);
      await this.notificationsService.sendNewBidNotification(
        data.auctionId,
        userId,
        data.amount,
        auctionParticipants
      );

      // Send updated top bidders
      const topBidders = await this.bidsService.getTopBidders(data.auctionId);
      console.log('Sending top bidders:', topBidders);
      this.server.to(`auction-${data.auctionId}`).emit('topBidders', topBidders);

      client.emit('bidSuccess', { success: true, bid });
    } catch (error) {
      console.error('Bid placement error:', error);
      client.emit('bidError', { message: error.message });
    }
  }

  @SubscribeMessage('getBidHistory')
  async handleGetBidHistory(@MessageBody() data: { auctionId: string }, @ConnectedSocket() client: Socket) {
    try {
      const bidHistory = await this.bidsService.getBidHistory(data.auctionId);
      client.emit('bidHistory', { auctionId: data.auctionId, bids: bidHistory });
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  @SubscribeMessage('getTopBidders')
  async handleGetTopBidders(@MessageBody() data: { auctionId: string }, @ConnectedSocket() client: Socket) {
    try {
      const topBidders = await this.bidsService.getTopBidders(data.auctionId);
      console.log('Manual getTopBidders result:', topBidders);
      client.emit('topBidders', topBidders);
    } catch (error) {
      client.emit('error', { message: error.message });
    }
  }

  // Helper methods for external use
  async notifyNewBid(auctionId: string, bid: any) {
    this.server.to(`auction-${auctionId}`).emit('newBid', {
      bid,
      auction: auctionId,
      timestamp: new Date(),
    });
  }

  async notifyAuctionEnd(auctionId: string, winner: any) {
    this.server.to(`auction-${auctionId}`).emit('auctionEnded', {
      auctionId,
      winner,
      timestamp: new Date(),
    });
  }

  async notifyAuctionStart(auctionId: string) {
    this.server.emit('auctionStarted', {
      auctionId,
      timestamp: new Date(),
    });
  }

  private async sendAuctionUpdate(auctionId: string) {
    try {
      const [topBidders, bidStats] = await Promise.all([
        this.bidsService.getTopBidders(auctionId),
        this.bidsService.getBidStats(auctionId),
      ]);

      this.server.to(`auction-${auctionId}`).emit('auctionUpdate', {
        auctionId,
        topBidders,
        stats: bidStats,
        timestamp: new Date(),
      });
    } catch (error) {
      console.error('Error sending auction update:', error);
    }
  }

  private async getAuctionParticipants(auctionId: string): Promise<string[]> {
    try {
      const bids = await this.bidsService.findByAuction(auctionId);
      const participants = [...new Set(bids.map(bid => (bid as any).bidder._id.toString()))];
      return participants;
    } catch (error) {
      console.error('Error getting auction participants:', error);
      return [];
    }
  }
}