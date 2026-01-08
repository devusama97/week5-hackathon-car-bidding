import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { auctionApi, Auction } from '../api/auctionApi';

interface AuctionState {
  auctions: Auction[];
  liveAuctions: Auction[];
  featuredAuctions: Auction[];
  currentAuction: Auction | null;
  myAuctions: Auction[];
  myBids: any[];
  loading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
}

const initialState: AuctionState = {
  auctions: [],
  liveAuctions: [],
  featuredAuctions: [],
  currentAuction: null,
  myAuctions: [],
  myBids: [],
  loading: false,
  error: null,
  totalPages: 0,
  currentPage: 1,
};

// Async thunks
export const fetchAuctions = createAsyncThunk(
  'auction/fetchAuctions',
  async (params?: any, { rejectWithValue }) => {
    try {
      const response = await auctionApi.getAllAuctions(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch auctions');
    }
  }
);

export const fetchLiveAuctions = createAsyncThunk(
  'auction/fetchLiveAuctions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await auctionApi.getLiveAuctions();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch live auctions');
    }
  }
);

export const fetchFeaturedAuctions = createAsyncThunk(
  'auction/fetchFeaturedAuctions',
  async (limit = 6, { rejectWithValue }) => {
    try {
      const response = await auctionApi.getFeaturedAuctions(limit);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch featured auctions');
    }
  }
);

export const fetchAuctionById = createAsyncThunk(
  'auction/fetchAuctionById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await auctionApi.getAuctionById(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch auction');
    }
  }
);

export const fetchMyAuctions = createAsyncThunk(
  'auction/fetchMyAuctions',
  async (_, { rejectWithValue }) => {
    try {
      const response = await auctionApi.getMyAuctions();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch my auctions');
    }
  }
);

export const fetchMyBids = createAsyncThunk(
  'auction/fetchMyBids',
  async (_, { rejectWithValue }) => {
    try {
      const response = await auctionApi.getMyBids();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch my bids');
    }
  }
);

const auctionSlice = createSlice({
  name: 'auction',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateAuctionBid: (state, action: PayloadAction<{ auctionId: string; newBid: number; bidsCount: number }>) => {
      const { auctionId, newBid, bidsCount } = action.payload;
      
      // Update in auctions array
      const auctionIndex = state.auctions.findIndex(a => a._id === auctionId);
      if (auctionIndex !== -1) {
        state.auctions[auctionIndex].currentBid = newBid;
        state.auctions[auctionIndex].bidsCount = bidsCount;
      }
      
      // Update current auction if it matches
      if (state.currentAuction && state.currentAuction._id === auctionId) {
        state.currentAuction.currentBid = newBid;
        state.currentAuction.bidsCount = bidsCount;
      }
      
      // Update in live auctions
      const liveIndex = state.liveAuctions.findIndex(a => a._id === auctionId);
      if (liveIndex !== -1) {
        state.liveAuctions[liveIndex].currentBid = newBid;
        state.liveAuctions[liveIndex].bidsCount = bidsCount;
      }
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Auctions
      .addCase(fetchAuctions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuctions.fulfilled, (state, action) => {
        state.loading = false;
        state.auctions = action.payload.auctions || action.payload;
        state.totalPages = action.payload.totalPages || 1;
      })
      .addCase(fetchAuctions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch Live Auctions
      .addCase(fetchLiveAuctions.fulfilled, (state, action) => {
        state.liveAuctions = action.payload;
      })
      // Fetch Featured Auctions
      .addCase(fetchFeaturedAuctions.fulfilled, (state, action) => {
        state.featuredAuctions = action.payload;
      })
      // Fetch Auction by ID
      .addCase(fetchAuctionById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAuctionById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAuction = action.payload;
      })
      .addCase(fetchAuctionById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch My Auctions
      .addCase(fetchMyAuctions.fulfilled, (state, action) => {
        state.myAuctions = action.payload;
      })
      // Fetch My Bids
      .addCase(fetchMyBids.fulfilled, (state, action) => {
        state.myBids = action.payload;
      });
  },
});

export const { clearError, updateAuctionBid, setCurrentPage } = auctionSlice.actions;
export default auctionSlice.reducer;