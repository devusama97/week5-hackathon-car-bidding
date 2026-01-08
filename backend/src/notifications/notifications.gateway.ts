import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { NotificationsService } from './notifications.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, string>(); // socketId -> userId

  constructor(private notificationsService: NotificationsService) {}

  handleConnection(client: Socket) {
    console.log(`Notification client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Notification client disconnected: ${client.id}`);
    this.connectedUsers.delete(client.id);
  }

  @SubscribeMessage('joinAuction')
  handleJoinAuction(@MessageBody() data: { auctionId: string }, @ConnectedSocket() client: Socket) {
    const auctionId = data.auctionId || data;
    client.join(`auction-${auctionId}`);
    console.log(`Client ${client.id} joined auction room: auction-${auctionId}`);
  }

  @SubscribeMessage('leaveAuction')
  handleLeaveAuction(@MessageBody() data: { auctionId: string }, @ConnectedSocket() client: Socket) {
    const auctionId = data.auctionId || data;
    client.leave(`auction-${auctionId}`);
    console.log(`Client ${client.id} left auction room: auction-${auctionId}`);
  }

  // Auction notifications
  notifyAuctionStart(auctionId: string, auctionData: any) {
    this.server.emit('auctionStarted', {
      type: 'auction_started',
      auctionId,
      title: auctionData.title,
      car: auctionData.car,
      startingBid: auctionData.startingBid,
      endTime: auctionData.endTime,
      timestamp: new Date(),
      message: `🔔 New auction started: ${auctionData.title}`
    });
  }

  notifyAuctionEnd(auctionId: string, winner: any) {
    // Notify all users about auction end
    this.server.emit('auctionEnded', {
      type: 'auction_ended',
      auctionId,
      winner: winner ? {
        id: winner._id,
        name: winner.name,
        email: winner.email
      } : null,
      timestamp: new Date(),
      message: winner 
        ? `🏆 Auction ended! Winner: ${winner.name}`
        : '⏰ Auction ended with no winner'
    });

    // Send personal notification to winner
    if (winner) {
      this.server.emit('auctionWon', {
        type: 'auction_won',
        auctionId,
        winnerId: winner._id,
        timestamp: new Date(),
        message: '🎉 Congratulations! You won the auction!'
      });
    }
  }

  notifyNewBid(auctionId: string, bidData: any) {
    console.log(`Broadcasting new bid to auction-${auctionId}:`, bidData);
    this.server.to(`auction-${auctionId}`).emit('newBid', {
      type: 'new_bid',
      auctionId,
      bid: bidData,
      timestamp: new Date(),
      message: `💰 New bid placed: $${bidData.amount}`
    });
    
    // Also broadcast to all connected clients for general updates
    this.server.emit('bidUpdate', {
      type: 'bid_update',
      auctionId,
      bid: bidData,
      timestamp: new Date()
    });
  }

  // Order/Payment notifications
  notifyOrderUpdate(orderId: string, orderData: any) {
    // Notify buyer
    this.server.emit('orderUpdate', {
      type: 'order_update',
      orderId,
      status: orderData.status,
      buyerId: orderData.buyer,
      sellerId: orderData.seller,
      timestamp: new Date(),
      message: this.getOrderStatusMessage(orderData.status)
    });
  }

  notifyPaymentSuccess(orderId: string, buyerId: string, amount: number) {
    this.server.emit('paymentSuccess', {
      type: 'payment_success',
      orderId,
      buyerId,
      amount,
      timestamp: new Date(),
      message: `✅ Payment of $${amount} processed successfully`
    });
  }

  notifyPaymentFailed(orderId: string, buyerId: string, reason: string) {
    this.server.emit('paymentFailed', {
      type: 'payment_failed',
      orderId,
      buyerId,
      reason,
      timestamp: new Date(),
      message: `❌ Payment failed: ${reason}`
    });
  }

  // Shipping notifications
  notifyShippingUpdate(orderId: string, status: string, trackingNumber?: string) {
    this.server.emit('shippingUpdate', {
      type: 'shipping_update',
      orderId,
      status,
      trackingNumber,
      timestamp: new Date(),
      message: this.getShippingStatusMessage(status, trackingNumber)
    });
  }

  // User-specific notifications
  notifyUser(userId: string, notification: any) {
    this.server.emit('userNotification', {
      ...notification,
      userId,
      timestamp: new Date()
    });
  }

  // Broadcast to all users
  broadcastNotification(notification: any) {
    this.server.emit('broadcast', {
      ...notification,
      timestamp: new Date()
    });
  }

  // Helper methods
  private getOrderStatusMessage(status: string): string {
    const messages = {
      'pending_payment': '⏳ Order created, awaiting payment',
      'paid': '✅ Payment completed successfully',
      'ready_for_shipping': '📦 Order ready for shipping',
      'in_transit': '🚚 Package is in transit',
      'delivered': '🎉 Package delivered successfully',
      'cancelled': '❌ Order cancelled'
    };
    return messages[status] || `Order status updated to ${status}`;
  }

  private getShippingStatusMessage(status: string, trackingNumber?: string): string {
    const messages = {
      'ready_for_shipping': '📦 Package ready for pickup',
      'in_transit': `🚚 Package in transit${trackingNumber ? ` (Tracking: ${trackingNumber})` : ''}`,
      'delivered': '🎉 Package delivered successfully'
    };
    return messages[status] || `Shipping status: ${status}`;
  }

  // System notifications
  notifySystemMaintenance(message: string, scheduledTime: Date) {
    this.server.emit('systemMaintenance', {
      type: 'system_maintenance',
      message,
      scheduledTime,
      timestamp: new Date()
    });
  }

  notifyNewFeature(feature: string, description: string) {
    this.server.emit('newFeature', {
      type: 'new_feature',
      feature,
      description,
      timestamp: new Date(),
      message: `🆕 New feature available: ${feature}`
    });
  }
}