"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../redux/store";
import { fetchLiveAuctions, fetchFeaturedAuctions, updateAuctionBid } from "../redux/slices/auctionSlice";
import { fetchFeaturedCars } from "../redux/slices/carSlice";
import socketService from "../services/socket";

export default function Home() {
  const dispatch = useDispatch<AppDispatch>();
  const { liveAuctions, featuredAuctions, loading } = useSelector((state: RootState) => state.auction);
  const { featuredCars } = useSelector((state: RootState) => state.car);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [searchFilters, setSearchFilters] = useState({
    make: "",
    model: "",
    year: "",
    minPrice: "",
    maxPrice: ""
  });

  const [timeLeft, setTimeLeft] = useState<{[key: string]: string}>({});

  useEffect(() => {
    // Fetch initial data
    dispatch(fetchLiveAuctions());
    dispatch(fetchFeaturedAuctions(4));
    dispatch(fetchFeaturedCars(6));

    // Connect to socket
    const socket = socketService.connect(user?.id);
    
    if (socket) {
      // Socket event listeners
      socketService.on('auctionStarted', (auction) => {
        dispatch(fetchLiveAuctions()); // Refresh live auctions
      });

      socketService.on('auctionEnded', (auction) => {
        dispatch(fetchLiveAuctions()); // Refresh live auctions
      });

      socketService.on('bidPlaced', (data) => {
        dispatch(updateAuctionBid({
          auctionId: data.auctionId,
          newBid: data.amount,
          bidsCount: data.bidsCount
        }));
      });
    }

    return () => {
      socketService.disconnect();
    };
  }, [dispatch, user]);

  // Timer effect for countdown
  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft: {[key: string]: string} = {};
      const expiredAuctions: string[] = [];
      
      liveAuctions.forEach(auction => {
        const timeRemaining = formatTimeLeft(auction.endTime);
        newTimeLeft[auction._id] = timeRemaining;
        
        // Check if auction has ended
        if (timeRemaining === "Ended") {
          expiredAuctions.push(auction._id);
        }
      });
      
      setTimeLeft(newTimeLeft);
      
      // Remove expired auctions from live auctions
      if (expiredAuctions.length > 0) {
        dispatch(fetchLiveAuctions()); // Refresh live auctions to remove ended ones
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [liveAuctions, dispatch]);

  const handleSearch = () => {
    const params = new URLSearchParams();
    Object.entries(searchFilters).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    window.location.href = `/auctions?${params.toString()}`;
  };

  const formatTimeLeft = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const diff = end - now;
    
    if (diff <= 0) return "Ended";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours.toString().padStart(2, '0')} : ${minutes.toString().padStart(2, '0')} : ${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section 
        className="relative h-[600px] bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        }}
      >
        <div className="absolute inset-0 flex items-center">
          <div className="max-w-7xl mx-auto px-4 w-full">
            <div className="max-w-2xl text-white">
              <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-md inline-block mb-6">
                WELCOME TO AUCTION
              </div>
              <h1 className="text-5xl font-bold mb-6 leading-tight">
                Find Your<br />
                Dream Car
              </h1>
              <p className="text-lg mb-8 text-gray-200">
                Discover amazing cars at unbeatable prices through our live auction platform.
              </p>
              
              {/* Search Form */}
              <div className="bg-white rounded-lg p-6 flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-gray-700 text-sm mb-2">Make</label>
                  <select 
                    className="w-full p-3 border border-gray-300 rounded-md text-gray-700"
                    value={searchFilters.make}
                    onChange={(e) => setSearchFilters({...searchFilters, make: e.target.value})}
                  >
                    <option value="">Select Make</option>
                    <option value="audi">Audi</option>
                    <option value="bmw">BMW</option>
                    <option value="mercedes">Mercedes</option>
                    <option value="toyota">Toyota</option>
                    <option value="honda">Honda</option>
                    <option value="ford">Ford</option>
                  </select>
                </div>
                
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-gray-700 text-sm mb-2">Model</label>
                  <input
                    type="text"
                    placeholder="Enter model"
                    className="w-full p-3 border border-gray-300 rounded-md text-gray-700"
                    value={searchFilters.model}
                    onChange={(e) => setSearchFilters({...searchFilters, model: e.target.value})}
                  />
                </div>
                
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-gray-700 text-sm mb-2">Year</label>
                  <select 
                    className="w-full p-3 border border-gray-300 rounded-md text-gray-700"
                    value={searchFilters.year}
                    onChange={(e) => setSearchFilters({...searchFilters, year: e.target.value})}
                  >
                    <option value="">Select Year</option>
                    {Array.from({length: 10}, (_, i) => new Date().getFullYear() - i).map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-gray-700 text-sm mb-2">Max Price</label>
                  <select 
                    className="w-full p-3 border border-gray-300 rounded-md text-gray-700"
                    value={searchFilters.maxPrice}
                    onChange={(e) => setSearchFilters({...searchFilters, maxPrice: e.target.value})}
                  >
                    <option value="">Max Price</option>
                    <option value="10000">$10,000</option>
                    <option value="25000">$25,000</option>
                    <option value="50000">$50,000</option>
                    <option value="100000">$100,000</option>
                  </select>
                </div>
                
                <button 
                  onClick={handleSearch}
                  className="bg-[#4A5FBF] text-white px-8 py-3 rounded-md hover:bg-[#3A4FAF] flex items-center gap-2"
                >
                  🔍 Search
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Auction Section */}
      <section className="bg-[#4A5FBF] py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">Live Auction</h2>
            <div className="w-16 h-1 bg-orange-400 mx-auto mb-8"></div>
          </div>
          
          {/* Auction Tabs */}
          <div className="flex justify-center mb-8">
            <div className="bg-[#3A4FAF] rounded-lg p-1">
              <button className="bg-orange-400 text-white px-6 py-2 rounded-md">
                Live Auction ({liveAuctions.filter(auction => formatTimeLeft(auction.endTime) !== "Ended").length})
              </button>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="text-center text-white">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
              <p className="mt-4">Loading auctions...</p>
            </div>
          )}

          {/* Auction Cards */}
          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {liveAuctions.filter(auction => {
                const timeRemaining = formatTimeLeft(auction.endTime);
                return timeRemaining !== "Ended";
              }).length > 0 ? (
                liveAuctions.filter(auction => {
                  const timeRemaining = formatTimeLeft(auction.endTime);
                  return timeRemaining !== "Ended";
                }).map((auction) => (
                  <div key={auction._id} className="bg-white rounded-lg overflow-hidden shadow-lg">
                    <div className="relative">
                      {auction.featured && (
                        <span className="absolute top-3 left-3 bg-red-500 text-white px-2 py-1 rounded text-xs">
                          Featured
                        </span>
                      )}
                      <button className="absolute top-3 right-3 text-gray-400 hover:text-red-500">
                        ⭐
                      </button>
                      <img 
                        src={auction.car.images[0] || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&h=200&fit=crop'} 
                        alt={auction.car.make + ' ' + auction.car.model}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&h=200&fit=crop';
                        }}
                      />
                    </div>
                    
                    <div className="p-4">
                      <h3 className="font-bold text-lg mb-2 text-black">
                        {auction.car.year} {auction.car.make} {auction.car.model}
                      </h3>
                      
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <p className="text-2xl font-bold text-[#4A5FBF]">
                            ${auction.currentBid?.toLocaleString() || auction.startingBid.toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-600">Current Bid</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-black">{timeLeft[auction._id] || formatTimeLeft(auction.endTime)}</p>
                          <p className="text-sm text-gray-600">{auction.totalBids || 0} Bids</p>
                        </div>
                      </div>
                      
                      <Link 
                        href={`/auctions/${auction._id}`}
                        className="w-full bg-[#4A5FBF] text-white py-2 px-4 rounded hover:bg-[#3A4FAF] text-center block"
                      >
                        Submit A Bid
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full text-center text-white">
                  <p className="text-xl">No live auctions at the moment</p>
                  <Link href="/auctions" className="text-orange-400 hover:underline mt-2 inline-block">
                    View All Auctions
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* View All Button */}
          {liveAuctions.filter(auction => formatTimeLeft(auction.endTime) !== "Ended").length > 0 && (
            <div className="text-center mt-8">
              <Link 
                href="/auctions"
                className="bg-orange-400 text-white px-8 py-3 rounded-md hover:bg-orange-500 inline-block"
              >
                View All Auctions
              </Link>
            </div>
          )}
        </div>
      </section>

    </div>
  );
}