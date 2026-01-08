import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

export interface NotificationData {
  type: string;
  title: string;
  message: string;
  data?: any;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
}

export interface Notification {
  _id?: string;
  user: string;
  type: string;
  title: string;
  message: string;
  auction?: string;
  read: boolean;
  createdAt: Date;
}

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel('Notification') private notificationModel: Model<Notification>
  ) {}

  async sendNotification(userId: string, notification: NotificationData): Promise<void> {
    // Store notification in database
    const newNotification = new this.notificationModel({
      user: userId,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      auction: notification.data?.auctionId,
      read: false,
      createdAt: new Date()
    });
    
    await newNotification.save();
    console.log(`📧 Notification sent to ${userId}: ${notification.message}`);
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return this.notificationModel
      .find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .exec();
  }

  async markAsRead(userId: string, notificationId: string): Promise<void> {
    await this.notificationModel.updateOne(
      { _id: notificationId, user: userId },
      { read: true }
    );
  }

  async clearUserNotifications(userId: string): Promise<void> {
    await this.notificationModel.deleteMany({ user: userId });
  }

  // Auction-specific notifications
  async sendAuctionStartNotification(auctionId: string, participants: string[]): Promise<void> {
    const notification: NotificationData = {
      type: 'auction_start',
      title: '🔔 Auction Started',
      message: `New auction has started! Place your bids now.`,
      data: { auctionId },
      priority: 'high'
    };

    for (const userId of participants) {
      await this.sendNotification(userId, notification);
    }
  }

  async sendAuctionEndNotification(auctionId: string, winnerId?: string, participants: string[] = []): Promise<void> {
    if (winnerId) {
      // Notify winner
      await this.sendNotification(winnerId, {
        type: 'auction_won',
        title: '🎉 Auction Won!',
        message: `Congratulations! You won the auction!`,
        data: { auctionId, won: true },
        priority: 'urgent'
      });

      // Notify other participants
      const otherParticipants = participants.filter(id => id !== winnerId);
      for (const userId of otherParticipants) {
        await this.sendNotification(userId, {
          type: 'auction_ended',
          title: '⏰ Auction Ended',
          message: `Auction has ended. Better luck next time!`,
          data: { auctionId, won: false },
          priority: 'medium'
        });
      }
    } else {
      // No winner - notify all participants
      for (const userId of participants) {
        await this.sendNotification(userId, {
          type: 'auction_ended',
          title: '⏰ Auction Ended',
          message: `Auction ended with no winner.`,
          data: { auctionId },
          priority: 'medium'
        });
      }
    }
  }

  async sendNewBidNotification(auctionId: string, bidderId: string, amount: number, participants: string[]): Promise<void> {
    const otherParticipants = participants.filter(id => id !== bidderId);
    
    for (const userId of otherParticipants) {
      await this.sendNotification(userId, {
        type: 'new_bid',
        title: '💰 New Bid Placed',
        message: `Someone placed a bid of $${amount.toLocaleString()}`,
        data: { auctionId, amount },
        priority: 'medium'
      });
    }
  }

  // Order/Payment notifications
  async sendOrderCreatedNotification(orderId: string, buyerId: string, sellerId: string): Promise<void> {
    await this.sendNotification(buyerId, {
      type: 'order_created',
      title: 'Order Created',
      message: `Your order ${orderId} has been created. Please complete payment.`,
      data: { orderId },
      priority: 'high'
    });

    await this.sendNotification(sellerId, {
      type: 'sale_created',
      title: 'New Sale',
      message: `You have a new sale! Order ${orderId} is awaiting payment.`,
      data: { orderId },
      priority: 'high'
    });
  }

  async sendPaymentNotification(orderId: string, buyerId: string, sellerId: string, success: boolean, amount?: number): Promise<void> {
    if (success) {
      await this.sendNotification(buyerId, {
        type: 'payment_success',
        title: 'Payment Successful',
        message: `Payment of $${amount} for order ${orderId} was successful.`,
        data: { orderId, amount },
        priority: 'high'
      });

      await this.sendNotification(sellerId, {
        type: 'payment_received',
        title: 'Payment Received',
        message: `Payment of $${amount} received for order ${orderId}.`,
        data: { orderId, amount },
        priority: 'high'
      });
    } else {
      await this.sendNotification(buyerId, {
        type: 'payment_failed',
        title: 'Payment Failed',
        message: `Payment for order ${orderId} failed. Please try again.`,
        data: { orderId },
        priority: 'urgent'
      });
    }
  }

  async sendShippingNotification(orderId: string, buyerId: string, sellerId: string, status: string, trackingNumber?: string): Promise<void> {
    const statusMessages = {
      'ready_for_shipping': 'Your order is ready for shipping',
      'in_transit': `Your order is in transit${trackingNumber ? ` (Tracking: ${trackingNumber})` : ''}`,
      'delivered': 'Your order has been delivered'
    };

    const message = statusMessages[status] || `Order status updated: ${status}`;

    await this.sendNotification(buyerId, {
      type: 'shipping_update',
      title: 'Shipping Update',
      message,
      data: { orderId, status, trackingNumber },
      priority: 'medium'
    });

    // Notify seller about shipping milestones
    if (status === 'delivered') {
      await this.sendNotification(sellerId, {
        type: 'order_delivered',
        title: 'Order Delivered',
        message: `Order ${orderId} has been delivered to the buyer.`,
        data: { orderId },
        priority: 'medium'
      });
    }
  }

  // Wishlist notifications
  async sendWishlistNotification(userId: string, carId: string, message: string): Promise<void> {
    await this.sendNotification(userId, {
      type: 'wishlist_update',
      title: 'Wishlist Update',
      message,
      data: { carId },
      priority: 'low'
    });
  }

  // System notifications
  async sendWelcomeNotification(userId: string, userName: string): Promise<void> {
    await this.sendNotification(userId, {
      type: 'welcome',
      title: 'Welcome to Car Auction!',
      message: `Welcome ${userName}! Start exploring amazing car auctions.`,
      priority: 'medium'
    });
  }

  async sendSystemNotification(message: string, priority: 'low' | 'medium' | 'high' | 'urgent' = 'medium'): Promise<void> {
    // This would typically send to all users or specific user groups
    console.log(`🔔 System notification: ${message} (Priority: ${priority})`);
  }
}