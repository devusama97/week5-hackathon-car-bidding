import { Controller, Get, Post, Body, Param, UseGuards, Put } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';
import { OrderStatus } from './schemas/order.schema';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  createOrder(@Body() createOrderDto: CreateOrderDto, @User() user: any) {
    return this.ordersService.createOrder(createOrderDto, user._id);
  }

  @Post(':id/payment')
  processPayment(@Param('id') orderId: string, @Body() paymentData: { transactionId: string }) {
    return this.ordersService.processPayment(orderId, paymentData.transactionId);
  }

  @Get('my-orders')
  getMyOrders(@User() user: any) {
    return this.ordersService.findByUser(user._id);
  }

  @Get('my-sales')
  getMySales(@User() user: any) {
    return this.ordersService.findByUserAsSeller(user._id);
  }

  @Get('stats')
  getOrderStats() {
    return this.ordersService.getOrderStats();
  }

  @Get('revenue-stats')
  getRevenueStats() {
    return this.ordersService.getRevenueStats();
  }

  @Get(':id')
  getOrder(@Param('id') orderId: string) {
    return this.ordersService.findOne(orderId);
  }

  @Put(':id/status')
  updateOrderStatus(
    @Param('id') orderId: string,
    @Body() updateData: { status: OrderStatus; description?: string }
  ) {
    return this.ordersService.updateOrderStatus(orderId, updateData.status, updateData.description);
  }
}