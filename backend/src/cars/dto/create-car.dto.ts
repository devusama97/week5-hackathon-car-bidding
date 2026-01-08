import { IsString, IsNumber, IsArray, IsOptional, IsEnum, IsBoolean } from 'class-validator';
import { CarCategory, CarCondition } from '../schemas/car.schema';

export class CreateCarDto {
  @IsString()
  make: string;

  @IsString()
  model: string;

  @IsNumber()
  year: number;

  @IsNumber()
  price: number;

  @IsNumber()
  mileage: number;

  @IsEnum(CarCondition)
  condition: CarCondition;

  @IsEnum(CarCategory)
  category: CarCategory;

  @IsOptional()
  @IsArray()
  images?: string[];

  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  color?: string;

  @IsOptional()
  @IsString()
  fuelType?: string;

  @IsOptional()
  @IsString()
  transmission?: string;

  @IsOptional()
  @IsString()
  engineSize?: string;

  // New fields from Figma design
  @IsOptional()
  @IsString()
  dealerType?: string; // 'dealer' or 'private'

  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  vin?: string;

  @IsOptional()
  @IsString()
  paint?: string;

  @IsOptional()
  @IsBoolean()
  hasGccSpecs?: boolean;

  @IsOptional()
  @IsString()
  noteworthyFeatures?: string;

  @IsOptional()
  @IsString()
  accidentHistory?: string;

  @IsOptional()
  @IsString()
  serviceHistory?: string;

  @IsOptional()
  @IsBoolean()
  isModified?: boolean;

  @IsOptional()
  @IsNumber()
  maxBid?: number;
}