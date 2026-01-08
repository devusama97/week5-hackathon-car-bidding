import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Bid, BidDocument, BidStatus } from './schemas/bid.schema';
import { PlaceBidDto } from './dto/place-bid.dto';
import { AuctionsService } from '../auctions/auctions.service';
import { CarsService } from '../cars/cars.service';
import { AuctionStatus } from '../auctions/schemas/auction.schema';

@Injectable()
export class BidsService {
  constructor(
    @InjectModel(Bid.name) private bidModel: Model<BidDocument>,
    private auctionsService: AuctionsService,
    private carsService: CarsService,
  ) {}

  async placeBid(placeBidDto: PlaceBidDto, bidderId: string): Promise<BidDocument> {
    const { auction: auctionId, amount } = placeBidDto;

    // Get auction details
    const auction = await this.auctionsService.findOne(auctionId);
    if (!auction) {
      throw new NotFoundException('Auction not found');
    }

    // Check if auction is active
    if (auction.status !== AuctionStatus.ACTIVE) {
      throw new BadRequestException('Auction is not active');
    }

    // Check if auction has ended
    if (new Date() > auction.endTime) {
      throw new BadRequestException('Auction has ended');
    }

    // Get car details to check ownership
    const car = await this.carsService.findOne(auction.car.toString());
    if (car.owner.toString() === bidderId) {
      throw new ForbiddenException('You cannot bid on your own car');
    }

    // Check if bid amount is valid
    const minimumBid = auction.currentBid ? auction.currentBid + 100 : auction.startingBid + 100;
    if (amount < minimumBid) {
      throw new BadRequestException(`Bid must be at least $${minimumBid}`);
    }

    // Check if user already has a higher bid
    const existingBid = await this.bidModel
      .findOne({ auction: auctionId, bidder: bidderId })
      .sort({ amount: -1 });

    if (existingBid && existingBid.amount >= amount) {
      throw new BadRequestException('You already have a higher bid on this auction');
    }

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

    const savedBid = await bid.save();

    // Update auction with new current bid
    await this.auctionsService.updateCurrentBid(auctionId, amount, bidderId);

    // Populate bid details for response
    return this.bidModel
      .findById(savedBid._id)
      .populate('bidder', 'name email')
      .populate('auction');
  }

  async findByAuction(auctionId: string, limit: number = 10): Promise<BidDocument[]> {
    return this.bidModel
      .find({ auction: auctionId })
      .populate('bidder', 'name email')
      .sort({ amount: -1, createdAt: -1 })
      .limit(limit);
  }

  async getTopBidders(auctionId: string, limit: number = 5): Promise<BidDocument[]> {
    return this.bidModel.aggregate([
      { $match: { auction: auctionId } },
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