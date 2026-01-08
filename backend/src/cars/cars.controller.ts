import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CarsService } from './cars.service';
import { CreateCarDto } from './dto/create-car.dto';
import { FilterCarDto } from './dto/filter-car.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { User } from '../common/decorators/user.decorator';
import { CarCategory } from './schemas/car.schema';
import { UploadService } from '../upload/upload.service';

@Controller('cars')
export class CarsController {
  constructor(
    private carsService: CarsService,
    private uploadService: UploadService
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createCarDto: CreateCarDto, @User() user: any) {
    return this.carsService.create(createCarDto, user._id);
  }

  @Post('with-images')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FilesInterceptor('images', 10))
  async createWithImages(
    @Body() createCarDto: CreateCarDto,
    @UploadedFiles() files: Express.Multer.File[],
    @User() user: any
  ) {
    let imageUrls: string[] = [];
    if (files && files.length > 0) {
      imageUrls = await this.uploadService.uploadMultipleImages(files);
    }
    
    const carData = { ...createCarDto, images: imageUrls };
    return this.carsService.create(carData, user._id);
  }

  @Get()
  findAll(@Query() filterCarDto: FilterCarDto) {
    return this.carsService.findAll(filterCarDto);
  }

  @Get('categories')
  getCategories() {
    return this.carsService.getCategories();
  }

  @Get('featured')
  getFeaturedCars(@Query('limit') limit?: number) {
    return this.carsService.getFeaturedCars(limit);
  }

  @Get('category/:category')
  findByCategory(@Param('category') category: CarCategory) {
    return this.carsService.findByCategory(category);
  }

  @Get('my-cars')
  @UseGuards(JwtAuthGuard)
  getMyCars(@User() user: any) {
    return this.carsService.findByOwner(user._id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.carsService.findOne(id);
  }

  @Get(':id/related')
  getRelatedCars(@Param('id') id: string, @Query('limit') limit?: number) {
    return this.carsService.getRelatedCars(id, limit);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() updateCarDto: CreateCarDto, @User() user: any) {
    return this.carsService.updateCar(id, updateCarDto, user._id);
  }

  @Put(':id/images')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FilesInterceptor('images', 10))
  async updateImages(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @User() user: any
  ) {
    const imageUrls = await this.uploadService.uploadMultipleImages(files);
    return this.carsService.updateCar(id, { images: imageUrls }, user._id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  delete(@Param('id') id: string, @User() user: any) {
    return this.carsService.deleteCar(id, user._id);
  }
}