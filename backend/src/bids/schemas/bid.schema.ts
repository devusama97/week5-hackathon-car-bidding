import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BidDocument = Bid & Document;

export enum BidStatus {
  ACTIVE = 'active',
  OUTBID = 'outbid',
  WINNING = 'winning',
  WON = 'won',
  LOST = 'lost'
}

@Schema({ timestamps: true })
export class Bid {
  @Prop({ type: Types.ObjectId, ref: 'Auction', required: true })
  auction: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  bidder: Types.ObjectId;

  @Prop({ required: true })
  amount: number;

  @Prop({ enum: BidStatus, default: BidStatus.ACTIVE })
  status: BidStatus;

  @Prop({ default: false })
  isWinning: boolean;

  @Prop()
  bidTime: Date;
}

export const BidSchema = SchemaFactory.createForClass(Bid);

BidSchema.pre('save', function(next) {
  if (!this.bidTime) {
    this.bidTime = new Date();
  }
  next();
});