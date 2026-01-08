import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AuctionDocument = Auction & Document;

export enum AuctionStatus {
  UPCOMING = 'upcoming',
  ACTIVE = 'active',
  ENDED = 'ended',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

@Schema({ timestamps: true })
export class Auction {
  @Prop({ type: Types.ObjectId, ref: 'Car', required: true })
  car: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  seller: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  startingBid: number;

  @Prop({ default: 0 })
  currentBid: number;

  @Prop({ required: true })
  startTime: Date;

  @Prop({ required: true })
  endTime: Date;

  @Prop({ enum: AuctionStatus, default: AuctionStatus.UPCOMING })
  status: AuctionStatus;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  winner?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Bid' })
  winningBid?: Types.ObjectId;

  @Prop({ default: 0 })
  totalBids: number;

  @Prop([{ type: Types.ObjectId, ref: 'User' }])
  participants: Types.ObjectId[];

  @Prop()
  lotNumber: string;

  @Prop({ default: false })
  featured: boolean;

  @Prop({ default: 0 })
  views: number;
}

export const AuctionSchema = SchemaFactory.createForClass(Auction);