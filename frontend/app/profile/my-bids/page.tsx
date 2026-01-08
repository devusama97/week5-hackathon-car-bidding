"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/store";
import { fetchMyBids } from "../../../redux/slices/bidSlice";
import { addToWishlist } from "../../../redux/slices/wishlistSlice";

export default function MyBidsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { myBids, loading } = useSelector((state: RootState) => state.bid);
  const { user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    dispatch(fetchMyBids());
  }, [dispatch]);

  const handleAddToWishlist = async (carId: string) => {
    try {
      await dispatch(addToWishlist(carId)).unwrap();
      alert('Added to wishlist!');
    } catch (error: any) {
      alert(error.message || 'Failed to add to wishlist');
    }
  };

  const getStatusBadge = (auction: any) => {
    switch (auction.status) {
      case 'active':
        return { badge: 'LIVE', color: 'bg-red-500' };
      case 'ended':
        return { badge: 'ENDED', color: 'bg-gray-500' };
      case 'upcoming':
        return { badge: 'UPCOMING', color: 'bg-blue-500' };
      default:
        return { badge: 'DRAFT', color: 'bg-yellow-500' };
    }
  };

  const isWinningBid = (bid: any) => {
    return bid.auction.currentBid === bid.amount;
  };

  const formatTimeLeft = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const diff = end - now;
    
    if (diff <= 0) return "Ended";
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h left`;
    return `${hours}h left`;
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
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">My Bids</h1>
          <p className="text-gray-600 mb-8">
            Track your bidding activity and auction participation
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <Link href="/profile" className="text-[#4A5FBF] hover:underline">Profile</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">My Bids</span>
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
                <div className="w-full text-left px-4 py-3 rounded-md bg-[#4A5FBF] text-white">
                  My Bids
                </div>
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
                My Bids ({myBids.length})
              </h2>
              <Link 
                href="/auctions"
                className="bg-orange-500 text-white px-6 py-2 rounded-md hover:bg-orange-600 font-semibold transition-colors"
              >
                Browse Auctions
              </Link>
            </div>

            {/* Bids Grid */}
            {myBids.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myBids.map((bid) => {
                  const statusBadge = getStatusBadge(bid.auction);
                  const isWinning = isWinningBid(bid);
                  
                  return (
                    <div key={bid._id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                      {/* Car Image */}
                      <div className="relative">
                        <img 
                          src={bid.auction.car.images[0] || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&h=200&fit=crop'} 
                          alt={`${bid.auction.car.make} ${bid.auction.car.model}`}
                          className="w-full h-48 object-cover"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&h=200&fit=crop';
                          }}
                        />
                        <span className={`absolute top-4 left-4 ${statusBadge.color} text-white px-3 py-1 rounded text-sm font-medium`}>
                          {statusBadge.badge}
                        </span>
                        {isWinning && (
                          <span className="absolute top-4 right-4 bg-green-500 text-white px-2 py-1 rounded text-xs font-medium">
                            🏆 Winning
                          </span>
                        )}
                        <button 
                          onClick={() => handleAddToWishlist(bid.auction.car._id)}
                          className="absolute bottom-4 right-4 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
                        >
                          ♥
                        </button>
                      </div>

                      {/* Car Details */}
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {bid.auction.car.year} {bid.auction.car.make} {bid.auction.car.model}
                        </h3>
                        
                        <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
                          <span className="capitalize">{bid.auction.car.category}</span>
                          <span>•</span>
                          <span>{formatTimeLeft(bid.auction.endTime)}</span>
                        </div>
                        
                        {/* Bid Info */}
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div>
                            <p className={`text-lg font-bold ${
                              isWinning ? 'text-green-600' : 'text-[#4A5FBF]'
                            }`}>
                              ${bid.auction.currentBid?.toLocaleString() || bid.auction.startingBid.toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-600">Current Bid</p>
                          </div>
                          <div>
                            <p className={`text-lg font-bold ${
                              isWinning ? 'text-green-600' : 'text-orange-600'
                            }`}>
                              ${bid.amount.toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-600">Your Bid</p>
                          </div>
                        </div>

                        {/* Bid Stats */}
                        <div className="flex items-center justify-between mb-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            {isWinning ? (
                              <span className="text-green-600 font-medium">🏆 Leading</span>
                            ) : (
                              <span className="text-orange-600 font-medium">🔄 Outbid</span>
                            )}
                          </div>
                          <div>
                            <span className="font-semibold">{bid.auction.bidsCount}</span>
                            <span className="ml-1">Total Bids</span>
                          </div>
                        </div>

                        {/* Bid Time */}
                        <div className="mb-4 text-xs text-gray-500">
                          Bid placed: {new Date(bid.timestamp).toLocaleDateString()}
                        </div>

                        {/* Action Button */}
                        <div className="space-y-2">
                          <Link
                            href={`/auctions/${bid.auction._id}`}
                            className="w-full bg-[#4A5FBF] text-white py-2 px-4 rounded-md hover:bg-[#3A4FAF] text-center block transition-colors"
                          >
                            {bid.auction.status === 'active' ? 'Place New Bid' : 'View Auction'}
                          </Link>
                          
                          {bid.auction.status === 'active' && (
                            <div className="flex items-center justify-center gap-2 text-sm">
                              <div className={`w-2 h-2 rounded-full animate-pulse ${
                                isWinning ? 'bg-green-500' : 'bg-orange-500'
                              }`}></div>
                              <span className={isWinning ? 'text-green-600' : 'text-orange-600'}>
                                {isWinning ? 'You are winning!' : 'You have been outbid'}
                              </span>
                            </div>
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
                <div className="text-gray-400 text-6xl mb-4">🏁</div>
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No Bids Placed</h3>
                <p className="text-gray-500 mb-6">You haven't placed any bids on auctions yet. Start bidding to see your activity here!</p>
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