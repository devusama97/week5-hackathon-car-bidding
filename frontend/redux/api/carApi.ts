import api from '../../services/axios';

export interface CreateCarData {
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
}

export const carApi = {
  getAllCars: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) queryParams.append(key, value.toString());
      });
    }
    return await api.get(`/cars?${queryParams.toString()}`);
  },

  getCarById: async (id: string) => {
    return await api.get(`/cars/${id}`);
  },

  getCarsByCategory: async (category: string) => {
    return await api.get(`/cars/category/${category}`);
  },

  getFeaturedCars: async (limit = 6) => {
    return await api.get(`/cars/featured?limit=${limit}`);
  },

  getMyCars: async () => {
    return await api.get('/cars/my-cars');
  },

  createCar: async (carData: CreateCarData) => {
    return await api.post('/cars', carData);
  },

  updateCar: async (id: string, carData: Partial<CreateCarData>) => {
    return await api.put(`/cars/${id}`, carData);
  },

  deleteCar: async (id: string) => {
    return await api.delete(`/cars/${id}`);
  }
};