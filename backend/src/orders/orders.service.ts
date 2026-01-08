import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Order, OrderDocument, OrderStatus, PaymentStatus } from './schemas/order.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { AuctionsService } from '../auctions/auctions.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    private auctionsService: AuctionsService,
    private notificationsGateway: NotificationsGateway,
  ) {}

  async createOrder(createOrderDto: CreateOrderDto, buyerId: string): Promise<OrderDocument> {
    const auction = await this.auctionsService.findOne(createOrderDto.auctionId);
    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    if (auction.status !== 'ended') {
      throw new BadRequestException('Auction is not ended yet');
    }

    if (!auction.winner || auction.winner.toString() !== buyerId) {
      throw new BadRequestException('You are not the winner of this auction');
    }

    // Check if order already exists
    const existingOrder = await this.orderModel.findOne({ auction: createOrderDto.auctionId });
    if (existingOrder) {
      throw new BadRequestException('Order already exists for this auction');
    }

    const order = new this.orderModel({
      auction: createOrderDto.auctionId,
      buyer: buyerId,
      seller: auction.seller,
      car: auction.car,
      amount: createOrderDto.amount,
      paymentMethod: createOrderDto.paymentMethod,
      shippingAddress: createOrderDto.shippingAddress,
      statusHistory: [{
        status: OrderStatus.PENDING_PAYMENT,
        timestamp: new Date(),
        description: 'Order created, awaiting payment'
      }]
    });

    return order.save();
  }

  async processPayment(orderId: string, transactionId: string): Promise<OrderDocument> {
    const order = await this.orderModel.findById(orderId);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.paymentStatus === PaymentStatus.COMPLETED) {
      throw new BadRequestException('Payment already completed');
    }

    // Simulate payment processing
    const paymentSuccessful = Math.random() > 0.1; // 90% success rate

    if (paymentSuccessful) {
      order.paymentStatus = PaymentStatus.COMPLETED;
      order.status = OrderStatus.READY_FOR_SHIPPING;
      order.transactionId = transactionId;
      order.paymentDate = new Date();
      
      order.statusHistory.push({
        status: OrderStatus.READY_FOR_SHIPPING,
        timestamp: new Date(),
        description: 'Payment completed successfully, ready for shipping'
      });

      // Set estimated delivery (7 days from now)
      order.estimatedDelivery = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    } else {
      order.paymentStatus = PaymentStatus.FAILED;
      order.statusHistory.push({
        status: 'payment_failed',
        timestamp: new Date(),
        description: 'Payment processing failed'
      });
    }

    const updatedOrder = await order.save();
    
    // Notify via WebSocket
    this.notificationsGateway.notifyOrderUpdate(orderId, updatedOrder);
    
    return updatedOrder;
  }

  async findByUser(userId: string): Promise<OrderDocument[]> {
    return this.orderModel
      .find({ buyer: userId })
      .populate('auction')
      .populate('car')
      .populate('seller', 'name email phone')
      .sort({ createdAt: -1 });
  }

  async findByUserAsSeller(userId: string): Promise<OrderDocument[]> {
    return this.orderModel
      .find({ seller: userId })
      .populate('auction')
      .populate('car')
      .populate('buyer', 'name email phone')
      .sort({ createdAt: -1 });
  }

  async findOne(orderId: string): Promise<OrderDocument> {
    const order = await this.orderModel
      .findById(orderId)
      .populate('auction')
      .populate('car')
      .populate('buyer', 'name email phone')
      .populate('seller', 'name email phone');

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus, description?: string): Promise<OrderDocument> {
    const order = await this.orderModel.findById(orderId);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    order.status = status;
    order.statusHistory.push({
      status,
      timestamp: new Date(),
      description: description || `Order status updated to ${status}`
    });

    if (status === OrderStatus.IN_TRANSIT) {
      order.trackingNumber = `TRK${Date.now()}`;
    }

    if (status === OrderStatus.DELIVERED) {
      order.actualDelivery = new Date();
    }

    const updatedOrder = await order.save();
    
    // Notify via WebSocket
    this.notificationsGateway.notifyOrderUpdate(orderId, updatedOrder);
    
    return updatedOrder;
  }

  // Cron job to simulate shipping progress
  @Cron(CronExpression.EVERY_MINUTE)
  async updateShippingStatus(): Promise<void> {
    // Move orders from READY_FOR_SHIPPING to IN_TRANSIT (after 2 minutes)
    const readyOrders = await this.orderModel.find({
      status: OrderStatus.READY_FOR_SHIPPING,
      paymentDate: { $lte: new Date(Date.now() - 2 * 60 * 1000) } // 2 minutes ago
    });

    for (const order of readyOrders) {
      await this.updateOrderStatus(
        order._id.toString(),
        OrderStatus.IN_TRANSIT,
        'Package picked up and in transit'
      );
    }

    // Move orders from IN_TRANSIT to DELIVERED (after 4 minutes total)
    const transitOrders = await this.orderModel.find({
      status: OrderStatus.IN_TRANSIT,
      paymentDate: { $lte: new Date(Date.now() - 4 * 60 * 1000) } // 4 minutes ago
    });

    for (const order of transitOrders) {
      await this.updateOrderStatus(
        order._id.toString(),
        OrderStatus.DELIVERED,
        'Package delivered successfully'
      );
    }
  }

  async getOrderStats(): Promise<any> {
    const stats = await this.orderModel.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalValue: { $sum: '$amount' }
        }
      }
    ]);

    return stats.reduce((acc, stat) => {
      acc[stat._id] = { count: stat.count, totalValue: stat.totalValue };
      return acc;
    }, {});
  }

  async getRevenueStats(): Promise<any> {
    const stats = await this.orderModel.aggregate([
      { $match: { paymentStatus: PaymentStatus.COMPLETED } },
      {
        $group: {
          _id: {
            year: { $year: '$paymentDate' },
            month: { $month: '$paymentDate' }
          },
          totalRevenue: { $sum: '$amount' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } }
    ]);

    return stats;
  }
}