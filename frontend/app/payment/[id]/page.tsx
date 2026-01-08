"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/store";
import { fetchAuctionById } from "../../../redux/slices/auctionSlice";
import { fetchOrderById, processPayment, updateOrderStatus } from "../../../redux/slices/paymentSlice";
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as yup from 'yup';
import socketService from "../../../services/socket";

interface PaymentStep {
  id: string;
  label: string;
  date: string;
  status: "completed" | "current" | "pending";
}

interface PaymentFormValues {
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardHolderName: string;
  billingAddress: string;
  city: string;
  zipCode: string;
}

const paymentSchema = yup.object({
  cardNumber: yup.string().matches(/^[0-9]{16}$/, 'Card number must be 16 digits').required('Card number is required'),
  expiryDate: yup.string().matches(/^(0[1-9]|1[0-2])\/([0-9]{2})$/, 'Format: MM/YY').required('Expiry date is required'),
  cvv: yup.string().matches(/^[0-9]{3,4}$/, 'CVV must be 3-4 digits').required('CVV is required'),
  cardHolderName: yup.string().required('Card holder name is required'),
  billingAddress: yup.string().required('Billing address is required'),
  city: yup.string().required('City is required'),
  zipCode: yup.string().required('ZIP code is required')
});

export default function PaymentPage({ params }: { params: { id: string } }) {
  const dispatch = useDispatch<AppDispatch>();
  const { currentAuction, loading: auctionLoading } = useSelector((state: RootState) => state.auction);
  const { currentOrder, processing } = useSelector((state: RootState) => state.payment);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  
  const [selectedImage, setSelectedImage] = useState(0);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentSteps, setPaymentSteps] = useState<PaymentStep[]>([
    {
      id: "payment",
      label: "Ready for Shipping",
      date: "",
      status: "pending"
    },
    {
      id: "shipping",
      label: "In Transit",
      date: "",
      status: "pending"
    },
    {
      id: "delivered",
      label: "Delivered",
      date: "",
      status: "pending"
    }
  ]);

  useEffect(() => {
    if (params.id) {
      dispatch(fetchAuctionById(params.id));
      dispatch(fetchOrderById(params.id));
    }
  }, [dispatch, params.id]);

  // Update payment steps based on order status
  useEffect(() => {
    if (currentOrder) {
      const updatedSteps = [...paymentSteps];
      
      switch (currentOrder.status) {
        case 'paid':
          updatedSteps[0] = { ...updatedSteps[0], status: 'completed', date: new Date(currentOrder.updatedAt).toLocaleDateString() };
          updatedSteps[1] = { ...updatedSteps[1], status: 'current' };
          break;
        case 'shipped':
          updatedSteps[0] = { ...updatedSteps[0], status: 'completed', date: new Date(currentOrder.updatedAt).toLocaleDateString() };
          updatedSteps[1] = { ...updatedSteps[1], status: 'completed', date: new Date(currentOrder.updatedAt).toLocaleDateString() };
          updatedSteps[2] = { ...updatedSteps[2], status: 'current' };
          break;
        case 'delivered':
          updatedSteps.forEach((step, index) => {
            updatedSteps[index] = { ...step, status: 'completed', date: new Date(currentOrder.updatedAt).toLocaleDateString() };
          });
          break;
        default:
          updatedSteps[0] = { ...updatedSteps[0], status: 'current' };
      }
      
      setPaymentSteps(updatedSteps);
    }
  }, [currentOrder]);

  // Socket.IO for real-time order updates
  useEffect(() => {
    if (isAuthenticated && user && currentOrder) {
      socketService.connect(user.id);

      // Listen for order status updates
      socketService.onOrderUpdate((data) => {
        if (data.orderId === currentOrder._id) {
          dispatch(updateOrderStatus({ orderId: data.orderId, status: data.status }));
        }
      });

      // Listen for shipping updates
      socketService.onShippingUpdate((data) => {
        if (data.orderId === currentOrder._id) {
          dispatch(updateOrderStatus({ orderId: data.orderId, status: data.status }));
        }
      });

      return () => {
        socketService.off('orderUpdate');
        socketService.off('shippingUpdate');
      };
    }
  }, [dispatch, isAuthenticated, user, currentOrder]);

  // Simulate progress updates every 60 seconds (for demo)
  useEffect(() => {
    if (currentOrder?.status === 'paid') {
      const interval = setInterval(() => {
        const currentStep = paymentSteps.findIndex(step => step.status === 'current');
        if (currentStep !== -1 && currentStep < paymentSteps.length - 1) {
          // Simulate moving to next step
          const nextStatus = currentStep === 0 ? 'shipped' : 'delivered';
          dispatch(updateOrderStatus({ orderId: currentOrder._id, status: nextStatus }));
        }
      }, 60000); // Update every 60 seconds

      return () => clearInterval(interval);
    }
  }, [currentOrder, paymentSteps, dispatch]);

  const handlePayment = async (values: PaymentFormValues) => {
    if (!currentOrder) return;

    try {
      await dispatch(processPayment({
        orderId: currentOrder._id,
        amount: currentOrder.amount,
        paymentMethod: 'credit_card',
        cardNumber: values.cardNumber,
        expiryDate: values.expiryDate,
        cvv: values.cvv,
        cardHolderName: values.cardHolderName
      })).unwrap();
      
      setShowPaymentForm(false);
      alert('Payment successful! Your order is now being processed.');
    } catch (error: any) {
      alert(error.message || 'Payment failed. Please try again.');
    }
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case "completed":
        return "✓";
      case "current":
        return "●";
      default:
        return "○";
    }
  };

  if (auctionLoading || !currentAuction) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4A5FBF]"></div>
      </div>
    );
  }

  const isWinner = user && currentAuction.winner === user.id;
  const needsPayment = currentOrder?.status === 'pending';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">
            {currentAuction.car.year} {currentAuction.car.make} {currentAuction.car.model}
          </h1>
          <p className="text-gray-600 mb-8">
            {isWinner ? 'Congratulations! You won this auction.' : 'Payment and Shipping Details'}
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <Link href="/auctions" className="text-[#4A5FBF] hover:underline">Auctions</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">Payment</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Car Title Bar */}
        <div className="bg-[#4A5FBF] text-white p-4 rounded-lg flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {currentAuction.car.year} {currentAuction.car.make} {currentAuction.car.model}
          </h2>
          <span className="bg-green-500 px-3 py-1 rounded text-sm">
            Auction Won
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Images & Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {/* Main Image */}
              <div className="relative mb-4">
                <span className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded text-sm font-medium">
                  Won
                </span>
                <Image 
                  src={currentAuction.car.images[selectedImage] || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&h=400&fit=crop'} 
                  alt={`${currentAuction.car.make} ${currentAuction.car.model}`}
                  width={600}
                  height={400}
                  className="w-full h-96 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&h=400&fit=crop';
                  }}
                />
              </div>

              {/* Thumbnail Images */}
              {currentAuction.car.images.length > 1 && (
                <div className="grid grid-cols-6 gap-2 mb-6">
                  {currentAuction.car.images.slice(0, 6).map((image, index) => (
                    <Image 
                      key={index}
                      src={image} 
                      alt={`View ${index + 1}`}
                      width={150}
                      height={100}
                      className={`w-full h-20 object-cover rounded cursor-pointer transition-opacity ${
                        selectedImage === index ? 'ring-2 ring-[#4A5FBF]' : 'hover:opacity-75'
                      }`}
                      onClick={() => setSelectedImage(index)}
                    />
                  ))}
                </div>
              )}

              {/* Car Details Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-6">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">
                    {new Date(currentAuction.endTime).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-500">Winning Date</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">
                    {new Date(currentAuction.endTime).toLocaleTimeString()}
                  </p>
                  <p className="text-xs text-gray-500">End Time</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm font-semibold text-green-600 mb-1">
                    ${currentAuction.currentBid?.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">Final Bid</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">{currentAuction._id.slice(-6)}</p>
                  <p className="text-xs text-gray-500">Lot No</p>
                </div>
              </div>

              {/* Payment Button */}
              {needsPayment && (
                <div className="text-center mb-8">
                  <p className="text-red-500 text-sm mb-4">
                    ⚠️ Please make your payment within 4 days
                  </p>
                  <button
                    onClick={() => setShowPaymentForm(true)}
                    className="bg-orange-500 text-white px-8 py-3 rounded-md hover:bg-orange-600 transition-colors font-semibold"
                  >
                    Make Payment
                  </button>
                </div>
              )}

              {/* Payment Form Modal */}
              {showPaymentForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Payment Details</h3>
                      <button
                        onClick={() => setShowPaymentForm(false)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        ✕
                      </button>
                    </div>
                    
                    <Formik
                      initialValues={{
                        cardNumber: '',
                        expiryDate: '',
                        cvv: '',
                        cardHolderName: '',
                        billingAddress: '',
                        city: '',
                        zipCode: ''
                      }}
                      validationSchema={paymentSchema}
                      onSubmit={handlePayment}
                    >
                      <Form className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium mb-1">Card Number</label>
                          <Field
                            name="cardNumber"
                            placeholder="1234 5678 9012 3456"
                            className="w-full p-3 border rounded-md focus:ring-2 focus:ring-[#4A5FBF]"
                          />
                          <ErrorMessage name="cardNumber" component="div" className="text-red-500 text-sm" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium mb-1">Expiry Date</label>
                            <Field
                              name="expiryDate"
                              placeholder="MM/YY"
                              className="w-full p-3 border rounded-md focus:ring-2 focus:ring-[#4A5FBF]"
                            />
                            <ErrorMessage name="expiryDate" component="div" className="text-red-500 text-sm" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium mb-1">CVV</label>
                            <Field
                              name="cvv"
                              placeholder="123"
                              className="w-full p-3 border rounded-md focus:ring-2 focus:ring-[#4A5FBF]"
                            />
                            <ErrorMessage name="cvv" component="div" className="text-red-500 text-sm" />
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium mb-1">Card Holder Name</label>
                          <Field
                            name="cardHolderName"
                            placeholder="John Doe"
                            className="w-full p-3 border rounded-md focus:ring-2 focus:ring-[#4A5FBF]"
                          />
                          <ErrorMessage name="cardHolderName" component="div" className="text-red-500 text-sm" />
                        </div>
                        
                        <div className="border-t pt-4">
                          <h4 className="font-medium mb-3">Billing Address</h4>
                          <div className="space-y-3">
                            <Field
                              name="billingAddress"
                              placeholder="Street Address"
                              className="w-full p-3 border rounded-md focus:ring-2 focus:ring-[#4A5FBF]"
                            />
                            <ErrorMessage name="billingAddress" component="div" className="text-red-500 text-sm" />
                            
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <Field
                                  name="city"
                                  placeholder="City"
                                  className="w-full p-3 border rounded-md focus:ring-2 focus:ring-[#4A5FBF]"
                                />
                                <ErrorMessage name="city" component="div" className="text-red-500 text-sm" />
                              </div>
                              <div>
                                <Field
                                  name="zipCode"
                                  placeholder="ZIP Code"
                                  className="w-full p-3 border rounded-md focus:ring-2 focus:ring-[#4A5FBF]"
                                />
                                <ErrorMessage name="zipCode" component="div" className="text-red-500 text-sm" />
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="border-t pt-4">
                          <div className="flex justify-between items-center mb-4">
                            <span className="font-medium">Total Amount:</span>
                            <span className="text-xl font-bold text-[#4A5FBF]">
                              ${currentOrder?.amount.toLocaleString()}
                            </span>
                          </div>
                          
                          <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-[#4A5FBF] text-white py-3 rounded-md hover:bg-[#3A4FAF] disabled:opacity-50 flex items-center justify-center"
                          >
                            {processing ? (
                              <>
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                Processing...
                              </>
                            ) : (
                              `Pay $${currentOrder?.amount.toLocaleString()}`
                            )}
                          </button>
                        </div>
                      </Form>
                    </Formik>
                  </div>
                </div>
              )}

              {/* Description */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Description</h3>
                <p className="text-gray-600 leading-relaxed">
                  {currentAuction.car.description}
                </p>
              </div>

              {/* Winner Section */}
              {isWinner && (
                <div className="bg-[#4A5FBF] text-white p-6 rounded-lg">
                  <h3 className="font-semibold mb-4">Congratulations! You Won This Auction</h3>
                  <div className="flex items-center gap-4">
                    <div className="w-15 h-15 bg-white rounded-full flex items-center justify-center">
                      <span className="text-[#4A5FBF] font-bold text-xl">
                        {user?.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold">Winning Bid: ${currentAuction.currentBid?.toLocaleString()}</p>
                      <p className="text-gray-200">Please complete your payment to proceed with shipping</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Order Status */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="bg-[#4A5FBF] text-white p-4 rounded-t-lg">
                <h3 className="font-semibold">Order Status</h3>
              </div>
              <div className="p-4">
                {currentOrder ? (
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order ID:</span>
                      <span className="font-medium">{currentOrder._id.slice(-8)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className={`font-medium capitalize ${
                        currentOrder.status === 'delivered' ? 'text-green-600' :
                        currentOrder.status === 'shipped' ? 'text-blue-600' :
                        currentOrder.status === 'paid' ? 'text-orange-600' : 'text-red-600'
                      }`}>
                        {currentOrder.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-bold text-[#4A5FBF]">${currentOrder.amount.toLocaleString()}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500">No order found</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Payment Progress Section */}
        <div className="mt-12 bg-white rounded-lg shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Order Progress Tracking
          </h2>
          
          <div className="space-y-8">
            {paymentSteps.map((step, index) => (
              <div key={step.id} className="relative">
                {/* Progress Line */}
                {index < paymentSteps.length - 1 && (
                  <div className="absolute left-6 top-12 w-0.5 h-16 bg-gray-200">
                    <div 
                      className={`w-full transition-all duration-1000 ${
                        step.status === "completed" ? "bg-green-500 h-full" : "bg-gray-200 h-0"
                      }`}
                    />
                  </div>
                )}
                
                {/* Step Content */}
                <div className="flex items-center gap-6">
                  {/* Step Icon */}
                  <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center text-xl font-bold ${
                    step.status === "completed" 
                      ? "bg-green-500 border-green-500 text-white" 
                      : step.status === "current"
                      ? "bg-orange-500 border-orange-500 text-white animate-pulse"
                      : "bg-gray-100 border-gray-300 text-gray-400"
                  }`}>
                    {getStepIcon(step.status)}
                  </div>
                  
                  {/* Step Details */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className={`text-lg font-semibold ${
                          step.status === "completed" ? "text-green-600" :
                          step.status === "current" ? "text-orange-600" : "text-gray-400"
                        }`}>
                          {step.label}
                        </h3>
                        <p className="text-gray-500 text-sm">
                          {step.date || (step.status === "current" ? "In progress..." : "Pending")}
                        </p>
                      </div>
                      
                      {/* Live Updates Indicator */}
                      {step.status === "current" && (
                        <div className="flex items-center gap-2 text-sm text-orange-600">
                          <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                          <span>Live tracking</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Special message for final step */}
                {index === paymentSteps.length - 1 && step.status === "completed" && (
                  <div className="mt-4 ml-18 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-700 font-semibold">🎉 Order Complete!</p>
                    <p className="text-green-600 text-sm">Your car has been successfully delivered. Enjoy your new vehicle!</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}