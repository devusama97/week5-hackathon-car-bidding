import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BidsGateway } from './bids.gateway';
import { BidsService } from './bids.service';
import { BidsController } from './bids.controller';
import { Bid, BidSchema } from './schemas/bid.schema';
import { AuctionsModule } from '../auctions/auctions.module';
import { CarsModule } from '../cars/cars.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Bid.name, schema: BidSchema }]),
    forwardRef(() => AuctionsModule),
    CarsModule,
    NotificationsModule,
  ],
  providers: [BidsGateway, BidsService],
  controllers: [BidsController],
  exports: [BidsService, BidsGateway],
})
export class BidsModule {}