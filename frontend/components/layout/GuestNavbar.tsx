"use client";

import Link from "next/link";

export default function GuestNavbar() {
  return (
    <>
      {/* Top Bar */}
      <div className="bg-[#4A5FBF] text-white py-2">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-sm">
          <div className="flex items-center gap-2">
            <span>Call Us</span>
            <span>570-694-4002</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
            <span>Email Id : info@cardeposit.com</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="bg-gray-800 text-white py-4">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="text-yellow-400 text-2xl">🚗</div>
            <span className="text-xl font-bold">
              Car <span className="text-green-400">Deposit</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="hover:text-yellow-400 transition-colors">
              Home
            </Link>
            <Link href="/auctions" className="hover:text-yellow-400 transition-colors">
              Car Auction
            </Link>
            <Link href="/sell-car" className="hover:text-yellow-400 transition-colors">
              Sell Your Car
            </Link>
            <Link href="/about" className="hover:text-yellow-400 transition-colors">
              About us
            </Link>
            <Link href="/contact" className="hover:text-yellow-400 transition-colors">
              Contact
            </Link>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-4">
            <Link 
              href="/auth/login" 
              className="text-white hover:text-yellow-400 transition-colors"
            >
              Sign in
            </Link>
            <span className="text-gray-400">or</span>
            <Link 
              href="/auth/register" 
              className="bg-[#4A5FBF] px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              Register now
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}