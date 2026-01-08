"use client";

import { useState } from "react";
import Link from "next/link";

interface BidSliderProps {
  currentBid: number;
  bidAmount: number;
  setBidAmount: (amount: number) => void;
  onPlaceBid: () => void;
  loading: boolean;
  isAuthenticated: boolean;
}

export default function BidSlider({
  currentBid,
  bidAmount,
  setBidAmount,
  onPlaceBid,
  loading,
  isAuthenticated
}: BidSliderProps) {
  const minBid = currentBid + 100;
  const maxBid = currentBid * 2;
  const [customAmount, setCustomAmount] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setBidAmount(value);
    setUseCustom(false);
  };

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomAmount(value);
    if (value && !isNaN(parseInt(value))) {
      setBidAmount(parseInt(value));
      setUseCustom(true);
    }
  };

  const quickBidAmounts = [
    currentBid + 500,
    currentBid + 1000,
    currentBid + 2500,
    currentBid + 5000
  ];

  if (!isAuthenticated) {
    return (
      <div className="bg-gray-50 p-6 rounded-lg text-center mb-6">
        <p className="text-gray-600 mb-4">Please login to place a bid</p>
        <Link
          href="/auth/login"
          className="bg-[#4A5FBF] text-white px-6 py-2 rounded-md hover:bg-[#3A4FAF]"
        >
          Login to Bid
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 p-6 rounded-lg mb-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-900">Place Your Bid</h3>
      
      {/* Current Bid Info */}
      <div className="flex justify-between items-center mb-4 p-3 bg-white rounded">
        <span className="text-gray-600">Current Bid:</span>
        <span className="font-bold text-green-600 text-lg">${currentBid.toLocaleString()}</span>
      </div>

      {/* Quick Bid Buttons */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {quickBidAmounts.map((amount) => (
          <button
            key={amount}
            onClick={() => {
              setBidAmount(amount);
              setUseCustom(false);
              setCustomAmount('');
            }}
            className={`p-2 rounded text-sm font-medium transition-colors ${
              bidAmount === amount && !useCustom
                ? 'bg-[#4A5FBF] text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            ${amount.toLocaleString()}
          </button>
        ))}
      </div>

      {/* Bid Slider */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Bid Amount: ${bidAmount.toLocaleString()}
        </label>
        <input
          type="range"
          min={minBid}
          max={maxBid}
          value={useCustom ? Math.min(Math.max(bidAmount, minBid), maxBid) : bidAmount}
          onChange={handleSliderChange}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>${minBid.toLocaleString()}</span>
          <span>${maxBid.toLocaleString()}</span>
        </div>
      </div>

      {/* Custom Amount Input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Or enter custom amount:
        </label>
        <input
          type="number"
          value={customAmount}
          onChange={handleCustomAmountChange}
          placeholder={`Min: $${minBid.toLocaleString()}`}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4A5FBF]"
        />
      </div>

      {/* Bid Validation */}
      {bidAmount <= currentBid && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded mb-4 text-sm">
          Bid must be higher than current bid (${currentBid.toLocaleString()})
        </div>
      )}

      {/* Place Bid Button */}
      <button
        onClick={onPlaceBid}
        disabled={loading || bidAmount <= currentBid}
        className="w-full bg-orange-500 text-white py-3 px-4 rounded-md hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center font-semibold"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
            Placing Bid...
          </>
        ) : (
          `Place Bid - $${bidAmount.toLocaleString()}`
        )}
      </button>

      <p className="text-xs text-gray-500 mt-2 text-center">
        By placing a bid, you agree to our terms and conditions
      </p>
    </div>
  );
}