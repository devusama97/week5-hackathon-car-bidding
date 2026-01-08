import { Controller, Get, Post, Delete, Param, UseGuards } from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@Controller('wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private wishlistService: WishlistService) {}

  @Post(':carId')
  addToWishlist(@Param('carId') carId: string, @User() user: any) {
    return this.wishlistService.addToWishlist(user._id, carId);
  }

  @Get()
  getWishlist(@User() user: any) {
    return this.wishlistService.getWishlist(user._id);
  }

  @Delete(':carId')
  removeFromWishlist(@Param('carId') carId: string, @User() user: any) {
    return this.wishlistService.removeFromWishlist(user._id, carId);
  }
}