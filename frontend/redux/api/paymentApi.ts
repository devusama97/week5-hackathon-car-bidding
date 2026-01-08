import api from '../../services/axios';

export interface PaymentData {
  orderId: string;
  amount: number;
  paymentMethod: string;
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
  cardHolderName?: string;
}

export interface Order {
  _id: string;
  auction: string;
  buyer: string;
  seller: string;
  amount: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  paymentMethod: string;
  shippingAddress: any;
  createdAt: string;
  updatedAt: string;
}

export const paymentApi = {
  processPayment: async (paymentData: PaymentData) => {
    return await api.post('/payments', paymentData);
  },

  createOrder: async (orderData: any) => {
    return await api.post('/orders', orderData);
  },

  getMyOrders: async () => {
    return await api.get('/orders/my-orders');
  },

  getMySales: async () => {
    return await api.get('/orders/my-sales');
  },

  getOrderById: async (id: string) => {
    return await api.get(`/orders/${id}`);
  },

  processOrderPayment: async (orderId: string, transactionId: string) => {
    return await api.post(`/orders/${orderId}/payment`, { transactionId });
  },

  getPaymentMethods: async () => {
    return await api.get('/payments/methods');
  }
};