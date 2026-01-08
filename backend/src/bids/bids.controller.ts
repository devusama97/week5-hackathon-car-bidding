import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { BidsService } from './bids.service';
import { PlaceBidDto } from './dto/place-bid.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@Controller('bids')
export class BidsController {
  constructor(private bidsService: BidsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  placeBid(@Body() placeBidDto: PlaceBidDto, @User() user: any) {
    return this.bidsService.placeBid(placeBidDto, user._id);
  }

  @Get('auction/:auctionId')
  getBidsByAuction(
    @Param('auctionId') auctionId: string,
    @Query('limit') limit?: number
  ) {
    return this.bidsService.findByAuction(auctionId, limit);
  }

  @Get('auction/:auctionId/top-bidders')
  getTopBidders(
    @Param('auctionId') auctionId: string,
    @Query('limit') limit?: string
  ) {
    const parsedLimit = limit ? parseInt(limit, 10) : 5;
    const validLimit = isNaN(parsedLimit) ? 5 : parsedLimit;
    return this.bidsService.getTopBidders(auctionId, validLimit);
  }

  @Get('auction/:auctionId/history')
  getBidHistory(@Param('auctionId') auctionId: string) {
    return this.bidsService.getBidHistory(auctionId);
  }

  @Get('auction/:auctionId/stats')
  getBidStats(@Param('auctionId') auctionId: string) {
    return this.bidsService.getBidStats(auctionId);
  }

  @Get('auction/:auctionId/winning')
  getWinningBid(@Param('auctionId') auctionId: string) {
    return this.bidsService.getWinningBid(auctionId);
  }

  @Get('my-bids')
  @UseGuards(JwtAuthGuard)
  getMyBids(@User() user: any) {
    return this.bidsService.getUserBids(user._id);
  }
}