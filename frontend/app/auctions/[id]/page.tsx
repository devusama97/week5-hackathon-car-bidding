"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/store";
import { fetchAuctionById } from "../../../redux/slices/auctionSlice";
import socketService from "../../../services/socket";

export default function AuctionDetailPage() {
  const params = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const { currentAuction, loading } = useSelector((state: RootState) => state.auction);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [bidAmount, setBidAmount] = useState(0);
  const [topBidders, setTopBidders] = useState([]);
  const [timeLeft, setTimeLeft] = useState("");
  const [bidHistory, setBidHistory] = useState([]);

  useEffect(() => {
    if (params.id) {
      dispatch(fetchAuctionById(params.id as string));
    }
  }, [params.id, dispatch]);

  useEffect(() => {
    if (currentAuction) {
      setBidAmount(currentAuction.currentBid ? currentAuction.currentBid + 100 : currentAuction.startingBid + 100);
      
      // Connect to socket for real-time updates
      const socket = socketService.connect(user?.id);
      if (socket) {
        socketService.joinAuction(currentAuction._id);
        
        socketService.on('bidPlaced', (data) => {
          if (data.auctionId === currentAuction._id) {
            // Update current bid and bid history
            setBidHistory(prev => [data, ...prev]);
          }
        });

        socketService.on('topBidders', (bidders) => {
          setTopBidders(bidders);
        });
      }

      return () => {
        socketService.leaveAuction(currentAuction._id);
      };
    }
  }, [currentAuction, user]);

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
      alert('Please login to place a bid');
      return;
    }

    if (!currentAuction) return;

    // Check if user is trying to bid on their own car
    if (currentAuction.car.owner === user._id) {
      alert('You cannot bid on your own car');
      return;
    }

    if (bidAmount <= (currentAuction.currentBid || currentAuction.startingBid)) {
      alert('Bid amount must be higher than current bid');
      return;
    }

    try {
      socketService.placeBid({
        auctionId: currentAuction._id,
        amount: bidAmount,
        userId: user._id
      });
      
      setBidAmount(bidAmount + 100); // Increment for next bid
    } catch (error) {
      console.error('Error placing bid:', error);
      alert('Failed to place bid');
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
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Car Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="relative h-96">
                <img
                  src={currentAuction.car.images[0] || 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&h=400&fit=crop'}
                  alt={`${currentAuction.car.make} ${currentAuction.car.model}`}
                  className="w-full h-full object-cover"
                />
                {currentAuction.featured && (
                  <span className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded text-sm">
                    Featured
                  </span>
                )}
              </div>
              
              <div className="p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  {currentAuction.car.year} {currentAuction.car.make} {currentAuction.car.model}
                </h1>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Mileage</p>
                    <p className="font-semibold text-black">{currentAuction.car.mileage?.toLocaleString()} miles</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Engine</p>
                    <p className="font-semibold text-black">{currentAuction.car.engineSize}</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Color</p>
                    <p className="font-semibold capitalize text-black">{currentAuction.car.color}</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-sm text-gray-600">Fuel Type</p>
                    <p className="font-semibold capitalize text-black">{currentAuction.car.fuelType}</p>
                  </div>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3 text-black">Description</h3>
                  <p className="text-gray-700">{currentAuction.description}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bidding Section */}
          <div className="space-y-6">
            {/* Current Bid */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="text-center mb-6">
                <p className="text-sm text-gray-600 mb-2">Current Bid</p>
                <p className="text-4xl font-bold text-blue-600">
                  ${(currentAuction.currentBid || currentAuction.startingBid).toLocaleString()}
                </p>
                <p className="text-sm text-gray-600 mt-2">{currentAuction.totalBids || 0} bids</p>
              </div>

              <div className="text-center mb-6">
                <p className="text-sm text-gray-600 mb-2">Time Remaining</p>
                <p className="text-2xl font-bold text-red-600">{timeLeft}</p>
              </div>

              {/* Bid Input */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Bid Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                  <input
                    type="range"
                    min={currentAuction.currentBid ? currentAuction.currentBid + 100 : currentAuction.startingBid + 100}
                    max={currentAuction.currentBid ? currentAuction.currentBid + 10000 : currentAuction.startingBid + 10000}
                    step="100"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(Number(e.target.value))}
                    className="w-full mb-3"
                  />
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(Number(e.target.value))}
                    className="w-full p-3 pl-8 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    min={currentAuction.currentBid ? currentAuction.currentBid + 100 : currentAuction.startingBid + 100}
                  />
                </div>
              </div>

              <button
                onClick={handleBidSubmit}
                disabled={!user || currentAuction.car.owner === user?._id || timeLeft === "Ended"}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold"
              >
                {!user ? 'Login to Bid' : 
                 currentAuction.car.owner === user?._id ? 'Cannot Bid on Own Car' :
                 timeLeft === "Ended" ? 'Auction Ended' : 'Place Bid'}
              </button>
            </div>

            {/* Top Bidders */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-black">Top Bidders</h3>
              <div className="space-y-3">
                {topBidders.length > 0 ? (
                  topBidders.slice(0, 5).map((bidder: any, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <div className="flex items-center">
                        <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">
                          {index + 1}
                        </span>
                        <span className="font-medium text-black">{bidder.name}</span>
                      </div>
                      <span className="font-semibold text-blue-600">${bidder.amount?.toLocaleString()}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center">No bids yet</p>
                )}
              </div>
            </div>

            {/* Bid History */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold mb-4 text-black">Recent Bids</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {bidHistory.length > 0 ? (
                  bidHistory.map((bid: any, index) => (
                    <div key={index} className="flex justify-between items-center p-2 border-b border-gray-100">
                      <span className="text-sm text-gray-600">{bid.userName}</span>
                      <span className="font-semibold text-black">${bid.amount?.toLocaleString()}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center text-sm">No bid history</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}