"use client";

import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">About Us</h1>
          <p className="text-gray-600 mb-8">
            Learn more about our car auction platform and mission.
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">About Us</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Welcome to Car Auction Platform</h2>
            <div className="w-16 h-1 bg-orange-400 mx-auto mb-6"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-gray-700 leading-relaxed mb-4">
                We are a leading online car auction platform that connects buyers and sellers 
                in a transparent and secure environment. Our mission is to revolutionize the 
                way people buy and sell cars through innovative technology and exceptional service.
              </p>
              <p className="text-gray-700 leading-relaxed mb-6">
                With real-time bidding, comprehensive car listings, and a user-friendly interface, 
                we make car auctions accessible to everyone. Whether you're looking to buy your 
                dream car or sell your current vehicle, we provide the tools and platform to 
                make it happen.
              </p>
              
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-[#4A5FBF] text-white p-4 rounded-lg">
                  <div className="text-2xl font-bold">1000+</div>
                  <div className="text-sm">Cars Sold</div>
                </div>
                <div className="bg-orange-400 text-white p-4 rounded-lg">
                  <div className="text-2xl font-bold">500+</div>
                  <div className="text-sm">Happy Customers</div>
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <img 
                src="https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop" 
                alt="Car Auction" 
                className="w-full h-64 object-cover rounded-lg shadow-md"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}