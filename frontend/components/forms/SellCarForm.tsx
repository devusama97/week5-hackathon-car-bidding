"use client";

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../redux/store";
import { createCar } from "../../redux/slices/carSlice";
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as yup from 'yup';
import { useRouter } from 'next/navigation';

interface SellCarFormValues {
  // Your Info
  dealerType: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  
  // Car Details
  vin: string;
  year: number;
  make: string;
  model: string;
  mileage: number;
  engineSize: string;
  paint: string;
  hasGccSpecs: string;
  noteworthyFeatures: string;
  accidentHistory: string;
  serviceHistory: string;
  isModified: boolean;
  maxBid: number;
  images: string[];
}

const sellCarSchema = yup.object({
  dealerType: yup.string().required('Please select dealer or private party'),
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phoneNumber: yup.string().required('Phone number is required'),
  vin: yup.string().required('VIN is required'),
  year: yup.number().min(1990, 'Year must be 1990 or later').max(new Date().getFullYear(), 'Year cannot be in the future').required('Year is required'),
  make: yup.string().required('Make is required'),
  model: yup.string().required('Model is required'),
  mileage: yup.number().min(0, 'Mileage cannot be negative').required('Mileage is required'),
  engineSize: yup.string().required('Engine size is required'),
  paint: yup.string().required('Paint is required'),
  hasGccSpecs: yup.string().required('GCC Specs is required'),
  noteworthyFeatures: yup.string().required('Noteworthy features are required'),
  accidentHistory: yup.string().required('Accident history is required'),
  serviceHistory: yup.string().required('Service history is required'),
  maxBid: yup.number().min(1, 'Max bid must be greater than 0').required('Max bid is required')
});

export default function SellCarForm() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { loading } = useSelector((state: RootState) => state.car);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(file => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      });
      
      const uploadedUrls = await Promise.all(uploadPromises);
      setUploadedPhotos(prev => [...prev, ...uploadedUrls]);
    } catch (error) {
      alert('Failed to upload photos');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (values: SellCarFormValues) => {
    if (uploadedPhotos.length === 0) {
      alert('Please upload at least one photo');
      return;
    }

    try {
      const carData = {
        make: values.make,
        model: values.model,
        year: Number(values.year),
        price: Number(values.maxBid),
        mileage: Number(values.mileage),
        condition: 'good',
        category: 'sedan',
        description: values.noteworthyFeatures,
        color: values.paint,
        fuelType: 'gasoline',
        transmission: 'automatic',
        engineSize: values.engineSize,
        images: uploadedPhotos
      };
      
      await dispatch(createCar(carData)).unwrap();
      alert('Car listed successfully! Auction has been created automatically.');
      router.push('/auctions');
    } catch (error: any) {
      console.error('Error creating car:', error);
      alert(error.message || 'Failed to list car');
    }
  };

  const initialValues: SellCarFormValues = {
    dealerType: '',
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    vin: '',
    year: new Date().getFullYear(),
    make: '',
    model: '',
    mileage: 0,
    engineSize: '',
    paint: '',
    hasGccSpecs: '',
    noteworthyFeatures: '',
    accidentHistory: '',
    serviceHistory: '',
    isModified: false,
    maxBid: 0,
    images: []
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <Formik
        initialValues={initialValues}
        validationSchema={sellCarSchema}
        onSubmit={handleSubmit}
      >
        {({ values, setFieldValue, touched, errors }) => (
          <Form className="space-y-8">
            {/* Your Info Section */}
            <div className="bg-blue-100 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-1">Your Info</h3>
              <div className="w-16 h-1 bg-yellow-400 mb-6"></div>
              
              {/* Dealer or Private Party */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">Dealer or Private party?</label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <Field
                      type="radio"
                      name="dealerType"
                      value="dealer"
                      className="sr-only"
                    />
                    <div className={`px-6 py-2 rounded-md border cursor-pointer transition-colors ${
                      values.dealerType === 'dealer' 
                        ? 'bg-blue-600 border-blue-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}>
                      Dealer
                    </div>
                  </label>
                  <label className="flex items-center">
                    <Field
                      type="radio"
                      name="dealerType"
                      value="private"
                      className="sr-only"
                    />
                    <div className={`px-6 py-2 rounded-md border cursor-pointer transition-colors ${
                      values.dealerType === 'private' 
                        ? 'bg-blue-600 border-blue-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}>
                      Private party
                    </div>
                  </label>
                </div>
                <ErrorMessage name="dealerType" component="div" className="text-red-500 text-sm mt-1" />
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First name*</label>
                  <Field
                    name="firstName"
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  />
                  <ErrorMessage name="firstName" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last name*</label>
                  <Field
                    name="lastName"
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  />
                  <ErrorMessage name="lastName" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              </div>

              {/* Email and Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email*</label>
                  <Field
                    name="email"
                    type="email"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  />
                  <ErrorMessage name="email" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">phone number*</label>
                  <div className="flex">
                    <select className="px-3 py-3 border border-r-0 border-gray-300 rounded-l-md bg-gray-50 text-sm text-gray-700">
                      <option>PK (+92)</option>
                    </select>
                    <Field
                      name="phoneNumber"
                      type="tel"
                      className="flex-1 p-3 border border-gray-300 rounded-r-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                    />
                  </div>
                  <ErrorMessage name="phoneNumber" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              </div>
            </div>

            {/* Car Details Section */}
            <div className="bg-blue-100 rounded-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-1">Car Details</h3>
              <div className="w-16 h-1 bg-yellow-400 mb-6"></div>
              
              {/* VIN and Year */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">VIN*</label>
                  <Field
                    name="vin"
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  />
                  <ErrorMessage name="vin" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year*</label>
                  <Field
                    as="select"
                    name="year"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  >
                    <option value="">Select Year</option>
                    {Array.from({ length: 35 }, (_, i) => new Date().getFullYear() - i).map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </Field>
                  <ErrorMessage name="year" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              </div>

              {/* Make and Model */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Make*</label>
                  <Field
                    as="select"
                    name="make"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  >
                    <option value="">Select Make</option>
                    <option value="toyota">Toyota</option>
                    <option value="honda">Honda</option>
                    <option value="bmw">BMW</option>
                    <option value="mercedes">Mercedes-Benz</option>
                    <option value="audi">Audi</option>
                    <option value="hyundai">Hyundai</option>
                    <option value="kia">KIA</option>
                    <option value="nissan">Nissan</option>
                    <option value="ford">Ford</option>
                  </Field>
                  <ErrorMessage name="make" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Model*</label>
                  <Field
                    as="select"
                    name="model"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  >
                    <option value="">All Models</option>
                    <option value="camry">Camry</option>
                    <option value="corolla">Corolla</option>
                    <option value="civic">Civic</option>
                    <option value="accord">Accord</option>
                  </Field>
                  <ErrorMessage name="model" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              </div>

              {/* Mileage and Engine Size */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mileage (in miles)</label>
                  <Field
                    name="mileage"
                    type="number"
                    min="0"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  />
                  <ErrorMessage name="mileage" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Engine size</label>
                  <Field
                    as="select"
                    name="engineSize"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  >
                    <option value="">Select</option>
                    <option value="1.0L">1.0L</option>
                    <option value="1.2L">1.2L</option>
                    <option value="1.4L">1.4L</option>
                    <option value="1.6L">1.6L</option>
                    <option value="1.8L">1.8L</option>
                    <option value="2.0L">2.0L</option>
                    <option value="2.4L">2.4L</option>
                    <option value="3.0L+">3.0L+</option>
                  </Field>
                  <ErrorMessage name="engineSize" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              </div>

              {/* Paint and GCC Specs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Paint*</label>
                  <Field
                    as="select"
                    name="paint"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  >
                    <option value="">Select</option>
                    <option value="white">White</option>
                    <option value="black">Black</option>
                    <option value="silver">Silver</option>
                    <option value="gray">Gray</option>
                    <option value="red">Red</option>
                    <option value="blue">Blue</option>
                    <option value="other">Other</option>
                  </Field>
                  <ErrorMessage name="paint" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Has GCC Specs</label>
                  <Field
                    as="select"
                    name="hasGccSpecs"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  >
                    <option value="">Select</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </Field>
                  <ErrorMessage name="hasGccSpecs" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              </div>

              {/* Noteworthy Features */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-1">Noteworthy options/features</label>
                <Field
                  as="textarea"
                  name="noteworthyFeatures"
                  rows={4}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                />
                <ErrorMessage name="noteworthyFeatures" component="div" className="text-red-500 text-sm mt-1" />
              </div>

              {/* Accident and Service History */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Accident History</label>
                  <Field
                    as="select"
                    name="accidentHistory"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  >
                    <option value="">Select</option>
                    <option value="none">No accidents</option>
                    <option value="minor">Minor accidents</option>
                    <option value="major">Major accidents</option>
                  </Field>
                  <ErrorMessage name="accidentHistory" component="div" className="text-red-500 text-sm mt-1" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Service History</label>
                  <Field
                    as="select"
                    name="serviceHistory"
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  >
                    <option value="">Select</option>
                    <option value="complete">Complete</option>
                    <option value="partial">Partial</option>
                    <option value="none">None</option>
                  </Field>
                  <ErrorMessage name="serviceHistory" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              </div>

              {/* Modified and Max Bid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Has the car been modified?</label>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <Field
                        type="radio"
                        name="isModified"
                        value="false"
                        className="sr-only"
                      />
                      <div className={`px-6 py-2 rounded-md border cursor-pointer transition-colors ${
                        values.isModified === 'false' || values.isModified === false
                          ? 'bg-blue-600 border-blue-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}>
                        Completely stock
                      </div>
                    </label>
                    <label className="flex items-center">
                      <Field
                        type="radio"
                        name="isModified"
                        value="true"
                        className="sr-only"
                      />
                      <div className={`px-6 py-2 rounded-md border cursor-pointer transition-colors ${
                        values.isModified === 'true' || values.isModified === true
                          ? 'bg-blue-600 border-blue-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}>
                        Modified
                      </div>
                    </label>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Bid*</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <Field
                      name="maxBid"
                      type="number"
                      min="1"
                      className="w-full p-3 pl-8 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                    />
                  </div>
                  <ErrorMessage name="maxBid" component="div" className="text-red-500 text-sm mt-1" />
                </div>
              </div>

              {/* Upload Photos */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">Upload Photos</label>
                
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mb-4">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    id="photo-upload"
                    disabled={uploading}
                  />
                  <label
                    htmlFor="photo-upload"
                    className={`cursor-pointer inline-flex items-center px-6 py-3 rounded-md font-medium transition-colors ${
                      uploading 
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {uploading ? 'Uploading...' : 'Add Photos'}
                  </label>
                </div>

                {/* Photo Preview */}
                {uploadedPhotos.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {uploadedPhotos.map((photo, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={photo}
                          alt={`Car photo ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {uploadedPhotos.length === 0 && (
                  <p className="text-red-500 text-sm">Please upload at least one photo of your car</p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading || uploading || uploadedPhotos.length === 0}
                className="bg-blue-900 text-white px-16 py-4 rounded-md hover:bg-blue-800 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-lg"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Submitting...
                  </>
                ) : (
                  'Submit'
                )}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}