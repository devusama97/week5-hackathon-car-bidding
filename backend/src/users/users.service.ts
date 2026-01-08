import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private notificationsService: NotificationsService,
  ) {}

  async create(userData: any): Promise<UserDocument> {
    const user = new this.userModel(userData);
    const savedUser = await user.save();
    
    // Send welcome notification
    await this.notificationsService.sendWelcomeNotification(
      savedUser._id.toString(),
      savedUser.name
    );
    
    return savedUser;
  }

  async findById(id: string): Promise<UserDocument> {
    const user = await this.userModel.findById(id).select('-password');
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string): Promise<UserDocument> {
    return this.userModel.findOne({ email });
  }

  async updateProfile(id: string, updateProfileDto: UpdateProfileDto): Promise<UserDocument> {
    const user = await this.userModel.findByIdAndUpdate(
      id, 
      { ...updateProfileDto, updatedAt: new Date() }, 
      { new: true }
    ).select('-password');
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    return user;
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { lastLogin: new Date() });
  }

  async deactivateAccount(id: string): Promise<UserDocument> {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    ).select('-password');
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    return user;
  }

  async reactivateAccount(id: string): Promise<UserDocument> {
    const user = await this.userModel.findByIdAndUpdate(
      id,
      { isActive: true },
      { new: true }
    ).select('-password');
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    return user;
  }

  async getUserStats(id: string): Promise<any> {
    const user = await this.findById(id);
    
    // This would typically involve aggregating data from other collections
    // For now, returning basic user info with placeholder stats
    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        joinDate: user.createdAt,
        lastLogin: user.lastLogin,
        isActive: user.isActive
      },
      stats: {
        totalBids: 0, // Would be calculated from bids collection
        totalWins: 0, // Would be calculated from auctions collection
        totalSpent: 0, // Would be calculated from orders collection
        totalSales: 0, // Would be calculated from auctions as seller
        totalRevenue: 0, // Would be calculated from orders as seller
        carsListed: 0, // Would be calculated from cars collection
        wishlistItems: 0 // Would be calculated from wishlist collection
      }
    };
  }

  async searchUsers(query: string, limit: number = 10): Promise<UserDocument[]> {
    return this.userModel
      .find({
        $or: [
          { name: new RegExp(query, 'i') },
          { email: new RegExp(query, 'i') }
        ],
        isActive: true
      })
      .select('name email avatar')
      .limit(limit);
  }

  async getAllUsers(page: number = 1, limit: number = 10): Promise<{
    users: UserDocument[],
    total: number,
    page: number,
    totalPages: number
  }> {
    const skip = (page - 1) * limit;
    
    const [users, total] = await Promise.all([
      this.userModel
        .find({ isActive: true })
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      this.userModel.countDocuments({ isActive: true })
    ]);

    return {
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getUserNotifications(userId: string): Promise<any[]> {
    return this.notificationsService.getUserNotifications(userId);
  }

  async markNotificationAsRead(userId: string, notificationId: string): Promise<void> {
    return this.notificationsService.markAsRead(userId, notificationId);
  }

  async clearUserNotifications(userId: string): Promise<void> {
    return this.notificationsService.clearUserNotifications(userId);
  }

  async updateUserAvatar(userId: string, avatarUrl: string): Promise<UserDocument> {
    const user = await this.userModel.findByIdAndUpdate(
      userId,
      { avatar: avatarUrl },
      { new: true }
    ).select('-password');
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    return user;
  }

  async changePassword(userId: string, newPasswordHash: string): Promise<void> {
    const user = await this.userModel.findByIdAndUpdate(
      userId,
      { password: newPasswordHash }
    );
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
  }

  async deleteAccount(userId: string): Promise<void> {
    // In a real application, you might want to soft delete or anonymize data
    // instead of hard deleting due to referential integrity
    await this.userModel.findByIdAndDelete(userId);
  }
}