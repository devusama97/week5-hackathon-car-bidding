import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CarDocument = Car & Document;

export enum CarCategory {
  SEDAN = 'sedan',
  SPORTS = 'sports',
  HATCHBACK = 'hatchback',
  CONVERTIBLE = 'convertible',
  SUV = 'suv',
  TRUCK = 'truck',
  COUPE = 'coupe',
  WAGON = 'wagon'
}

export enum CarCondition {
  NEW = 'new',
  EXCELLENT = 'excellent',
  GOOD = 'good',
  FAIR = 'fair',
  POOR = 'poor'
}

@Schema({ timestamps: true })
export class Car {
  @Prop({ required: true })
  make: string;

  @Prop({ required: true })
  model: string;

  @Prop({ required: true })
  year: number;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true })
  mileage: number;

  @Prop({ required: true, enum: CarCondition })
  condition: CarCondition;

  @Prop({ required: true, enum: CarCategory })
  category: CarCategory;

  @Prop([String])
  images: string[];

  @Prop({ required: true })
  description: string;

  @Prop()
  color: string;

  @Prop()
  fuelType: string;

  @Prop()
  transmission: string;

  @Prop()
  engineSize: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  owner: Types.ObjectId;

  @Prop({ default: 'available' })
  status: string;

  @Prop({ default: 0 })
  views: number;

  // New fields from Figma design
  @Prop()
  dealerType: string;

  @Prop()
  firstName: string;

  @Prop()
  lastName: string;

  @Prop()
  email: string;

  @Prop()
  phoneNumber: string;

  @Prop()
  vin: string;

  @Prop()
  paint: string;

  @Prop({ default: false })
  hasGccSpecs: boolean;

  @Prop()
  noteworthyFeatures: string;

  @Prop()
  accidentHistory: string;

  @Prop()
  serviceHistory: string;

  @Prop({ default: false })
  isModified: boolean;

  @Prop()
  maxBid: number;
}

export const CarSchema = SchemaFactory.createForClass(Car);