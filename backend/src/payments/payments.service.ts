import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { MakePaymentDto } from './dto/make-payment.dto';
import { OrdersService } from '../orders/orders.service';

@Injectable()
export class PaymentsService {
  constructor(private ordersService: OrdersService) {}

  async processPayment(makePaymentDto: MakePaymentDto, userId: string) {
    try {
      // Simulate payment processing with different payment methods
      const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Simulate payment gateway response
      const paymentResult = await this.simulatePaymentGateway(makePaymentDto);
      
      if (paymentResult.success) {
        // Process the order payment
        const order = await this.ordersService.processPayment(makePaymentDto.orderId, transactionId);
        
        return {
          success: true,
          transactionId,
          orderId: makePaymentDto.orderId,
          amount: makePaymentDto.amount,
          paymentMethod: makePaymentDto.paymentMethod,
          status: 'completed',
          order,
          message: 'Payment processed successfully'
        };
      } else {
        throw new BadRequestException(paymentResult.error || 'Payment processing failed');
      }
    } catch (error) {
      return {
        success: false,
        error: error.message,
        transactionId: null,
        status: 'failed'
      };
    }
  }

  private async simulatePaymentGateway(paymentData: MakePaymentDto): Promise<{ success: boolean; error?: string }> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate different payment method behaviors
    switch (paymentData.paymentMethod.toLowerCase()) {
      case 'credit_card':
        return Math.random() > 0.05 ? { success: true } : { success: false, error: 'Credit card declined' };
      
      case 'debit_card':
        return Math.random() > 0.03 ? { success: true } : { success: false, error: 'Insufficient funds' };
      
      case 'paypal':
        return Math.random() > 0.02 ? { success: true } : { success: false, error: 'PayPal authentication failed' };
      
      case 'bank_transfer':
        return Math.random() > 0.01 ? { success: true } : { success: false, error: 'Bank transfer failed' };
      
      default:
        return { success: false, error: 'Unsupported payment method' };
    }
  }

  async getPaymentMethods(): Promise<string[]> {
    return [
      'credit_card',
      'debit_card',
      'paypal',
      'bank_transfer'
    ];
  }

  async getTransactionDetails(transactionId: string) {
    // In a real application, this would query the payment gateway
    return {
      transactionId,
      status: 'completed',
      timestamp: new Date(),
      gateway: 'stripe', // or whatever gateway you're using
    };
  }

  async refundPayment(transactionId: string, amount: number) {
    // Simulate refund processing
    const refundId = `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      success: true,
      refundId,
      transactionId,
      amount,
      status: 'refunded',
      processedAt: new Date()
    };
  }
}