"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/store";
import { fetchMyCars } from "../../../redux/slices/carSlice";
import { fetchMyAuctions } from "../../../redux/slices/auctionSlice";

export default function MyCarsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { myCars, loading } = useSelector((state: RootState) => state.car);
  const { myAuctions } = useSelector((state: RootState) => state.auction);
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(fetchMyCars());
    dispatch(fetchMyAuctions());
  }, [dispatch]);

  const getCarAuction = (carId: string) => {
    return myAuctions.find(auction => auction.car._id === carId);
  };

  const getStatusBadge = (auction: any) => {
    if (!auction) return { badge: 'NOT LISTED', color: 'bg-gray-500' };
    
    switch (auction.status) {
      case 'active':
        return { badge: 'LIVE', color: 'bg-red-500' };
      case 'ended':
        return auction.winner ? { badge: 'SOLD', color: 'bg-green-500' } : { badge: 'ENDED', color: 'bg-gray-500' };
      case 'upcoming':
        return { badge: 'UPCOMING', color: 'bg-blue-500' };
      default:
        return { badge: 'DRAFT', color: 'bg-yellow-500' };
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
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">My Cars</h1>
          <p className="text-gray-600 mb-8">
            Manage your car listings and track auction performance
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <Link href="/profile" className="text-[#4A5FBF] hover:underline">Profile</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">My Cars</span>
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
                <div className="w-full text-left px-4 py-3 rounded-md bg-[#4A5FBF] text-white">
                  My Cars
                </div>
                <Link 
                  href="/profile/my-bids"
                  className="block w-full text-left px-4 py-3 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  My Bids
                </Link>
                <Link 
                  href="/profile/wishlist"
                  className="block w-full text-left px-4 py-3 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Wishlist
                </Link>
              </nav>
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-3">
            {/* Page Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#4A5FBF] border-b-2 border-orange-400 pb-2 inline-block">
                My Cars ({myCars.length})
              </h2>
              <Link 
                href="/sell-car"
                className="bg-orange-500 text-white px-6 py-2 rounded-md hover:bg-orange-600 font-semibold transition-colors"
              >
                + Add New Car
              </Link>
            </div>

            {/* Cars Grid */}
            {myCars.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {myCars.map((car) => {
                  const auction = getCarAuction(car._id);
                  const statusBadge = getStatusBadge(auction);
                  
                  return (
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
                        <span className={`absolute top-4 left-4 ${statusBadge.color} text-white px-3 py-1 rounded text-sm font-medium`}>
                          {statusBadge.badge}
                        </span>
                        {auction?.featured && (
                          <span className="absolute top-4 right-4 bg-yellow-500 text-white px-2 py-1 rounded text-xs">
                            Featured
                          </span>
                        )}
                      </div>

                      {/* Car Details */}
                      <div className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                          {car.year} {car.make} {car.model}
                        </h3>
                        
                        <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                          <span className="capitalize">{car.category}</span>
                          <span>•</span>
                          <span>{car.mileage?.toLocaleString()} miles</span>
                          <span>•</span>
                          <span className="capitalize">{car.condition}</span>
                        </div>
                        
                        {/* Auction Info */}
                        {auction ? (
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                              <p className="text-lg font-bold text-[#4A5FBF]">
                                ${auction.currentBid?.toLocaleString() || auction.startingBid.toLocaleString()}
                              </p>
                              <p className="text-sm text-gray-600">Current Bid</p>
                            </div>
                            <div>
                              <p className="text-lg font-bold text-green-600">{auction.bidsCount}</p>
                              <p className="text-sm text-gray-600">Total Bids</p>
                            </div>
                          </div>
                        ) : (
                          <div className="mb-4">
                            <p className="text-lg font-bold text-gray-600">${car.price?.toLocaleString()}</p>
                            <p className="text-sm text-gray-600">Listed Price</p>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="space-y-2">
                          {auction ? (
                            <>
                              <Link
                                href={`/auctions/${auction._id}`}
                                className="w-full bg-[#4A5FBF] text-white py-2 px-4 rounded-md hover:bg-[#3A4FAF] text-center block transition-colors"
                              >
                                View Auction
                              </Link>
                              {auction.status === 'active' && (
                                <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                  <span>Live Auction</span>
                                </div>
                              )}
                            </>
                          ) : (
                            <Link
                              href={`/sell-car?carId=${car._id}`}
                              className="w-full bg-orange-500 text-white py-2 px-4 rounded-md hover:bg-orange-600 text-center block transition-colors"
                            >
                              Create Auction
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Empty State */
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🚗</div>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Cars Listed</h3>
                <p className="text-gray-500 mb-6">You haven't listed any cars yet. Start by adding your first car!</p>
                <Link 
                  href="/sell-car"
                  className="inline-block bg-[#4A5FBF] text-white px-8 py-3 rounded-md hover:bg-[#3A4FAF] font-semibold transition-colors"
                >
                  List Your First Car
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}