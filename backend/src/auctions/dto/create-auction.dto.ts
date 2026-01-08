import { IsString, IsNumber, IsDateString, IsOptional, IsBoolean } from 'class-validator';

export class CreateAuctionDto {
  @IsString()
  car: string;

  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsNumber()
  startingBid: number;

  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;

  @IsOptional()
  @IsString()
  lotNumber?: string;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;
}