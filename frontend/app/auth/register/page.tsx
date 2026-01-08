"use client";

import { useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/store";
import { registerUser } from "../../../redux/slices/authSlice";
import { useRouter } from "next/navigation";
import Toast from "../../../components/common/Toast";

export default function Register() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false
  });

  const [countryCode, setCountryCode] = useState("+91");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setToast({ message: "Passwords do not match", type: "error" });
      return;
    }
    
    try {
      await dispatch(registerUser({
        name: formData.fullName,
        email: formData.email,
        phone: countryCode + formData.phone,
        password: formData.password
      })).unwrap();
      
      setToast({ message: "Registration successful!", type: "success" });
      setTimeout(() => router.push('/auth/login'), 1500);
    } catch (error: any) {
      setToast({ message: error || "Registration failed", type: "error" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">Register</h1>
          <p className="text-gray-600 mb-8">
            Lorem ipsum dolor sit amet consectetur. At in pretium semper vitae eu eu mus.
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">Register</span>
          </div>
        </div>
      </div>

      {/* Registration Form Section */}
      <div className="py-16">
        <div className="max-w-3xl mx-auto px-4">
          {/* Toggle Buttons */}
          <div className="flex bg-gray-100 rounded-full p-1 mb-8">
            <button className="flex-1 bg-[#4A5FBF] text-white py-2 px-6 rounded-full">
              Register
            </button>
            <Link 
              href="/auth/login"
              className="flex-1 text-gray-600 py-2 px-6 text-center hover:text-[#4A5FBF]"
            >
              Login
            </Link>
          </div>

          {/* Registration Form */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-[#4A5FBF] mb-2">Register</h2>
              <p className="text-gray-600">
                Do you already have an account? 
                <Link href="/auth/login" className="text-[#4A5FBF] hover:underline ml-1">
                  Login Here
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-[#4A5FBF] font-semibold mb-4">Personal Information</h3>
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm mb-2">
                    Enter Your Full Name*
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] text-gray-900"
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-gray-700 text-sm mb-2">
                      Enter Your Email*
                    </label>
                    <input
                      type="email"
                      required
                      className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] text-gray-900"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm mb-2">
                      Enter Mobile Number*
                    </label>
                    <div className="flex gap-2">
                      <select 
                        className="w-24 p-3 border border-gray-300 rounded-l-md bg-gray-50 focus:outline-none focus:border-[#4A5FBF] text-gray-900 flex-shrink-0"
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                      >
                        <option value="+91">+91</option>
                        <option value="+1">+1</option>
                        <option value="+44">+44</option>
                      </select>
                      <input
                        type="tel"
                        required
                        className="flex-1 p-3 border border-gray-300 rounded-r-md focus:outline-none focus:border-[#4A5FBF] text-gray-900"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Information */}
              <div>
                <h3 className="text-[#4A5FBF] font-semibold mb-4">Account Information</h3>
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm mb-2">
                    Username*
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] text-gray-900"
                      value={formData.username}
                      onChange={(e) => setFormData({...formData, username: e.target.value})}
                    />
                    <button 
                      type="button"
                      className="absolute right-3 top-3 text-[#4A5FBF] text-sm hover:underline"
                    >
                      Check Availability
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-gray-700 text-sm mb-2">
                      Password*
                    </label>
                    <input
                      type="password"
                      required
                      className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] text-gray-900"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm mb-2">
                      Confirm Password*
                    </label>
                    <input
                      type="password"
                      required
                      className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] text-gray-900"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Captcha */}
              <div>
                <h3 className="text-[#4A5FBF] font-semibold mb-4">Prove You Are Human</h3>
                <div className="bg-gray-100 p-4 rounded-md text-center">
                  <p className="text-gray-600">I'm not a robot</p>
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id="terms"
                  required
                  className="mt-1"
                  checked={formData.agreeToTerms}
                  onChange={(e) => setFormData({...formData, agreeToTerms: e.target.checked})}
                />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  I agree to the{" "}
                  <Link href="/terms" className="text-[#4A5FBF] hover:underline">
                    Terms & Conditions
                  </Link>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#4A5FBF] text-white py-3 px-6 rounded-md hover:bg-[#3A4FAF] font-semibold disabled:opacity-50 flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>

              {/* Social Login */}
              <div className="text-center">
                <p className="text-gray-600 mb-4">Or Login With</p>
                <div className="flex justify-center gap-4">
                  <button className="w-10 h-10 bg-red-500 text-white rounded-full hover:bg-red-600">
                    G
                  </button>
                  <button className="w-10 h-10 bg-blue-600 text-white rounded-full hover:bg-blue-700">
                    f
                  </button>
                  <button className="w-10 h-10 bg-blue-400 text-white rounded-full hover:bg-blue-500">
                    🐦
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
      
      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}