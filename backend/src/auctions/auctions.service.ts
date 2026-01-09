import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Auction, AuctionDocument, AuctionStatus } from './schemas/auction.schema';
import { CreateAuctionDto } from './dto/create-auction.dto';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AuctionsService {
  constructor(
    @InjectModel(Auction.name) private auctionModel: Model<AuctionDocument>,
    private notificationsGateway: NotificationsGateway,
    private notificationsService: NotificationsService,
  ) {}

  async create(createAuctionDto: CreateAuctionDto, sellerId: string): Promise<AuctionDocument> {
    const startTime = new Date(createAuctionDto.startTime);
    const endTime = new Date(createAuctionDto.endTime);
    
    if (startTime >= endTime) {
      throw new BadRequestException('End time must be after start time');
    }

    const lotNumber = createAuctionDto.lotNumber || `LOT-${Date.now()}`;
    const now = new Date();
    
    // Determine initial status based on start time
    let status = AuctionStatus.UPCOMING;
    if (startTime <= now) {
      status = AuctionStatus.ACTIVE;
    }
    
    const auction = new this.auctionModel({
      ...createAuctionDto,
      seller: sellerId,
      lotNumber,
      startTime,
      endTime,
      status,
    });
    
    const savedAuction = await auction.save();
    
    // If auction starts immediately, notify
    if (status === AuctionStatus.ACTIVE) {
      this.notificationsGateway.notifyAuctionStart(savedAuction._id.toString(), savedAuction);
    }
    
    return savedAuction;
  }

  async findAll(page: number = 1, limit: number = 10, status?: AuctionStatus): Promise<{
    auctions: AuctionDocument[],
    total: number,
    page: number,
    totalPages: number
  }> {
    const query: any = {};
    if (status) query.status = status;

    const skip = (page - 1) * limit;
    
    const [auctions, total] = await Promise.all([
      this.auctionModel
        .find(query)
        .populate('car')
        .populate('seller', 'name email')
        .populate('winner', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.auctionModel.countDocuments(query)
    ]);

    return {
      auctions,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findOne(id: string): Promise<AuctionDocument> {
    const auction = await this.auctionModel
      .findById(id)
      .populate('car')
      .populate('seller', 'name email phone')
      .populate('winner', 'name email')
      .populate('participants', 'name email');
      
    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    // Increment views
    await this.auctionModel.findByIdAndUpdate(id, { $inc: { views: 1 } });
    
    return auction;
  }

  async findLiveAuctions(): Promise<AuctionDocument[]> {
    return this.auctionModel
      .find({ status: AuctionStatus.ACTIVE })
      .populate('car')
      .populate('seller', 'name email')
      .sort({ endTime: 1 });
  }

  async findUpcomingAuctions(limit: number = 10): Promise<AuctionDocument[]> {
    return this.auctionModel
      .find({ status: AuctionStatus.UPCOMING })
      .populate('car')
      .populate('seller', 'name email')
      .sort({ startTime: 1 })
      .limit(limit);
  }

  async findFeaturedAuctions(limit: number = 6): Promise<AuctionDocument[]> {
    return this.auctionModel
      .find({ featured: true, status: { $in: [AuctionStatus.UPCOMING, AuctionStatus.ACTIVE] } })
      .populate('car')
      .populate('seller', 'name email')
      .sort({ startTime: 1 })
      .limit(limit);
  }

  async findByCarId(carId: string): Promise<AuctionDocument | null> {
    return this.auctionModel
      .findOne({ car: carId })
      .populate('car')
      .populate('seller', 'name email')
      .populate('winner', 'name email')
      .exec();
  }

  async findByUser(userId: string): Promise<AuctionDocument[]> {
    return this.auctionModel
      .find({ seller: userId })
      .populate('car')
      .populate('winner', 'name email')
      .sort({ createdAt: -1 });
  }

  async findUserBids(userId: string): Promise<AuctionDocument[]> {
    return this.auctionModel
      .find({ participants: userId })
      .populate('car')
      .populate('seller', 'name email')
      .populate('winner', 'name email')
      .sort({ createdAt: -1 });
  }

  async addParticipant(auctionId: string, userId: string): Promise<void> {
    await this.auctionModel.findByIdAndUpdate(
      auctionId,
      { $addToSet: { participants: userId } }
    );
  }

  async updateCurrentBid(auctionId: string, bidAmount: number, bidderId: string): Promise<AuctionDocument> {
    console.log('AuctionsService: Updating current bid', { auctionId, bidAmount, bidderId });
    
    const auction = await this.auctionModel.findByIdAndUpdate(
      auctionId,
      {
        currentBid: bidAmount,
        $inc: { totalBids: 1 },
        $addToSet: { participants: bidderId }
      },
      { new: true }
    ).populate('car').populate('seller', 'name email');

    console.log('AuctionsService: Auction updated', auction ? 'success' : 'failed');
    return auction;
  }

  async endAuction(auctionId: string, winnerId?: string, winningBidId?: string): Promise<AuctionDocument> {
    const updateData: any = { status: AuctionStatus.ENDED };
    if (winnerId) updateData.winner = winnerId;
    if (winningBidId) updateData.winningBid = winningBidId;

    const auction = await this.auctionModel
      .findByIdAndUpdate(auctionId, updateData, { new: true })
      .populate('car')
      .populate('seller', 'name email')
      .populate('winner', 'name email');

    if (auction && winnerId) {
      this.notificationsGateway.notifyAuctionEnd(auctionId, auction.winner);
    }

    return auction;
  }

  // Cron job to check and update auction statuses
  @Cron(CronExpression.EVERY_MINUTE)
  async updateAuctionStatuses(): Promise<void> {
    const now = new Date();

    // Start upcoming auctions
    const upcomingAuctions = await this.auctionModel.find({
      status: AuctionStatus.UPCOMING,
      startTime: { $lte: now }
    }).populate('participants');

    for (const auction of upcomingAuctions) {
      await this.auctionModel.findByIdAndUpdate(auction._id, { status: AuctionStatus.ACTIVE });
      
      // Send auction start notifications to all users
      const allUsers = await this.getAllUserIds();
      await this.notificationsService.sendAuctionStartNotification(
        auction._id.toString(), 
        allUsers
      );
      
      this.notificationsGateway.notifyAuctionStart(auction._id.toString(), auction);
    }

    // End active auctions
    const activeAuctions = await this.auctionModel.find({
      status: AuctionStatus.ACTIVE,
      endTime: { $lte: now }
    }).populate('participants');

    for (const auction of activeAuctions) {
      const participants = auction.participants.map(p => p.toString());
      
      await this.auctionModel.findByIdAndUpdate(auction._id, { status: AuctionStatus.ENDED });
      
      // Send auction end notifications
      await this.notificationsService.sendAuctionEndNotification(
        auction._id.toString(),
        auction.winner?.toString(),
        participants
      );
      
      this.notificationsGateway.notifyAuctionEnd(auction._id.toString(), auction.winner);
    }
  }

  private async getAllUserIds(): Promise<string[]> {
    // Get all unique user IDs from auctions and participants
    const users = await this.auctionModel.aggregate([
      { $unwind: { path: '$participants', preserveNullAndEmptyArrays: true } },
      { $group: { _id: null, users: { $addToSet: '$participants' } } },
      { $project: { _id: 0, users: 1 } }
    ]);
    
    return users[0]?.users || [];
  }

  async getAuctionStats(): Promise<any> {
    const stats = await this.auctionModel.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalValue: { $sum: '$currentBid' }
        }
      }
    ]);

    return stats.reduce((acc, stat) => {
      acc[stat._id] = { count: stat.count, totalValue: stat.totalValue };
      return acc;
    }, {});
  }
}