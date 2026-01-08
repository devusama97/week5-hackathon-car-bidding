import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getUserNotifications(@User() user: any) {
    return this.notificationsService.getUserNotifications(user._id);
  }

  @Post(':id/read')
  @UseGuards(JwtAuthGuard)
  async markAsRead(
    @Param('id') notificationId: string,
    @User() user: any,
  ) {
    await this.notificationsService.markAsRead(
      user._id,
      notificationId,
    );
    return { success: true };
  }

  @Post('clear')
  @UseGuards(JwtAuthGuard)
  async clearNotifications(@User() user: any) {
    await this.notificationsService.clearUserNotifications(user._id);
    return { success: true };
  }
}
