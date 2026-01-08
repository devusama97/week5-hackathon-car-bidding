import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { paymentApi, PaymentData, Order } from '../api/paymentApi';

interface PaymentState {
  orders: Order[];
  sales: Order[];
  currentOrder: Order | null;
  paymentMethods: any[];
  loading: boolean;
  error: string | null;
  processing: boolean;
}

const initialState: PaymentState = {
  orders: [],
  sales: [],
  currentOrder: null,
  paymentMethods: [],
  loading: false,
  error: null,
  processing: false,
};

// Async thunks
export const processPayment = createAsyncThunk(
  'payment/processPayment',
  async (paymentData: PaymentData, { rejectWithValue }) => {
    try {
      const response = await paymentApi.processPayment(paymentData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Payment failed');
    }
  }
);

export const createOrder = createAsyncThunk(
  'payment/createOrder',
  async (orderData: any, { rejectWithValue }) => {
    try {
      const response = await paymentApi.createOrder(orderData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create order');
    }
  }
);

export const fetchMyOrders = createAsyncThunk(
  'payment/fetchMyOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await paymentApi.getMyOrders();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch orders');
    }
  }
);

export const fetchMySales = createAsyncThunk(
  'payment/fetchMySales',
  async (_, { rejectWithValue }) => {
    try {
      const response = await paymentApi.getMySales();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch sales');
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'payment/fetchOrderById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await paymentApi.getOrderById(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch order');
    }
  }
);

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateOrderStatus: (state, action: PayloadAction<{ orderId: string; status: string }>) => {
      const { orderId, status } = action.payload;
      
      // Update in orders array
      const orderIndex = state.orders.findIndex(o => o._id === orderId);
      if (orderIndex !== -1) {
        state.orders[orderIndex].status = status as any;
      }
      
      // Update current order if it matches
      if (state.currentOrder && state.currentOrder._id === orderId) {
        state.currentOrder.status = status as any;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Process Payment
      .addCase(processPayment.pending, (state) => {
        state.processing = true;
        state.error = null;
      })
      .addCase(processPayment.fulfilled, (state, action) => {
        state.processing = false;
      })
      .addCase(processPayment.rejected, (state, action) => {
        state.processing = false;
        state.error = action.payload as string;
      })
      // Create Order
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
        state.orders.unshift(action.payload);
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch My Orders
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.orders = action.payload;
      })
      // Fetch My Sales
      .addCase(fetchMySales.fulfilled, (state, action) => {
        state.sales = action.payload;
      })
      // Fetch Order by ID
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, updateOrderStatus } = paymentSlice.actions;
export default paymentSlice.reducer;