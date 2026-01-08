import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Bid, BidDocument, BidStatus } from './schemas/bid.schema';
import { PlaceBidDto } from './dto/place-bid.dto';
import { AuctionsService } from '../auctions/auctions.service';
import { CarsService } from '../cars/cars.service';
import { NotificationsGateway } from '../notifications/notifications.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { AuctionStatus } from '../auctions/schemas/auction.schema';

@Injectable()
export class BidsService {
  constructor(
    @InjectModel(Bid.name) private bidModel: Model<BidDocument>,
    private auctionsService: AuctionsService,
    private carsService: CarsService,
    private notificationsGateway: NotificationsGateway,
    private notificationsService: NotificationsService,
  ) {}

  async placeBid(placeBidDto: PlaceBidDto, bidderId: string): Promise<BidDocument> {
    const { auction: auctionId, amount } = placeBidDto;

    console.log('BidsService: Placing bid', { auctionId, amount, bidderId });

    try {
      // First, let's try to create a simple bid without all validations
      console.log('BidsService: Creating simple bid test');
      const testBid = new this.bidModel({
        auction: auctionId,
        bidder: bidderId,
        amount: amount,
        status: BidStatus.ACTIVE,
        isWinning: false,
      });
      
      const savedTestBid = await testBid.save();
      console.log('BidsService: Test bid saved successfully:', savedTestBid._id);
      
      // If test works, delete it and proceed with full logic
      await this.bidModel.findByIdAndDelete(savedTestBid._id);
      console.log('BidsService: Test bid deleted, proceeding with full logic');
    } catch (error) {
      console.error('BidsService: Test bid creation failed:', error);
      throw new BadRequestException('Database connection issue: ' + error.message);
    }

    // Get auction details
    const auction = await this.auctionsService.findOne(auctionId);
    if (!auction) {
      console.log('BidsService: Auction not found');
      throw new NotFoundException('Auction not found');
    }

    console.log('BidsService: Auction found', auction.title);

    // Check if auction is active
    if (auction.status !== AuctionStatus.ACTIVE) {
      console.log('BidsService: Auction not active', auction.status);
      throw new BadRequestException('Auction is not active');
    }

    // Check if auction has ended
    if (new Date() > auction.endTime) {
      console.log('BidsService: Auction has ended');
      throw new BadRequestException('Auction has ended');
    }

    // Get car details to check ownership
    console.log('BidsService: Getting car details, auction.car:', typeof auction.car, auction.car);
    const carId = typeof auction.car === 'string' ? auction.car : auction.car._id.toString();
    console.log('BidsService: Using car ID:', carId);
    const car = await this.carsService.findOne(carId);
    if (car.owner.toString() === bidderId) {
      console.log('BidsService: User trying to bid on own car');
      throw new ForbiddenException('You cannot bid on your own car');
    }

    // Check if bid amount is valid
    const minimumBid = auction.currentBid ? auction.currentBid + 100 : auction.startingBid + 100;
    if (amount < minimumBid) {
      console.log('BidsService: Bid amount too low', { amount, minimumBid });
      throw new BadRequestException(`Bid must be at least $${minimumBid}`);
    }

    console.log('BidsService: All validations passed, creating actual bid');

    // Mark previous winning bids as outbid
    await this.bidModel.updateMany(
      { auction: auctionId, isWinning: true },
      { status: BidStatus.OUTBID, isWinning: false }
    );

    // Create new bid
    const bid = new this.bidModel({
      auction: auctionId,
      bidder: bidderId,
      amount,
      status: BidStatus.WINNING,
      isWinning: true,
    });

    console.log('BidsService: Saving actual bid to database');
    const savedBid = await bid.save();
    console.log('BidsService: Actual bid saved successfully', savedBid._id);

    // Update auction with new current bid and increment total bids
    console.log('BidsService: Updating auction current bid');
    await this.auctionsService.updateCurrentBid(auctionId, amount, bidderId);
    
    // Get updated auction stats
    const updatedBidStats = await this.getBidStats(auctionId);
    console.log('Updated bid stats:', updatedBidStats);

    // Populate bid details for response
    const populatedBid = await this.bidModel
      .findById(savedBid._id)
      .populate('bidder', 'name email')
      .populate('auction');

    // Send real-time notifications with updated stats
    const finalBidStats = await this.getBidStats(auctionId);
    this.notificationsGateway.notifyNewBid(auctionId, {
      _id: populatedBid._id,
      amount: populatedBid.amount,
      bidder: populatedBid.bidder,
      createdAt: (populatedBid as any).createdAt || new Date(),
      totalBids: finalBidStats.totalBids,
      uniqueBidders: finalBidStats.uniqueBidders
    });

    // Get all bidders for this auction to send notifications
    const allBidders = await this.bidModel.distinct('bidder', { auction: auctionId });
    await this.notificationsService.sendNewBidNotification(
      auctionId, 
      bidderId, 
      amount, 
      allBidders.map(id => id.toString())
    );

    console.log('BidsService: Returning populated bid');
    return populatedBid;
  }

  async findByAuction(auctionId: string, limit: number = 10): Promise<BidDocument[]> {
    const matchQuery = {
      $or: [
        { auction: new Types.ObjectId(auctionId) },
        { auction: auctionId }
      ]
    };
    
    return this.bidModel
      .find(matchQuery)
      .populate('bidder', 'name email')
      .sort({ amount: -1, createdAt: -1 })
      .limit(limit);
  }

  async getTopBidders(auctionId: string, limit: number = 5): Promise<any[]> {
    try {
      console.log('getTopBidders called with:', { auctionId, limit });
      
      // Try both ObjectId and string matching
      const matchQuery = {
        $or: [
          { auction: new Types.ObjectId(auctionId) },
          { auction: auctionId }
        ]
      };
      
      // First check if any bids exist for this auction
      const allBids = await this.bidModel.find(matchQuery);
      console.log('All bids for auction:', allBids.length, allBids);
      
      if (allBids.length === 0) {
        console.log('No bids found for auction');
        return [];
      }
      
      const result = await this.bidModel.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: '$bidder',
            maxBid: { $max: '$amount' },
            bidCount: { $sum: 1 },
            lastBidTime: { $max: '$createdAt' }
          }
        },
        { $sort: { maxBid: -1, lastBidTime: -1 } },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'bidder'
          }
        },
        { $unwind: '$bidder' },
        {
          $project: {
            bidder: { name: '$bidder.name', email: '$bidder.email' },
            maxBid: 1,
            bidCount: 1,
            lastBidTime: 1
          }
        }
      ]);
      
      console.log('Aggregation result:', result);
      return result;
    } catch (error) {
      console.error('Error in getTopBidders:', error);
      return [];
    }
  }

  async getUserBids(userId: string): Promise<BidDocument[]> {
    return this.bidModel
      .find({ bidder: userId })
      .populate('auction')
      .populate({
        path: 'auction',
        populate: {
          path: 'car',
          model: 'Car'
        }
      })
      .sort({ createdAt: -1 });
  }

  async getWinningBid(auctionId: string): Promise<BidDocument | null> {
    return this.bidModel
      .findOne({ auction: auctionId, isWinning: true })
      .populate('bidder', 'name email')
      .sort({ amount: -1 });
  }

  async getBidHistory(auctionId: string): Promise<BidDocument[]> {
    return this.bidModel
      .find({ auction: auctionId })
      .populate('bidder', 'name email')
      .sort({ createdAt: -1 });
  }

  async getBidStats(auctionId: string): Promise<any> {
    const stats = await this.bidModel.aggregate([
      { $match: { auction: auctionId } },
      {
        $group: {
          _id: null,
          totalBids: { $sum: 1 },
          uniqueBidders: { $addToSet: '$bidder' },
          averageBid: { $avg: '$amount' },
          highestBid: { $max: '$amount' },
          lowestBid: { $min: '$amount' }
        }
      },
      {
        $project: {
          totalBids: 1,
          uniqueBidders: { $size: '$uniqueBidders' },
          averageBid: { $round: ['$averageBid', 2] },
          highestBid: 1,
          lowestBid: 1
        }
      }
    ]);

    return stats[0] || {
      totalBids: 0,
      uniqueBidders: 0,
      averageBid: 0,
      highestBid: 0,
      lowestBid: 0
    };
  }

  async markBidsAsCompleted(auctionId: string, winnerId?: string): Promise<void> {
    // Mark winning bid
    if (winnerId) {
      await this.bidModel.updateMany(
        { auction: auctionId, bidder: winnerId, isWinning: true },
        { status: BidStatus.WON }
      );
    }

    // Mark losing bids
    await this.bidModel.updateMany(
      { auction: auctionId, bidder: { $ne: winnerId } },
      { status: BidStatus.LOST, isWinning: false }
    );
  }
}