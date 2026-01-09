"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../redux/store";
import { fetchAuctions, setCurrentPage, updateAuctionBid } from "../../redux/slices/auctionSlice";
import { useSearchParams } from "next/navigation";
import { wishlistApi } from "../../redux/api/wishlistApi";
import socketService from "../../services/socket";

export default function Auctions() {
  const dispatch = useDispatch<AppDispatch>();
  const searchParams = useSearchParams();
  const { auctions, loading, totalPages, currentPage } = useSelector((state: RootState) => state.auction);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    make: searchParams.get('make') || '',
    model: searchParams.get('model') || '',
    color: '',
    condition: '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    search: searchParams.get('search') || ''
  });

  const [priceRange, setPriceRange] = useState({
    min: parseInt(filters.minPrice) || 0,
    max: parseInt(filters.maxPrice) || 500000
  });

  const [sortBy, setSortBy] = useState("newest");
  const [showFilters, setShowFilters] = useState(false);
  const [wishlistItems, setWishlistItems] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState<{[key: string]: any}>({});
  const [auctionData, setAuctionData] = useState<{[key: string]: any}>({});

  const handleWishlistToggle = async (carId: string) => {
    try {
      if (!carId) return; // Safety check
      
      if (wishlistItems.includes(carId)) {
        await wishlistApi.removeFromWishlist(carId);
        setWishlistItems(prev => prev.filter(id => id !== carId));
      } else {
        await wishlistApi.addToWishlist(carId);
        setWishlistItems(prev => [...prev, carId]);
      }
    } catch (error) {
      console.error('Wishlist error:', error);
    }
  };

  // Fetch auctions on component mount and when filters change
  useEffect(() => {
    const params = {
      page: currentPage,
      limit: 10,
      ...filters,
      minPrice: priceRange.min || undefined,
      maxPrice: priceRange.max || undefined,
      sortBy
    };
    
    // Remove empty values
    Object.keys(params).forEach(key => {
      if (!params[key as keyof typeof params]) {
        delete params[key as keyof typeof params];
      }
    });

    dispatch(fetchAuctions(params));
  }, [dispatch, currentPage, filters, priceRange, sortBy]);

  // Socket connection and real-time updates
  useEffect(() => {
    if (user) {
      const socket = socketService.connect(user.id);
      
      if (socket) {
        // Listen for bid updates
        socketService.on('bidPlaced', (data) => {
          setAuctionData(prev => ({
            ...prev,
            [data.auctionId]: {
              currentBid: data.amount,
              totalBids: data.bidsCount
            }
          }));
          
          dispatch(updateAuctionBid({
            auctionId: data.auctionId,
            newBid: data.amount,
            bidsCount: data.bidsCount
          }));
        });

        // Listen for auction end events
        socketService.on('auctionEnded', (data) => {
          // Refresh auctions to get updated status
          const params = {
            page: currentPage,
            limit: 10,
            ...filters,
            minPrice: priceRange.min || undefined,
            maxPrice: priceRange.max || undefined,
            sortBy
          };
          dispatch(fetchAuctions(params));
        });
      }

      return () => {
        socketService.disconnect();
      };
    }
  }, [user, dispatch, currentPage, filters, priceRange, sortBy]);

  // Timer effect for countdown
  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft: {[key: string]: any} = {};
      
      auctions.forEach(auction => {
        newTimeLeft[auction._id] = formatTimeLeft(auction.endTime);
      });
      
      setTimeLeft(newTimeLeft);
    }, 1000);

    return () => clearInterval(timer);
  }, [auctions]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    dispatch(setCurrentPage(1)); // Reset to first page when filtering
  };

  const handlePriceRangeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setPriceRange(prev => ({ ...prev, max: value }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      make: '',
      model: '',
      color: '',
      condition: '',
      minPrice: '',
      maxPrice: '',
      search: ''
    });
    setPriceRange({ min: 0, max: 500000 });
    dispatch(setCurrentPage(1));
  };

  const handlePageChange = (page: number) => {
    dispatch(setCurrentPage(page));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">Live Auctions</h1>
          <p className="text-gray-600 mb-8">
            Discover amazing cars at unbeatable prices through our live auction platform.
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">Auctions</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Mobile Filter Toggle */}
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="bg-[#4A5FBF] text-white px-4 py-2 rounded-md flex items-center gap-2"
          >
            📊 Filters
            <span className={`transform transition-transform ${showFilters ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>
        </div>

        <div className="flex gap-6">
          {/* Sidebar Filters */}
          <div className={`w-64 bg-white rounded-lg shadow-sm p-6 h-fit ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-[#4A5FBF]">Filter By</h3>
              <button
                onClick={clearFilters}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear All
              </button>
            </div>

              <div className="space-y-5">
              {/* Search */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm">Search</label>
                <input
                  type="text"
                  placeholder="Search cars..."
                  className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] text-sm"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm">Any Car Type</label>
                <select
                  className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] bg-[#4A5FBF] text-white text-sm"
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="">Any Car Type</option>
                  <option value="sedan">Sedan</option>
                  <option value="suv">SUV</option>
                  <option value="hatchback">Hatchback</option>
                  <option value="convertible">Convertible</option>
                  <option value="sports">Sports</option>
                  <option value="truck">Truck</option>
                  <option value="coupe">Coupe</option>
                </select>
              </div>

              {/* Color Filter */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm">Any Color</label>
                <select
                  className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] bg-[#4A5FBF] text-white text-sm"
                  value={filters.color}
                  onChange={(e) => handleFilterChange('color', e.target.value)}
                >
                  <option value="">Any Color</option>
                  <option value="red">Red</option>
                  <option value="blue">Blue</option>
                  <option value="black">Black</option>
                  <option value="white">White</option>
                  <option value="silver">Silver</option>
                  <option value="gray">Gray</option>
                </select>
              </div>

              {/* Make Filter */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm">Any Makes</label>
                <select
                  className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] bg-[#4A5FBF] text-white text-sm"
                  value={filters.make}
                  onChange={(e) => handleFilterChange('make', e.target.value)}
                >
                  <option value="">Any Makes</option>
                  <option value="toyota">Toyota</option>
                  <option value="honda">Honda</option>
                  <option value="bmw">BMW</option>
                  <option value="mercedes">Mercedes</option>
                  <option value="audi">Audi</option>
                  <option value="ford">Ford</option>
                </select>
              </div>

              {/* Model Filter */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm">Any Car Model</label>
                <select
                  className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] bg-[#4A5FBF] text-white text-sm"
                  value={filters.model}
                  onChange={(e) => handleFilterChange('model', e.target.value)}
                >
                  <option value="">Any Car Model</option>
                  <option value="camry">Camry</option>
                  <option value="civic">Civic</option>
                  <option value="x5">X5</option>
                  <option value="c-class">C-Class</option>
                  <option value="a4">A4</option>
                  <option value="mustang">Mustang</option>
                </select>
              </div>

              {/* Style Filter */}
              <div>
                <label className="block text-gray-700 font-medium mb-2 text-sm">Any Style</label>
                <select
                  className="w-full p-2.5 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] bg-[#4A5FBF] text-white text-sm"
                  value={filters.condition}
                  onChange={(e) => handleFilterChange('condition', e.target.value)}
                >
                  <option value="">Any Style</option>
                  <option value="luxury">Luxury</option>
                  <option value="sport">Sport</option>
                  <option value="classic">Classic</option>
                  <option value="modern">Modern</option>
                </select>
              </div>

              {/* Price Range Slider */}
              <div>
                <div className="mb-4">
                  <div className="relative">
                    <input
                      type="range"
                      min="0"
                      max="500000"
                      step="1000"
                      value={priceRange.max}
                      onChange={handlePriceRangeChange}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      style={{
                        background: `linear-gradient(to right, #F59E0B 0%, #F59E0B ${(priceRange.max / 500000) * 100}%, #E5E7EB ${(priceRange.max / 500000) * 100}%, #E5E7EB 100%)`
                      }}
                    />
                    <div className="flex justify-between mt-2">
                      <div className="w-3 h-3 bg-white border-2 border-[#F59E0B] rounded-full"></div>
                      <div className="w-3 h-3 bg-white border-2 border-[#F59E0B] rounded-full"></div>
                    </div>
                  </div>
                </div>
                
                {/* Filter Button */}
                <button className="w-full bg-[#F59E0B] text-white py-3 rounded-md font-semibold hover:bg-[#D97706] transition-colors">
                  Filter
                </button>
                
                <div className="mt-4 text-center">
                  <span className="bg-[#4A5FBF] text-white px-4 py-2 rounded-md text-sm font-medium">
                    Price: ${priceRange.min.toLocaleString()} - ${priceRange.max.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="bg-[#4A5FBF] text-white p-4 rounded-t-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <span>
                Showing {auctions.length > 0 ? ((currentPage - 1) * 10) + 1 : 0}-{Math.min(currentPage * 10, auctions.length)} of {auctions.length} Results
              </span>
              <select 
                className="bg-white text-gray-700 px-3 py-1 rounded"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Sort by Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="ending-soon">Ending Soon</option>
                <option value="most-bids">Most Bids</option>
              </select>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="bg-white p-8 rounded-b-lg shadow-sm text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4A5FBF] mx-auto mb-4"></div>
                <p className="text-gray-600">Loading auctions...</p>
              </div>
            )}

            {/* Auction Items */}
            {!loading && (
              <div className="bg-white rounded-b-lg shadow-sm">
                {auctions.length > 0 ? (
                  <div className="space-y-4 p-6">
                    {auctions.map((auction) => (
                      <div key={auction._id} className="flex items-stretch bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow h-64 relative">
                        {/* Car Image */}
                        <div className="relative flex-shrink-0">
                          {auction.status === 'active' && (
                            <span className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-medium z-10">
                              Trending
                            </span>
                          )}
                          <img 
                            src={auction.car?.images?.[0] || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&h=200&fit=crop'} 
                            alt={`${auction.car?.make || 'Car'} ${auction.car?.model || ''}`}
                            className="w-72 h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=300&h=200&fit=crop';
                            }}
                          />
                        </div>
                        
                        {/* Wishlist Star - Card Top Right */}
                        <button 
                          onClick={() => handleWishlistToggle(auction.car?._id)}
                          className="absolute top-0 right-0 text-gray-400 hover:text-yellow-500 transition-colors z-10 bg-[#EAECF3] rounded-full p-1"
                        >
                          <span className={`text-xl ${wishlistItems.includes(auction.car?._id) ? 'text-yellow-500' : 'text-gray-400'}`}>
                            {wishlistItems.includes(auction.car?._id) ? '★' : '☆'}
                          </span>
                        </button>
                        
                        {/* Car Details */}
                        <div className="flex-1 p-6">
                          <h3 className="text-xl font-bold text-[#4A5FBF] mb-2">
                            {toCamelCase(auction.car?.make || 'Unknown')} {toCamelCase(auction.car?.model || 'Model')}
                          </h3>
                          
                          {/* Orange Divider */}
                          <div className="w-16 h-1 bg-orange-400 mb-3"></div>
                          
                          {/* Star Rating */}
                          <div className="flex items-center mb-3">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span key={star} className="text-yellow-400 text-lg">★</span>
                            ))}
                          </div>
                          
                          <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                            {truncateText(auction.car?.description || `Lorem ipsum dolor sit amet consectetur. Velit amet aenean sed nunc. Malesuada dignissim viverra praesent aenean nulla mattis...`)}
                            {(auction.car?.description || `Lorem ipsum dolor sit amet consectetur. Velit amet aenean sed nunc. Malesuada dignissim viverra praesent aenean nulla mattis...`).length > 80 && (
                              <>
                                ... <Link 
                                  href={`/auctions/${auction._id}`} 
                                  className="text-[#4A5FBF] hover:underline text-xs font-medium"
                                >
                                  View Details
                                </Link>
                              </>
                            )}
                          </p>
                          
                          {(auction.car?.description || `Lorem ipsum dolor sit amet consectetur. Velit amet aenean sed nunc. Malesuada dignissim viverra praesent aenean nulla mattis...`).length <= 80 && (
                            <Link 
                              href={`/auctions/${auction._id}`} 
                              className="text-[#4A5FBF] hover:underline text-xs font-medium"
                            >
                              View Details
                            </Link>
                          )}
                        </div>
                        
                        {/* Bid Information */}
                        <div className="flex-shrink-0 p-6 text-right">
                          {/* Price and Bids */}
                          <div className="flex justify-between items-start mb-6">
                            <div className="text-left">
                              <p className="text-lg font-bold text-gray-800 mb-1">
                                ${(auctionData[auction._id]?.currentBid || auction.currentBid || auction.startingBid).toLocaleString()}
                              </p>
                              <p className="text-xs text-gray-500">Current Bid</p>
                            </div>
                            
                            <div className="text-right ml-8">
                              <p className="text-lg font-bold text-gray-800 mb-1">{auctionData[auction._id]?.totalBids || auction.totalBids || 0}</p>
                              <p className="text-xs text-gray-500">Total Bids</p>
                            </div>
                          </div>
                          
                          {/* Countdown Timer and End Time */}
                          <div className="mb-4">
                            <div className="flex justify-between items-start mb-2">
                              <div className="text-left">
                                <div className="flex items-center gap-1 text-xs text-gray-600 mb-1">
                                  <div className="text-center">
                                    <div className="font-semibold">{timeLeft[auction._id]?.days ?? formatTimeLeft(auction.endTime).days}</div>
                                    <div className="text-xs">Days</div>
                                  </div>
                                  <span className="mx-1">|</span>
                                  <div className="text-center">
                                    <div className="font-semibold">{timeLeft[auction._id]?.hours ?? formatTimeLeft(auction.endTime).hours}</div>
                                    <div className="text-xs">Hours</div>
                                  </div>
                                  <span className="mx-1">|</span>
                                  <div className="text-center">
                                    <div className="font-semibold">{timeLeft[auction._id]?.minutes ?? formatTimeLeft(auction.endTime).minutes}</div>
                                    <div className="text-xs">Mins</div>
                                  </div>
                                  <span className="mx-1">|</span>
                                  <div className="text-center">
                                    <div className="font-semibold">{timeLeft[auction._id]?.seconds ?? formatTimeLeft(auction.endTime).seconds}</div>
                                    <div className="text-xs">Secs</div>
                                  </div>
                                </div>
                                <p className="text-xs text-gray-500">Time Left</p>
                              </div>
                              
                              <div className="text-right ml-8">
                                <p className="text-xs font-medium text-gray-800 mb-1">
                                  {formatEndTime(auction.endTime)}
                                </p>
                                <p className="text-xs text-gray-500">End Time</p>
                              </div>
                            </div>
                          </div>
                          
                          {/* Submit Bid Button */}
                          <Link
                            href={`/auctions/${auction._id}`}
                            className="block w-full bg-white border-2 border-[#4A5FBF] text-[#4A5FBF] px-6 py-2 rounded-md hover:bg-[#4A5FBF] hover:text-white transition-colors text-center font-medium"
                          >
                            Submit A Bid
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-gray-400 text-6xl mb-4">🚗</div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No auctions found</h3>
                    <p className="text-gray-500 mb-4">Try adjusting your filters or search terms</p>
                    <button
                      onClick={clearFilters}
                      className="bg-[#4A5FBF] text-white px-6 py-2 rounded-md hover:bg-[#3A4FAF]"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Pagination */}
            {!loading && auctions.length > 0 && totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 text-gray-700 bg-white border border-gray-300"
                  >
                    ←
                  </button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-2 rounded ${
                          currentPage === page
                            ? 'bg-[#4A5FBF] text-white'
                            : 'hover:bg-gray-100 text-gray-700 bg-white border border-gray-300'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  
                  {totalPages > 5 && (
                    <>
                      <span className="px-2">...</span>
                      <button
                        onClick={() => handlePageChange(totalPages)}
                        className={`px-3 py-2 rounded ${
                          currentPage === totalPages
                            ? 'bg-[#4A5FBF] text-white'
                            : 'hover:bg-gray-100 text-gray-700 bg-white border border-gray-300'
                        }`}
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                  
                  <button
                    onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 text-gray-700 bg-white border border-gray-300"
                  >
                    →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}