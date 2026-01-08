"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/store";
import { fetchWishlist, removeFromWishlist } from "../../../redux/slices/wishlistSlice";

export default function WishlistPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { items: wishlistItems, loading } = useSelector((state: RootState) => state.wishlist);
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const handleRemoveFromWishlist = async (carId: string) => {
    try {
      await dispatch(removeFromWishlist(carId)).unwrap();
    } catch (error: any) {
      alert(error.message || 'Failed to remove from wishlist');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4A5FBF]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">My Wishlist</h1>
          <p className="text-gray-600 mb-8">
            Your favorite cars saved for later
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <Link href="/profile" className="text-[#4A5FBF] hover:underline">Profile</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">Wishlist</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <nav className="space-y-2">
                <Link 
                  href="/profile"
                  className="block w-full text-left px-4 py-3 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Personal Information
                </Link>
                <Link 
                  href="/profile/my-cars"
                  className="block w-full text-left px-4 py-3 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  My Cars
                </Link>
                <Link 
                  href="/profile/my-bids"
                  className="block w-full text-left px-4 py-3 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  My Bids
                </Link>
                <div className="w-full text-left px-4 py-3 rounded-md bg-[#4A5FBF] text-white">
                  Wishlist
                </div>
              </nav>
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-3">
            {/* Wishlist Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#4A5FBF] border-b-2 border-orange-400 pb-2 inline-block">
                My Wishlist ({wishlistItems.length})
              </h2>
              <Link 
                href="/auctions"
                className="bg-orange-500 text-white px-6 py-2 rounded-md hover:bg-orange-600 font-semibold transition-colors"
              >
                Browse Auctions
              </Link>
            </div>

            {/* Wishlist Cars Grid */}
            {wishlistItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {wishlistItems.map((car) => (
                  <div key={car._id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    {/* Car Image */}
                    <div className="relative">
                      <img 
                        src={car.images[0] || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&h=200&fit=crop'} 
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&h=200&fit=crop';
                        }}
                      />
                      <button 
                        onClick={() => handleRemoveFromWishlist(car._id)}
                        className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                        title="Remove from wishlist"
                      >
                        ✕
                      </button>
                      <div className="absolute bottom-4 left-4">
                        <span className="bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                          {car.category}
                        </span>
                      </div>
                    </div>

                    {/* Car Details */}
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {car.year} {car.make} {car.model}
                      </h3>
                      
                      <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                        <span>{car.mileage?.toLocaleString()} miles</span>
                        <span>•</span>
                        <span className="capitalize">{car.condition}</span>
                        <span>•</span>
                        <span>{car.fuelType}</span>
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {car.description}
                      </p>
                      
                      <div className="mb-4">
                        <p className="text-xl font-bold text-[#4A5FBF]">
                          ${car.price?.toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600">Starting Price</p>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        <Link
                          href={`/auctions?search=${car.make} ${car.model}`}
                          className="w-full bg-[#4A5FBF] text-white py-2 px-4 rounded-md hover:bg-[#3A4FAF] text-center block transition-colors"
                        >
                          Find Similar Auctions
                        </Link>
                        <button
                          onClick={() => handleRemoveFromWishlist(car._id)}
                          className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200 transition-colors"
                        >
                          Remove from Wishlist
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="text-center py-12">
                <div className="text-6xl text-gray-300 mb-4">♥</div>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">Your wishlist is empty</h3>
                <p className="text-gray-500 mb-6">Start adding cars to your wishlist to see them here. Browse our live auctions to find your dream car!</p>
                <Link
                  href="/auctions"
                  className="inline-block bg-[#4A5FBF] text-white px-8 py-3 rounded-md hover:bg-[#3A4FAF] font-semibold transition-colors"
                >
                  Browse Live Auctions
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}