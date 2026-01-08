import { IsString, IsNumber, Min } from 'class-validator';

export class PlaceBidDto {
  @IsString()
  auction: string;

  @IsNumber()
  @Min(1, { message: 'Bid amount must be greater than 0' })
  amount: number;
}