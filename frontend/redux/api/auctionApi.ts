import api from '../../services/axios';

export interface Car {
  _id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  condition: string;
  category: string;
  description: string;
  color: string;
  fuelType: string;
  transmission: string;
  engineSize: string;
  images: string[];
  owner: string;
  createdAt: string;
}

export interface Auction {
  _id: string;
  car: Car;
  title: string;
  description: string;
  startingBid: number;
  currentBid: number;
  startTime: string;
  endTime: string;
  status: 'upcoming' | 'active' | 'ended';
  featured: boolean;
  bidsCount: number;
  topBidder?: string;
  winner?: string;
  createdAt: string;
}

export const auctionApi = {
  getAllAuctions: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
    search?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) queryParams.append(key, value.toString());
      });
    }
    return await api.get(`/auctions?${queryParams.toString()}`);
  },

  getLiveAuctions: async () => {
    return await api.get('/auctions/live');
  },

  getFeaturedAuctions: async (limit = 6) => {
    return await api.get(`/auctions/featured?limit=${limit}`);
  },

  getAuctionById: async (id: string) => {
    return await api.get(`/auctions/${id}`);
  },

  getMyAuctions: async () => {
    return await api.get('/auctions/my-auctions');
  },

  getMyBids: async () => {
    return await api.get('/auctions/my-bids');
  },

  getAuctionByCarId: async (carId: string) => {
    return await api.get(`/auctions/by-car/${carId}`);
  },

  createAuction: async (data: any) => {
    return await api.post('/auctions', data);
  }
};