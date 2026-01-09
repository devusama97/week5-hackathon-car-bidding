import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AuctionsService } from './auctions.service';
import { CreateAuctionDto } from './dto/create-auction.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';
import { AuctionStatus } from './schemas/auction.schema';

@Controller('auctions')
export class AuctionsController {
  constructor(private auctionsService: AuctionsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createAuctionDto: CreateAuctionDto, @User() user: any) {
    return this.auctionsService.create(createAuctionDto, user._id);
  }

  @Get()
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: AuctionStatus
  ) {
    return this.auctionsService.findAll(page, limit, status);
  }

  @Get('live')
  findLiveAuctions() {
    return this.auctionsService.findLiveAuctions();
  }

  @Get('upcoming')
  findUpcomingAuctions(@Query('limit') limit?: number) {
    return this.auctionsService.findUpcomingAuctions(limit);
  }

  @Get('featured')
  findFeaturedAuctions(@Query('limit') limit?: number) {
    return this.auctionsService.findFeaturedAuctions(limit);
  }

  @Get('stats')
  getAuctionStats() {
    return this.auctionsService.getAuctionStats();
  }

  @Get('my-auctions')
  @UseGuards(JwtAuthGuard)
  getMyAuctions(@User() user: any) {
    return this.auctionsService.findByUser(user._id);
  }

  @Get('my-bids')
  @UseGuards(JwtAuthGuard)
  getMyBids(@User() user: any) {
    return this.auctionsService.findUserBids(user._id);
  }

  @Get('by-car/:carId')
  findByCarId(@Param('carId') carId: string) {
    return this.auctionsService.findByCarId(carId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.auctionsService.findOne(id);
  }
}