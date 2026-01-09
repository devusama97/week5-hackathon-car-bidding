"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/store";
import { fetchAuctionById, updateAuctionBid } from "../../../redux/slices/auctionSlice";
import socketService from "../../../services/socket";
import Toast from "../../../components/common/Toast";

export default function AuctionDetailPage() {
  const params = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const { currentAuction, loading } = useSelector((state: RootState) => state.auction);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [bidAmount, setBidAmount] = useState(0);
  const [topBidders, setTopBidders] = useState([]);
  
  // Debug topBidders state changes
  useEffect(() => {
    console.log('topBidders state changed:', topBidders);
  }, [topBidders]);
  const [timeLeft, setTimeLeft] = useState("");
  const [bidHistory, setBidHistory] = useState([]);
  const [totalBids, setTotalBids] = useState(0);
  const [currentHighestBid, setCurrentHighestBid] = useState(0);
  const [sliderValue, setSliderValue] = useState(50);
  const [isWinner, setIsWinner] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');

  // Fetch functions
  const fetchBidHistory = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bids/auction/${currentAuction?._id}`);
      if (response.ok) {
        const data = await response.json();
        
        // Handle response format
        let bids = [];
        if (data.success && data.data) {
          bids = data.data;
        } else if (Array.isArray(data)) {
          bids = data;
        }
        
        setBidHistory(bids);
        setTotalBids(bids.length);
      }
    } catch (error) {
      console.error('Error fetching bid history:', error);
    }
  };

  const fetchTopBidders = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bids/auction/${currentAuction?._id}/top-bidders`);
      if (response.ok) {
        const data = await response.json();
        console.log('Top bidders fetched:', data);
        
        // Handle different response formats
        let bidders = [];
        if (data.success && data.data) {
          bidders = data.data;
        } else if (Array.isArray(data)) {
          bidders = data;
        }
        
        console.log('Setting topBidders state to:', bidders);
        setTopBidders(bidders);
      } else {
        console.error('Failed to fetch top bidders:', response.status);
      }
    } catch (error) {
      console.error('Error fetching top bidders:', error);
    }
  };

  useEffect(() => {
    if (params.id) {
      dispatch(fetchAuctionById(params.id as string));
    }
  }, [params.id, dispatch]);

  useEffect(() => {
    if (currentAuction) {
      setBidAmount(currentAuction.currentBid ? currentAuction.currentBid + 100 : currentAuction.startingBid + 100);
      setTotalBids(currentAuction.totalBids || 0);
      setCurrentHighestBid(currentAuction.currentBid || currentAuction.startingBid);
      
      // Check if current user is the winner
      if (currentAuction.status === 'ended' && currentAuction.winner === user?._id) {
        setIsWinner(true);
      }
      
      console.log('Initial auction data:', {
        totalBids: currentAuction.totalBids,
        currentBid: currentAuction.currentBid,
        startingBid: currentAuction.startingBid,
        winner: currentAuction.winner,
        status: currentAuction.status
      });
      
      // Connect to socket for real-time updates
      const socket = socketService.connect(user?.id);
      if (socket) {
        socketService.joinAuction(currentAuction._id);
        
        // Listen for new bids - only update counts, not lists
        socketService.on('newBid', (data) => {
          console.log('New bid received:', data);
          if (data.auctionId === currentAuction._id) {
            setCurrentHighestBid(data.bid.amount);
            // Update total bids from socket data if available
            if (data.bid.totalBids) {
              setTotalBids(data.bid.totalBids);
            } else {
              setTotalBids(prev => prev + 1);
            }
            // Refresh lists after a delay
            setTimeout(() => {
              fetchTopBidders();
              fetchBidHistory();
            }, 500);
          }
        });

        // Listen for bid updates (general broadcast)
        socketService.on('bidUpdate', (data) => {
          console.log('Bid update received:', data);
          if (data.auctionId === currentAuction._id) {
            setCurrentHighestBid(data.bid.amount);
            // Update total bids from socket data if available
            if (data.bid.totalBids) {
              setTotalBids(data.bid.totalBids);
            } else {
              setTotalBids(prev => prev + 1);
            }
          }
        });

        socketService.on('bidPlaced', (data) => {
          console.log('Bid placed event received:', data);
          if (data.auctionId === currentAuction._id) {
            // Update total bids count
            setTotalBids(data.bidsCount);
            
            // Update current highest bid
            setCurrentHighestBid(data.amount);
            
            // Update bid history
            setBidHistory(prev => [{
              userName: data.userName,
              amount: data.amount,
              timestamp: data.timestamp
            }, ...prev]);
            
            // Update current auction bid in Redux
            dispatch(updateAuctionBid({
              auctionId: data.auctionId,
              newBid: data.amount,
              bidsCount: data.bidsCount
            }));
          }
        });

        socketService.on('topBidders', (data) => {
          console.log('Top bidders updated:', data);
          // Handle both formats: direct array or object with topBidders property
          const bidders = Array.isArray(data) ? data : (data.topBidders || []);
          setTopBidders(bidders);
        });

        socketService.on('auctionEnded', (data) => {
          if (data.auctionId === currentAuction._id) {
            // Check if current user won
            if (data.winner === user?._id) {
              setIsWinner(true);
            }
          }
        });

        // Fetch initial data
        fetchBidHistory();
        fetchTopBidders();
      }

      return () => {
        if (socket) {
          socketService.leaveAuction(currentAuction._id);
          socketService.off('newBid');
          socketService.off('bidUpdate');
          socketService.off('bidPlaced');
        }
      };
    }
  }, [currentAuction, user, dispatch]);

  // Timer effect
  useEffect(() => {
    if (currentAuction) {
      const timer = setInterval(() => {
        setTimeLeft(formatTimeLeft(currentAuction.endTime));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [currentAuction]);

  const formatTimeLeft = (endTime: string) => {
    const end = new Date(endTime).getTime();
    const now = new Date().getTime();
    const diff = end - now;
    
    if (diff <= 0) return "Ended";
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleBidSubmit = async () => {
    if (!user) {
      setToastMessage('Please login to place a bid');
      setToastType('error');
      setShowToast(true);
      return;
    }

    if (!currentAuction) return;

    // Check if user is trying to bid on their own car
    if (currentAuction.car.owner === user._id) {
      setToastMessage('You cannot bid on your own car');
      setToastType('error');
      setShowToast(true);
      return;
    }

    if (bidAmount <= currentHighestBid) {
      setToastMessage('Bid amount must be higher than current bid');
      setToastType('error');
      setShowToast(true);
      return;
    }

    try {
      console.log('Placing bid:', {
        auctionId: currentAuction._id,
        amount: bidAmount,
        userId: user._id
      });
      
      // Make API call to place bid
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/bids`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          auction: currentAuction._id,
          amount: bidAmount
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to place bid');
      }

      const bidData = await response.json();
      console.log('Bid placed successfully:', bidData);
      
      // Update local state immediately
      setCurrentHighestBid(bidAmount);
      setTotalBids(prev => prev + 1);
      setBidHistory(prev => {
        const currentHistory = Array.isArray(prev) ? prev : [];
        return [{
          bidder: { name: user.name, email: user.email },
          amount: bidAmount,
          createdAt: new Date().toISOString()
        }, ...currentHistory];
      });
      
      setToastMessage('Bid placed successfully!');
      setToastType('success');
      setShowToast(true);
      setBidAmount(bidAmount + 100); // Increment for next bid
      
      // Refresh data after successful bid - delayed to ensure backend is updated
      setTimeout(() => {
        fetchBidHistory();
        fetchTopBidders();
      }, 1000); // Increased delay
      
    } catch (error) {
      console.error('Error placing bid:', error);
      setToastMessage(error.message || 'Failed to place bid');
      setToastType('error');
      setShowToast(true);
    }
  };

  const handlePayment = async () => {
    if (!user || !isWinner) return;
    
    setPaymentProcessing(true);
    
    try {
      // Create order first
      const orderResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          auctionId: currentAuction._id,
          amount: currentHighestBid,
          paymentMethod: 'credit_card',
          shippingAddress: {
            street: '123 Main St',
            city: 'New York',
            state: 'NY',
            zipCode: '10001',
            country: 'USA'
          }
        })
      });

      if (!orderResponse.ok) {
        throw new Error('Failed to create order');
      }

      const orderData = await orderResponse.json();
      const orderId = orderData.data?._id || orderData._id;

      // Process payment
      const paymentResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/${orderId}/payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          transactionId: `TXN_${Date.now()}`
        })
      });

      if (!paymentResponse.ok) {
        throw new Error('Payment failed');
      }

      // Show success toast
      setToastMessage('Payment successful! 🎉');
      setShowToast(true);
      
      // Hide toast after 3 seconds
      setTimeout(() => {
        setShowToast(false);
      }, 3000);
      
    } catch (error) {
      console.error('Payment error:', error);
      setToastMessage('Payment failed. Please try again.');
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
      }, 3000);
    } finally {
      setPaymentProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!currentAuction) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-gray-600">Auction not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-blue-100 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            {currentAuction.car.make} {currentAuction.car.model}
          </h1>
          <p className="text-gray-600 mb-6">
            {currentAuction.description || 'Lorem ipsum dolor sit amet consectetur. At in pretium semper vitae eu eu mus.'}
          </p>
          <div className="text-gray-600">
            <span>Home</span> <span className="mx-2">&gt;</span> <span>Auction Detail</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Car Header with Blue Background */}
        <div className="bg-[#4A5FBF] text-white p-4 rounded-t-lg flex justify-between items-center">
          <h2 className="text-xl font-semibold">
            {currentAuction.car.make} {currentAuction.car.model}
          </h2>
          <button className="text-white hover:text-yellow-300">
            ⭐
          </button>
        </div>

        <div className="bg-white rounded-b-lg shadow-lg overflow-hidden">
          <div className="p-6">
            {/* Images Section */}
            <div className="flex gap-4 mb-6">
              {/* Main Large Image */}
              <div className="w-3/5 relative">
                <span className="absolute top-4 left-4 bg-red-500 text-white px-2 py-1 rounded text-sm z-10">
                  LIVE
                </span>
                <img
                  src={currentAuction.car.images[0] || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=400&fit=crop'}
                  alt={`${currentAuction.car.make} ${currentAuction.car.model}`}
                  className="w-full h-[450px] object-cover rounded-lg"
                />
              </div>
              
              {/* Right Side Small Images Grid */}
              <div className="w-2/5">
                <div className="grid grid-cols-2 gap-2">
                  {currentAuction.car.images?.slice(0, 6).map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`View ${index + 1}`}
                      className="w-full h-32 object-cover rounded cursor-pointer hover:opacity-80"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Horizontal Auction Details */}
            <div className="bg-[#F1F2FF] p-6 rounded-lg mb-6">
              <div className="flex justify-between items-center">
                {/* Time Left */}
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-800 mb-1">
                    {timeLeft !== "Ended" ? (
                      <>
                        <span className="text-lg">{timeLeft.split(':')[0]}</span>
                        <span className="text-sm text-gray-600 mx-1">Days</span>
                        <span className="text-lg">{timeLeft.split(':')[1]}</span>
                        <span className="text-sm text-gray-600 mx-1">Hours</span>
                        <span className="text-lg">{timeLeft.split(':')[2]}</span>
                        <span className="text-sm text-gray-600 mx-1">Mins</span>
                        <span className="text-lg">{timeLeft.split(':')[3] || '00'}</span>
                        <span className="text-sm text-gray-600">Secs</span>
                      </>
                    ) : (
                      "Ended"
                    )}
                  </div>
                  <div className="text-sm text-gray-600">Time Left</div>
                </div>

                {/* Current Bid */}
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-1">
                    ${currentHighestBid.toLocaleString()}.99
                  </div>
                  <div className="text-sm text-gray-600">Current Bid</div>
                </div>

                {/* End Time */}
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-800 mb-1">
                    {new Date(currentAuction.endTime).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                    })} {new Date(currentAuction.endTime).toLocaleDateString('en-US', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </div>
                  <div className="text-sm text-gray-600">End Time</div>
                </div>

                {/* Min Increment */}
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-800 mb-1">100</div>
                  <div className="text-sm text-gray-600">Min. Increment</div>
                </div>

                {/* Total Bids */}
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-800 mb-1">
                    {totalBids || currentAuction.totalBids || 0}
                  </div>
                  <div className="text-sm text-gray-600">Total Bids</div>
                </div>

                {/* Lot Number */}
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-800 mb-1">
                    {currentAuction._id.slice(-6).toUpperCase()}
                  </div>
                  <div className="text-sm text-gray-600">Lot No.</div>
                </div>

                {/* Odometer */}
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-800 mb-1">
                    {currentAuction.car.mileage.toLocaleString()} K.M
                  </div>
                  <div className="text-sm text-gray-600">Odometer</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-black border-b-2 border-yellow-400 pb-2 inline-block">
            Description
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <p className="text-gray-700 leading-relaxed mb-4">
                {currentAuction.description || 'Lorem ipsum dolor sit amet consectetur. Duis ac sodales vulputate dolor volutpat ac. Turpis ut risque eu adipiscing nunc mauris gravida. Ut sed feugiat id dui elementum bibendum. Ut sapien mauris elementum bibendum elementum.'}
              </p>
              <p className="text-gray-700 leading-relaxed">
                Sed ut turpis nulla leo amet arcu. Consequat viverra erat pellentesque ut non placerat placerat amet vitae. Lobortis velit venenatis blandit pellentesque viverra augue dolor orci. Odio leo in et in. Ac purus morbi ac vulputate amet. Ut mauris leo venenatis aliquet a fringilla risus varius pellentesque.
              </p>
            </div>
            
            {/* Bidding Section */}
            <div className="space-y-6">
              <div className="p-6 bg-gray-50 rounded-lg">
                {/* Bid Starts From and Current Bid */}
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div>
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      ${currentHighestBid.toLocaleString()}
                    </div>
                    <div className="text-gray-500">Bid Starts From</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      ${currentHighestBid.toLocaleString()}
                    </div>
                    <div className="text-gray-500">Current Bid</div>
                  </div>
                </div>

                {/* Interactive Progress Bar Slider */}
                <div className="mb-6">
                  <div className="relative">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={sliderValue}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        setSliderValue(value);
                        // Calculate bid amount based on slider position
                        const minBid = currentHighestBid + 100;
                        const maxBid = currentHighestBid + 10000; // Max range
                        const calculatedBid = minBid + ((maxBid - minBid) * value / 100);
                        setBidAmount(Math.round(calculatedBid / 100) * 100); // Round to nearest 100
                      }}
                      className="w-full h-3 bg-gray-200 rounded-full appearance-none cursor-pointer slider"
                      style={{
                        background: `linear-gradient(to right, #4A5FBF 0%, #4A5FBF ${sliderValue}%, #e5e7eb ${sliderValue}%, #e5e7eb 100%)`
                      }}
                    />
                    <div 
                      className="absolute top-1/2 transform -translate-y-1/2 -translate-x-1/2 pointer-events-none"
                      style={{left: `${sliderValue}%`}}
                    >
                      <div className="w-8 h-8 flex items-center justify-center">
                        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="11" cy="11" r="10.5" fill="white" stroke="#F9C146"/>
                          <g clipPath="url(#clip0_1_7667)">
                            <path d="M7.4375 9.15625C6.10156 9.71875 5.84375 9.78906 5.58594 9.48438C5.28125 9.10938 3.5 9.01562 3.5 9.39062C3.5 9.50781 3.6875 9.97656 3.89844 10.4219C4.25 11.1953 4.25 11.2891 3.89844 11.6875C3.40625 12.2266 3.38281 13.0469 3.875 13.2344C4.36719 13.4219 4.67188 13.2109 4.67188 12.6719C4.67188 12.1328 5.96094 11.0312 6.57031 11.0312C7.46094 11.0312 8.375 11.7109 8.65625 12.5547L8.9375 13.3984L10.9531 13.3281L12.9688 13.2578L13.1563 12.5078C13.3672 11.7109 14.3047 11.0312 15.1953 11.0312C15.8281 11.0312 17.0938 12.1562 17.0938 12.7188C17.0938 13.3516 17.7266 13.1875 18.1953 12.3906C18.5469 11.8281 18.5469 11.7344 18.1953 11.1719C17.5391 10.2109 16.7422 9.8125 15.0313 9.67188C13.8828 9.57812 13.2734 9.41406 12.7344 8.99219C11.6563 8.19531 9.52344 8.24219 7.4375 9.15625Z" fill="#2E3D83"/>
                            <path d="M5.7736 12.1562C4.92985 13.0703 5.51578 14.5469 6.68766 14.5469C7.36735 14.5469 8.18766 13.7734 8.18766 13.1406C8.18766 12.5078 7.36735 11.7344 6.7111 11.7344C6.40641 11.7344 5.98453 11.9219 5.7736 12.1562ZM7.20328 13.0703C7.32047 13.4688 6.59391 13.75 6.26578 13.4219C6.12516 13.2812 6.10172 13.0703 6.19547 12.9062C6.40641 12.5781 7.06266 12.6953 7.20328 13.0703Z" fill="#2E3D83"/>
                            <path d="M14.2092 12.0158C13.5529 12.5314 13.4592 13.4924 14.0217 14.0549C14.9826 15.0158 16.3889 14.4768 16.3889 13.1643C16.3889 12.0158 15.1233 11.3361 14.2092 12.0158ZM15.6389 13.0705C15.7561 13.4689 15.0295 13.7502 14.7014 13.4221C14.5608 13.2814 14.5373 13.0705 14.6311 12.9064C14.842 12.5783 15.4983 12.6955 15.6389 13.0705Z" fill="#2E3D83"/>
                          </g>
                          <defs>
                            <clipPath id="clip0_1_7667">
                              <rect width="15" height="15" fill="white" transform="translate(3.5 4)"/>
                            </clipPath>
                          </defs>
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
                
                <style jsx>{`
                  .slider::-webkit-slider-thumb {
                    appearance: none;
                    width: 0;
                    height: 0;
                    background: transparent;
                  }
                  .slider::-moz-range-thumb {
                    width: 0;
                    height: 0;
                    background: transparent;
                    border: none;
                  }
                `}</style>

                {/* Bid Placed Count */}
                <div className="mb-6">
                  <div className="text-4xl font-bold text-blue-600 mb-2">
                    {totalBids || currentAuction.totalBids || 0}
                  </div>
                  <div className="text-gray-500">Bid Placed</div>
                </div>

                {/* Bid Amount Input */}
                <div className="flex items-center gap-3 mb-6">
                  <button 
                    onClick={() => setBidAmount(Math.max(currentHighestBid + 100, bidAmount - 100))}
                    className="w-12 h-12 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 text-xl font-bold text-gray-600"
                  >
                    −
                  </button>
                  <div className="flex-1 relative">
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(Number(e.target.value))}
                      className="w-full h-12 px-4 text-center text-xl font-semibold border-2 border-orange-400 rounded-lg text-black bg-white focus:outline-none focus:border-orange-500"
                      min={currentHighestBid + 100}
                    />
                    <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-xl font-semibold text-gray-600">$</span>
                  </div>
                  <button 
                    onClick={() => setBidAmount(bidAmount + 100)}
                    className="w-12 h-12 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 text-xl font-bold text-gray-600"
                  >
                    +
                  </button>
                </div>
                
                {/* Submit Bid Button */}
                {isWinner && timeLeft === "Ended" ? (
                  <button
                    onClick={handlePayment}
                    disabled={paymentProcessing}
                    className="w-full bg-green-600 text-white py-4 px-6 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold text-lg flex items-center justify-center gap-2"
                  >
                    {paymentProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        💳 Make Payment
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleBidSubmit}
                    disabled={!user || currentAuction.car.owner === user?._id || timeLeft === "Ended"}
                    className="w-full bg-[#4A5FBF] text-white py-4 px-6 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold text-lg"
                  >
                    {!user ? 'Login to Bid' : 
                     currentAuction.car.owner === user?._id ? 'Cannot Bid on Own Car' :
                     timeLeft === "Ended" ? 'Auction Ended' : 'Submit A Bid'}
                  </button>
                )}
              </div>

              {/* Bidders List */}
              <div className="bg-[#4A5FBF] text-white rounded-lg">
                <div className="p-4 border-b border-blue-400">
                  <h3 className="font-semibold">Bidders List</h3>
                </div>
                <div className="p-4 space-y-2">
                  {bidHistory && bidHistory.length > 0 ? (
                    bidHistory.slice(0, 5).map((bid: any, index) => (
                      <div key={bid._id || index} className="flex justify-between items-center">
                        <span className="text-sm">
                          {bid.bidder?.name || `User ${index + 1}`}
                        </span>
                        <span className="font-semibold">${bid.amount?.toLocaleString() || '0'}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-sm opacity-75">No bids yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Bidder Section */}
        <div className="mt-8 bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-[#4A5FBF] text-white p-4">
            <h3 className="text-xl font-semibold">Top Bidder</h3>
          </div>
          <div className="p-6">
            {topBidders && topBidders.length > 0 ? (
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-gray-600">
                    {topBidders[0]?.bidder?.name?.charAt(0) || 'U'}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Full Name</span>
                      <div className="font-medium text-black">
                        {topBidders[0]?.bidder?.name || 'Unknown User'}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Email</span>
                      <div className="font-medium text-black">
                        {topBidders[0]?.bidder?.email || 'No email'}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Highest Bid</span>
                      <div className="font-medium text-black">
                        ${topBidders[0]?.maxBid?.toLocaleString() || '0'}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Total Bids</span>
                      <div className="font-medium text-black">
                        {topBidders[0]?.bidCount || 0}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Last Bid</span>
                      <div className="font-medium text-black">
                        {topBidders[0]?.lastBidTime ? new Date(topBidders[0].lastBidTime).toLocaleTimeString() : 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-xl font-bold text-gray-600">?</span>
                </div>
                <div className="flex-1">
                  <div className="text-center text-gray-500">
                    <p>No bidders yet</p>
                    <p className="text-sm">Be the first to place a bid!</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Toast Notification */}
      <Toast 
        message={toastMessage}
        type={toastType}
        show={showToast}
        onClose={() => setShowToast(false)}
      />
    </div>
  );
}