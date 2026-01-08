import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Wishlist, WishlistDocument } from './schemas/wishlist.schema';

@Injectable()
export class WishlistService {
  constructor(@InjectModel(Wishlist.name) private wishlistModel: Model<WishlistDocument>) {}

  async addToWishlist(userId: string, carId: string): Promise<WishlistDocument> {
    const existingItem = await this.wishlistModel.findOne({ user: userId, car: carId });
    if (existingItem) return existingItem;
    
    const wishlistItem = new this.wishlistModel({ user: userId, car: carId });
    return wishlistItem.save();
  }

  async getWishlist(userId: string): Promise<WishlistDocument[]> {
    return this.wishlistModel.find({ user: userId }).populate('car');
  }

  async removeFromWishlist(userId: string, carId: string): Promise<any> {
    return this.wishlistModel.deleteOne({ user: userId, car: carId });
  }
}