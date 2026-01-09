"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/store";
import { fetchWishlist, removeFromWishlist, removeFromWishlistSocket } from "../../../redux/slices/wishlistSlice";
import { auctionApi } from "../../../redux/api/auctionApi";
import socketService from "../../../services/socket";

export default function WishlistPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { items: wishlistItems, loading } = useSelector((state: RootState) => state.wishlist);
  const { user } = useSelector((state: RootState) => state.auth);
  const [auctionData, setAuctionData] = useState<{[key: string]: any}>({});

  const truncateText = (text: string, maxLength: number = 80) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim();
  };

  const toCamelCase = (str: string) => {
    return str.toLowerCase().replace(/(?:^|\s)\w/g, (match) => match.toUpperCase());
  };

  const formatTimeLeft = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const diff = end - now;
    
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, ended: true };
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return { days, hours, minutes, seconds, ended: false };
  };

  const formatEndTime = (endTime: string) => {
    const date = new Date(endTime);
    return date.toLocaleString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  // Fetch auction data for each car in wishlist
  useEffect(() => {
    const fetchAuctionData = async () => {
      const auctionPromises = wishlistItems.map(async (item) => {
        const car = item.car || item;
        try {
          const response = await auctionApi.getAuctionByCarId(car._id);
          return { carId: car._id, auction: response.data };
        } catch (error) {
          return { carId: car._id, auction: null };
        }
      });
      
      const results = await Promise.all(auctionPromises);
      const auctionMap = results.reduce((acc, { carId, auction }) => {
        acc[carId] = auction;
        return acc;
      }, {});
      
      setAuctionData(auctionMap);
    };

    if (wishlistItems.length > 0) {
      fetchAuctionData();
    }
  }, [wishlistItems]);

  const handleRemoveFromWishlist = async (carId: string) => {
    try {
      // Emit socket event for real-time update
      if (user?._id) {
        socketService.emitWishlistRemove(carId, user._id);
      }
      
      // Also call API to persist the change
      await dispatch(removeFromWishlist(carId)).unwrap();
    } catch (error: any) {
      alert(error.message || 'Failed to remove from wishlist');
    }
  };

  // Socket listener for real-time wishlist updates
  useEffect(() => {
    if (user?._id) {
      socketService.connect(user._id);
      
      socketService.onWishlistUpdate((data) => {
        if (data.action === 'remove' && data.userId === user._id) {
          dispatch(removeFromWishlistSocket(data.carId));
        }
      });
    }

    return () => {
      socketService.off('wishlistUpdate');
    };
  }, [user, dispatch]);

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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {wishlistItems.map((item) => {
                  const car = item.car || item;
                  const auction = auctionData[car._id];
                  
                  // Use real auction data if available, otherwise use mock data
                  const auctionInfo = auction ? {
                    currentBid: auction.currentBid || auction.startingBid || 50000,
                    totalBids: auction.totalBids || 0,
                    endTime: auction.endTime || '2026-01-10T13:30:00.000Z'
                  } : {
                    currentBid: car.price || 50000,
                    totalBids: 0,
                    endTime: '2026-01-10T13:30:00.000Z'
                  };
                  
                  return (
                    <div key={item._id || car._id} className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow relative w-full">
                      {/* Wishlist Star - Card Top Right */}
                      <button 
                        onClick={() => handleRemoveFromWishlist(car._id)}
                        className="absolute top-2 right-2 text-yellow-500 hover:text-red-500 transition-colors z-10 bg-[#EAECF3] rounded-full p-1"
                      >
                        <span className="text-xl">★</span>
                      </button>
                      
                      
                      {/* Car Title - Left Aligned */}
                      <div className="text-left p-4 pb-2">
                        <h3 className="text-lg font-bold text-[#4A5FBF]">
                          {toCamelCase(car.make || 'Unknown')} {toCamelCase(car.model || 'Model')}
                        </h3>
                        
                        {/* Orange Divider */}
                        <div className="w-16 h-1 bg-orange-400 mx-auto mt-2"></div>
                      </div>
                      
                      {/* Car Image */}
                      <div className="px-4">
                        <img 
                          src={car.images?.[0] || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400&h=250&fit=crop'} 
                          alt={`${car.make} ${car.model}`}
                          className="w-full h-48 object-cover rounded-lg"
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=400&h=250&fit=crop';
                          }}
                        />
                      </div>
                      
                      {/* Card Content */}
                      <div className="p-4">
                        {/* Star Rating */}
                        <div className="flex items-center mb-3">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span key={star} className="text-yellow-400 text-lg">★</span>
                          ))}
                        </div>
                        
                        {/* Description */}
                        <p className="text-gray-600 text-sm mb-4 leading-relaxed text-left">
                          {truncateText(car.description || `Lorem ipsum dolor sit amet consectetur. Velit amet aenean sed nunc. Malesuada dignissim viverra praesent aenean nulla mattis...`)}
                          {(car.description || `Lorem ipsum dolor sit amet consectetur. Velit amet aenean sed nunc. Malesuada dignissim viverra praesent aenean nulla mattis...`).length > 80 && (
                            <>
                              ... <Link 
                                href={`/auctions?search=${car.make} ${car.model}`} 
                                className="text-[#4A5FBF] hover:underline text-xs font-medium"
                              >
                                View Details
                              </Link>
                            </>
                          )}
                        </p>
                        
                        {(car.description || `Lorem ipsum dolor sit amet consectetur. Velit amet aenean sed nunc. Malesuada dignissim viverra praesent aenean nulla mattis...`).length <= 80 && (
                          <div className="text-center">
                            <Link 
                              href={`/auctions?search=${car.make} ${car.model}`} 
                              className="text-[#4A5FBF] hover:underline text-xs font-medium"
                            >
                              View Details
                            </Link>
                          </div>
                        )}
                        
                        {/* Bid Info Section */}
                        <div className="flex justify-between items-center mb-4 pt-4 border-t border-gray-100">
                          {/* Left Side - Current Bid */}
                          <div className="text-center">
                            <p className="text-lg font-bold text-gray-800 mb-1">
                              ${auctionInfo.currentBid.toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-500">Current Bid</p>
                          </div>
                          
                          {/* Right Side - Total Bids */}
                          <div className="text-center">
                            <p className="text-lg font-bold text-gray-800 mb-1">{auctionInfo.totalBids}</p>
                            <p className="text-xs text-gray-500">Total Bids</p>
                          </div>
                        </div>
                        
                        {/* Time Section */}
                        <div className="flex justify-between items-center mb-4">
                          {/* Left Side - Time Left */}
                          <div className="text-center">
                            <div className="flex items-center gap-1 text-xs text-gray-600 mb-1 justify-center">
                              <div className="text-center">
                                <div className="font-semibold">{formatTimeLeft(auctionInfo.endTime).days}</div>
                                <div className="text-xs">Days</div>
                              </div>
                              <span className="mx-1">|</span>
                              <div className="text-center">
                                <div className="font-semibold">{formatTimeLeft(auctionInfo.endTime).hours}</div>
                                <div className="text-xs">Hours</div>
                              </div>
                              <span className="mx-1">|</span>
                              <div className="text-center">
                                <div className="font-semibold">{formatTimeLeft(auctionInfo.endTime).minutes}</div>
                                <div className="text-xs">Mins</div>
                              </div>
                              <span className="mx-1">|</span>
                              <div className="text-center">
                                <div className="font-semibold">{formatTimeLeft(auctionInfo.endTime).seconds}</div>
                                <div className="text-xs">Secs</div>
                              </div>
                            </div>
                            <p className="text-xs text-gray-500">Time Left</p>
                          </div>
                          
                          {/* Right Side - End Time */}
                          <div className="text-center">
                            <p className="text-xs font-medium text-gray-800 mb-1">
                              {formatEndTime(auctionInfo.endTime)}
                            </p>
                            <p className="text-xs text-gray-500">End Time</p>
                          </div>
                        </div>
                        
                        {/* Submit Bid Button */}
                        <Link
                          href={auction ? `/auctions/${auction._id}` : `/auctions/${car._id}`}
                          className="block w-full bg-white border-2 border-[#4A5FBF] text-[#4A5FBF] px-4 py-2 rounded-md hover:bg-[#4A5FBF] hover:text-white transition-colors text-center font-medium"
                        >
                          Submit A Bid
                        </Link>
                      </div>
                    </div>
                  );
                })}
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