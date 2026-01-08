import api from '../../services/axios';

export const wishlistApi = {
  getWishlist: async () => {
    return await api.get('/wishlist');
  },

  addToWishlist: async (carId: string) => {
    return await api.post(`/wishlist/${carId}`);
  },

  removeFromWishlist: async (carId: string) => {
    return await api.delete(`/wishlist/${carId}`);
  }
};