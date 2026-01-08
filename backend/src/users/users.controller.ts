import { Controller, Get, Put, Delete, Body, Param, Query, UseGuards, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@User() user: any) {
    return this.usersService.findById(user._id);
  }

  @Put('profile')
  @UseGuards(JwtAuthGuard)
  updateProfile(@User() user: any, @Body() updateProfileDto: UpdateProfileDto) {
    return this.usersService.updateProfile(user._id, updateProfileDto);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  getUserStats(@User() user: any) {
    return this.usersService.getUserStats(user._id);
  }

  @Get('notifications')
  @UseGuards(JwtAuthGuard)
  getUserNotifications(@User() user: any) {
    return this.usersService.getUserNotifications(user._id);
  }

  @Put('notifications/:notificationId/read')
  @UseGuards(JwtAuthGuard)
  markNotificationAsRead(
    @User() user: any,
    @Param('notificationId') notificationId: string
  ) {
    return this.usersService.markNotificationAsRead(user._id, notificationId);
  }

  @Delete('notifications')
  @UseGuards(JwtAuthGuard)
  clearNotifications(@User() user: any) {
    return this.usersService.clearUserNotifications(user._id);
  }

  @Put('avatar')
  @UseGuards(JwtAuthGuard)
  updateAvatar(@User() user: any, @Body() avatarData: { avatarUrl: string }) {
    return this.usersService.updateUserAvatar(user._id, avatarData.avatarUrl);
  }

  @Put('deactivate')
  @UseGuards(JwtAuthGuard)
  deactivateAccount(@User() user: any) {
    return this.usersService.deactivateAccount(user._id);
  }

  @Put('reactivate')
  @UseGuards(JwtAuthGuard)
  reactivateAccount(@User() user: any) {
    return this.usersService.reactivateAccount(user._id);
  }

  @Delete('account')
  @UseGuards(JwtAuthGuard)
  deleteAccount(@User() user: any) {
    return this.usersService.deleteAccount(user._id);
  }

  @Get('search')
  searchUsers(@Query('q') query: string, @Query('limit') limit?: number) {
    return this.usersService.searchUsers(query, limit);
  }

  @Get()
  getAllUsers(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.usersService.getAllUsers(page, limit);
  }

  @Get(':id')
  getUserById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}