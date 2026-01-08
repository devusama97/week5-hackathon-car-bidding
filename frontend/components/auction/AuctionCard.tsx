"use client";

import Image from "next/image";
import Link from "next/link";

interface AuctionCardProps {
  id: string;
  name: string;
  image: string;
  price: number;
  rating: number;
  description: string;
  viewDetails: string;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  endDate: string;
  isLive?: boolean;
  isTrending?: boolean;
  showWishlistButton?: boolean;
  isInWishlist?: boolean;
  onWishlistToggle?: (carId: string) => void;
}

export default function AuctionCard({
  id,
  name,
  image,
  price,
  rating,
  description,
  viewDetails,
  days,
  hours,
  minutes,
  seconds,
  endDate,
  isLive = false,
  isTrending = false,
  showWishlistButton = true,
  isInWishlist = false,
  onWishlistToggle
}: AuctionCardProps) {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span key={index} className={`text-orange-400 ${index < rating ? 'text-orange-500' : ''}`}>
        ★
      </span>
    ));
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-200 auction-card">
      {/* Car Image */}
      <div className="relative">
        <Image
          src={image}
          alt={name}
          width={300}
          height={200}
          className="w-full h-48 object-cover"
        />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {isLive && (
            <span className="badge-live">Live</span>
          )}
          {isTrending && (
            <span className="badge-trending">Trending</span>
          )}
        </div>

        {/* Wishlist Button */}
        {showWishlistButton && onWishlistToggle && (
          <button
            onClick={() => onWishlistToggle(id)}
            className="absolute top-3 right-3 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-red-50 transition-colors"
            title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
          >
            <span className={`text-lg ${isInWishlist ? 'text-red-500' : 'text-gray-400'}`}>
              {isInWishlist ? '♥' : '♡'}
            </span>
          </button>
        )}
      </div>

      {/* Car Details */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{name}</h3>
        
        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          {renderStars(rating)}
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {description}
        </p>

        {/* Price */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xl font-bold text-[#4A5FBF]">
            ${price.toLocaleString()}
          </span>
          <span className="text-sm text-gray-500">{viewDetails}</span>
        </div>

        {/* Countdown Timer */}
        <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
          <div className="flex gap-2">
            <span className="bg-gray-100 px-2 py-1 rounded">{days}d</span>
            <span className="bg-gray-100 px-2 py-1 rounded">{hours}h</span>
            <span className="bg-gray-100 px-2 py-1 rounded">{minutes}m</span>
            <span className="bg-gray-100 px-2 py-1 rounded">{seconds}s</span>
          </div>
          <span className="text-xs">{endDate}</span>
        </div>

        {/* Submit Bid Button */}
        <Link
          href={`/auctions/${id}`}
          className="w-full bg-[#4A5FBF] text-white py-2 px-4 rounded-md hover:bg-[#3A4FAF] transition-colors text-center block"
        >
          Submit A Bid
        </Link>
      </div>
    </div>
  );
}