import api from '../../services/axios';

export interface Bid {
  _id: string;
  auction: string;
  bidder: {
    _id: string;
    name: string;
    email: string;
  };
  amount: number;
  timestamp: string;
  isWinning: boolean;
}

export interface PlaceBidData {
  auction: string;
  amount: number;
}

export const bidApi = {
  placeBid: async (bidData: PlaceBidData) => {
    return await api.post('/bids', bidData);
  },

  getBidsForAuction: async (auctionId: string, limit = 10) => {
    return await api.get(`/bids/auction/${auctionId}?limit=${limit}`);
  },

  getTopBidders: async (auctionId: string, limit = 5) => {
    return await api.get(`/bids/auction/${auctionId}/top-bidders?limit=${limit}`);
  },

  getBidHistory: async (auctionId: string) => {
    return await api.get(`/bids/auction/${auctionId}/history`);
  },

  getMyBids: async () => {
    return await api.get('/bids/my-bids');
  },

  getBidStats: async (auctionId: string) => {
    return await api.get(`/bids/auction/${auctionId}/stats`);
  }
};