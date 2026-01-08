"use client";

import Link from "next/link";
import SellCarForm from "@/components/forms/SellCarForm";

export default function SellCarPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">Sell Your Car</h1>
          <p className="text-gray-600 mb-8">
            Lorem ipsum dolor sit amet consectetur. At in pretium semper vitae eu eu mus.
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">Sell Your Car</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Introduction */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Tell us about your car</h2>
          <p className="text-gray-600 mb-4">
            Please give us some basics about yourself and car you'd like to sell. We'll also need 
            details about the car's title status, as well as 50 photos that highlight the car's exterior and 
            interior condition.
          </p>
          <p className="text-gray-600">
            We'll respond to your application within a business day, and we work with you to build a 
            custom and professional listing and get the auction live.
          </p>
        </div>

        {/* Form */}
        <SellCarForm />
      </div>
    </div>
  );
}