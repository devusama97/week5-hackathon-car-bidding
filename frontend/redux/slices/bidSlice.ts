import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { bidApi, Bid, PlaceBidData } from '../api/bidApi';

interface BidState {
  bids: Bid[];
  topBidders: any[];
  myBids: any[];
  bidHistory: Bid[];
  loading: boolean;
  error: string | null;
  placingBid: boolean;
}

const initialState: BidState = {
  bids: [],
  topBidders: [],
  myBids: [],
  bidHistory: [],
  loading: false,
  error: null,
  placingBid: false,
};

// Async thunks
export const placeBid = createAsyncThunk(
  'bid/placeBid',
  async (bidData: PlaceBidData, { rejectWithValue }) => {
    try {
      const response = await bidApi.placeBid(bidData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to place bid');
    }
  }
);

export const fetchBidsForAuction = createAsyncThunk(
  'bid/fetchBidsForAuction',
  async ({ auctionId, limit = 10 }: { auctionId: string; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await bidApi.getBidsForAuction(auctionId, limit);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch bids');
    }
  }
);

export const fetchTopBidders = createAsyncThunk(
  'bid/fetchTopBidders',
  async ({ auctionId, limit = 5 }: { auctionId: string; limit?: number }, { rejectWithValue }) => {
    try {
      const response = await bidApi.getTopBidders(auctionId, limit);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch top bidders');
    }
  }
);

export const fetchMyBids = createAsyncThunk(
  'bid/fetchMyBids',
  async (_, { rejectWithValue }) => {
    try {
      const response = await bidApi.getMyBids();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch my bids');
    }
  }
);

const bidSlice = createSlice({
  name: 'bid',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    addNewBid: (state, action: PayloadAction<Bid>) => {
      state.bids.unshift(action.payload);
      // Keep only latest 10 bids
      if (state.bids.length > 10) {
        state.bids = state.bids.slice(0, 10);
      }
    },
    updateTopBidders: (state, action: PayloadAction<any[]>) => {
      state.topBidders = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Place Bid
      .addCase(placeBid.pending, (state) => {
        state.placingBid = true;
        state.error = null;
      })
      .addCase(placeBid.fulfilled, (state, action) => {
        state.placingBid = false;
        state.bids.unshift(action.payload);
      })
      .addCase(placeBid.rejected, (state, action) => {
        state.placingBid = false;
        state.error = action.payload as string;
      })
      // Fetch Bids
      .addCase(fetchBidsForAuction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBidsForAuction.fulfilled, (state, action) => {
        state.loading = false;
        state.bids = action.payload;
      })
      .addCase(fetchBidsForAuction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch Top Bidders
      .addCase(fetchTopBidders.fulfilled, (state, action) => {
        state.topBidders = action.payload;
      })
      // Fetch My Bids
      .addCase(fetchMyBids.fulfilled, (state, action) => {
        state.myBids = action.payload;
      });
  },
});

export const { clearError, addNewBid, updateTopBidders } = bidSlice.actions;
export default bidSlice.reducer;