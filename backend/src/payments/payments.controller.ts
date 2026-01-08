import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { MakePaymentDto } from './dto/make-payment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Post()
  makePayment(@Body() makePaymentDto: MakePaymentDto, @User() user: any) {
    return this.paymentsService.processPayment(makePaymentDto, user._id);
  }

  @Get('methods')
  getPaymentMethods() {
    return this.paymentsService.getPaymentMethods();
  }

  @Get('transaction/:transactionId')
  getTransactionDetails(@Param('transactionId') transactionId: string) {
    return this.paymentsService.getTransactionDetails(transactionId);
  }

  @Post('refund/:transactionId')
  refundPayment(
    @Param('transactionId') transactionId: string,
    @Body() refundData: { amount: number }
  ) {
    return this.paymentsService.refundPayment(transactionId, refundData.amount);
  }
}