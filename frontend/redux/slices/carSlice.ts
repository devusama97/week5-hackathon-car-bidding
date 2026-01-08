import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { carApi, CreateCarData } from '../api/carApi';
import { Car } from '../api/auctionApi';

interface CarState {
  cars: Car[];
  featuredCars: Car[];
  myCars: Car[];
  currentCar: Car | null;
  loading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
  categories: string[];
}

const initialState: CarState = {
  cars: [],
  featuredCars: [],
  myCars: [],
  currentCar: null,
  loading: false,
  error: null,
  totalPages: 0,
  currentPage: 1,
  categories: ['sedan', 'suv', 'hatchback', 'convertible', 'sports', 'truck', 'coupe']
};

// Async thunks
export const fetchCars = createAsyncThunk(
  'car/fetchCars',
  async (params?: any, { rejectWithValue }) => {
    try {
      const response = await carApi.getAllCars(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch cars');
    }
  }
);

export const fetchFeaturedCars = createAsyncThunk(
  'car/fetchFeaturedCars',
  async (limit = 6, { rejectWithValue }) => {
    try {
      const response = await carApi.getFeaturedCars(limit);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch featured cars');
    }
  }
);

export const fetchCarById = createAsyncThunk(
  'car/fetchCarById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await carApi.getCarById(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch car');
    }
  }
);

export const fetchMyCars = createAsyncThunk(
  'car/fetchMyCars',
  async (_, { rejectWithValue }) => {
    try {
      const response = await carApi.getMyCars();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch my cars');
    }
  }
);

export const createCar = createAsyncThunk(
  'car/createCar',
  async (carData: CreateCarData, { rejectWithValue }) => {
    try {
      const response = await carApi.createCar(carData);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to create car');
    }
  }
);

const carSlice = createSlice({
  name: 'car',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentPage: (state, action: PayloadAction<number>) => {
      state.currentPage = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Cars
      .addCase(fetchCars.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCars.fulfilled, (state, action) => {
        state.loading = false;
        state.cars = action.payload.cars || action.payload;
        state.totalPages = action.payload.totalPages || 1;
      })
      .addCase(fetchCars.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch Featured Cars
      .addCase(fetchFeaturedCars.fulfilled, (state, action) => {
        state.featuredCars = action.payload;
      })
      // Fetch Car by ID
      .addCase(fetchCarById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCarById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentCar = action.payload;
      })
      .addCase(fetchCarById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch My Cars
      .addCase(fetchMyCars.fulfilled, (state, action) => {
        state.myCars = action.payload;
      })
      // Create Car
      .addCase(createCar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCar.fulfilled, (state, action) => {
        state.loading = false;
        state.myCars.push(action.payload);
      })
      .addCase(createCar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setCurrentPage } = carSlice.actions;
export default carSlice.reducer;