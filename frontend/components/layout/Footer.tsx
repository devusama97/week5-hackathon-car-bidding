import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#4A5FBF] text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo & Description */}
          <div className="col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="bg-orange-400 p-2 rounded">
                <span className="text-white font-bold text-xl">🚗</span>
              </div>
              <span className="text-xl font-bold">
                Car <span className="text-teal-400">Deposit</span>
              </span>
            </Link>
            <p className="text-gray-300 text-sm leading-relaxed mb-6">
              Lorem ipsum dolor sit amet consectetur. Mauris eu convallis proin turpis pretium donec orci semper. Sit suscipit lacus cras commodo in lectus sed egestas. Mattis egestas sit viverra pretium tincidunt libero. Suspendisse aliquam donec leo nisl purus et quam pulvinar. Odio egestas egestas tristique et lectus viverra in sed mauris.
            </p>
            
            <div>
              <h4 className="font-semibold mb-3">Follow Us</h4>
              <div className="flex gap-3">
                <a href="#" className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center hover:bg-blue-700">
                  f
                </a>
                <a href="#" className="w-8 h-8 bg-pink-600 rounded flex items-center justify-center hover:bg-pink-700">
                  📷
                </a>
                <a href="#" className="w-8 h-8 bg-blue-700 rounded flex items-center justify-center hover:bg-blue-800">
                  in
                </a>
                <a href="#" className="w-8 h-8 bg-blue-400 rounded flex items-center justify-center hover:bg-blue-500">
                  🐦
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links 1 */}
          <div>
            <h4 className="font-semibold mb-4">Home</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/help" className="hover:text-white">Help Center</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link href="/account" className="hover:text-white">My Account</Link></li>
              <li><Link href="/account" className="hover:text-white">My Account</Link></li>
            </ul>
          </div>

          {/* Quick Links 2 */}
          <div>
            <h4 className="font-semibold mb-4">Car Auction</h4>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><Link href="/help" className="hover:text-white">Help Center</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link href="/account" className="hover:text-white">My Account</Link></li>
              <li><Link href="/account" className="hover:text-white">My Account</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4">About us</h4>
            <div className="space-y-4 text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <span className="text-white">📞</span>
                <div>
                  <p className="font-medium text-white">Hot Line Number</p>
                  <p>+054 211 4444</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <span className="text-white">✉️</span>
                <div>
                  <p className="font-medium text-white">Email Id :</p>
                  <p>info@cardeposit.com</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <span className="text-white">📍</span>
                <div>
                  <p className="font-medium text-white">Office No 6, SKB Plaza next to Bentley showroom,</p>
                  <p>Town M-Shed Street, Sheikh Zayed Road, Dubai, UAE</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Copyright */}
      <div className="border-t border-blue-600">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <p className="text-center text-sm text-gray-300">
            Copyright 2022 All Rights Reserved
          </p>
        </div>
      </div>
    </footer>
  );
}