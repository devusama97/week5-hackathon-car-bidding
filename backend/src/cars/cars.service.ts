import { Injectable, NotFoundException, ForbiddenException, forwardRef, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Car, CarDocument, CarCategory } from './schemas/car.schema';
import { CreateCarDto } from './dto/create-car.dto';
import { FilterCarDto } from './dto/filter-car.dto';
import { AuctionsService } from '../auctions/auctions.service';
import { UploadService } from '../upload/upload.service';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CarsService {
  constructor(
    @InjectModel(Car.name) private carModel: Model<CarDocument>,
    @Inject(forwardRef(() => AuctionsService)) private auctionsService: AuctionsService,
    private uploadService: UploadService
  ) {}

  async create(createCarDto: CreateCarDto, ownerId: string): Promise<CarDocument> {
    // Convert base64 images to Cloudinary URLs
    let cloudinaryUrls: string[] = [];
    if (createCarDto.images && createCarDto.images.length > 0) {
      for (const image of createCarDto.images) {
        if (image.startsWith('data:image/')) {
          // Convert base64 to Cloudinary URL
          try {
            const result = await cloudinary.uploader.upload(image, {
              resource_type: 'image',
              folder: 'car-auction',
              transformation: [
                { width: 800, height: 600, crop: 'limit' },
                { quality: 'auto' }
              ]
            });
            cloudinaryUrls.push(result.secure_url);
          } catch (error) {
            console.error('Error uploading image to Cloudinary:', error);
            // Skip this image if upload fails
          }
        } else {
          // Already a URL, keep as is
          cloudinaryUrls.push(image);
        }
      }
    }
    
    const car = new this.carModel({ ...createCarDto, images: cloudinaryUrls, owner: ownerId });
    const savedCar = await car.save();
    
    // Automatically create auction for the car with 2 minutes duration
    const startTime = new Date(); // Start immediately
    const endTime = new Date();
    endTime.setMinutes(endTime.getMinutes() + 2); // End after 2 minutes
    
    const auctionData = {
      car: savedCar._id.toString(),
      title: `${savedCar.make} ${savedCar.model} - ${savedCar.year}`,
      description: savedCar.description || `Auction for ${savedCar.make} ${savedCar.model}`,
      startingBid: savedCar.price * 0.7, // Starting bid 70% of car price
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      featured: false
    };
    
    await this.auctionsService.create(auctionData, ownerId);
    
    return savedCar;
  }

  async findAll(filterCarDto: FilterCarDto): Promise<{ cars: CarDocument[], total: number, page: number, totalPages: number }> {
    const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc', ...filters } = filterCarDto;
    
    const query: any = {};
    
    // Text search
    if (search) {
      query.$or = [
        { make: new RegExp(search, 'i') },
        { model: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }

    // Filters
    if (filters.make) query.make = new RegExp(filters.make, 'i');
    if (filters.model) query.model = new RegExp(filters.model, 'i');
    if (filters.year) query.year = filters.year;
    if (filters.category) query.category = filters.category;
    if (filters.condition) query.condition = filters.condition;
    if (filters.color) query.color = new RegExp(filters.color, 'i');
    if (filters.fuelType) query.fuelType = new RegExp(filters.fuelType, 'i');
    if (filters.transmission) query.transmission = new RegExp(filters.transmission, 'i');

    // Price range
    if (filters.minPrice || filters.maxPrice) {
      query.price = {};
      if (filters.minPrice) query.price.$gte = filters.minPrice;
      if (filters.maxPrice) query.price.$lte = filters.maxPrice;
    }

    const skip = (page - 1) * limit;
    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [cars, total] = await Promise.all([
      this.carModel
        .find(query)
        .populate('owner', 'name email phone')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.carModel.countDocuments(query)
    ]);

    return {
      cars,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async findOne(id: string): Promise<CarDocument> {
    const car = await this.carModel.findById(id).populate('owner', 'name email phone');
    if (!car) {
      throw new NotFoundException('Car not found');
    }
    
    // Increment views
    await this.carModel.findByIdAndUpdate(id, { $inc: { views: 1 } });
    
    return car;
  }

  async findByCategory(category: CarCategory): Promise<CarDocument[]> {
    return this.carModel.find({ category }).populate('owner', 'name email');
  }

  async findByOwner(ownerId: string): Promise<CarDocument[]> {
    return this.carModel.find({ owner: ownerId }).sort({ createdAt: -1 });
  }

  async updateCar(id: string, updateData: Partial<CreateCarDto>, userId: string): Promise<CarDocument> {
    const car = await this.carModel.findById(id);
    if (!car) {
      throw new NotFoundException('Car not found');
    }
    
    if (car.owner.toString() !== userId) {
      throw new ForbiddenException('You can only update your own cars');
    }

    return this.carModel.findByIdAndUpdate(id, updateData, { new: true });
  }

  async deleteCar(id: string, userId: string): Promise<void> {
    const car = await this.carModel.findById(id);
    if (!car) {
      throw new NotFoundException('Car not found');
    }
    
    if (car.owner.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own cars');
    }

    await this.carModel.findByIdAndDelete(id);
  }

  async getCategories(): Promise<{ category: string, count: number }[]> {
    return this.carModel.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { category: '$_id', count: 1, _id: 0 } },
      { $sort: { count: -1 } }
    ]);
  }

  async getFeaturedCars(limit: number = 6): Promise<CarDocument[]> {
    return this.carModel
      .find({ status: 'available' })
      .sort({ views: -1, createdAt: -1 })
      .limit(limit)
      .populate('owner', 'name email');
  }

  async getRelatedCars(carId: string, limit: number = 4): Promise<CarDocument[]> {
    const car = await this.carModel.findById(carId);
    if (!car) return [];

    return this.carModel
      .find({
        _id: { $ne: carId },
        $or: [
          { make: car.make },
          { category: car.category },
          { year: { $gte: car.year - 2, $lte: car.year + 2 } }
        ]
      })
      .limit(limit)
      .populate('owner', 'name email');
  }
}