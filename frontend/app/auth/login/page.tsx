"use client";

import { useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../../redux/store";
import { loginUser } from "../../../redux/slices/authSlice";
import { useRouter } from "next/navigation";
import Toast from "../../../components/common/Toast";

export default function Login() {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const { loading, error } = useSelector((state: RootState) => state.auth);
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await dispatch(loginUser({
        email: formData.email,
        password: formData.password
      })).unwrap();
      
      setToast({ message: "Login successful!", type: "success" });
      setTimeout(() => router.push('/'), 1500);
    } catch (error: any) {
      setToast({ message: error || "Login failed", type: "error" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">Login</h1>
          <div className="w-16 h-1 bg-[#4A5FBF] mx-auto mb-6"></div>
          <p className="text-gray-600 mb-8">
            Lorem ipsum dolor sit amet consectetur. At in pretium semper vitae eu eu mus.
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">Login</span>
          </div>
        </div>
      </div>

      {/* Login Form Section */}
      <div className="py-16">
        <div className="max-w-3xl mx-auto px-4">
          {/* Toggle Buttons */}
          <div className="flex bg-gray-100 rounded-full p-1 mb-8">
            <Link 
              href="/auth/register"
              className="flex-1 text-gray-600 py-2 px-6 text-center hover:text-[#4A5FBF]"
            >
              Register
            </Link>
            <button className="flex-1 bg-[#4A5FBF] text-white py-2 px-6 rounded-full">
              Login
            </button>
          </div>

          {/* Login Form */}
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-[#4A5FBF] mb-2">Log In</h2>
              <p className="text-gray-600">
                New member? 
                <Link href="/auth/register" className="text-[#4A5FBF] hover:underline ml-1">
                  Register Here
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Field */}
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

              {/* Password Field */}
              <div>
                <label className="block text-gray-700 text-sm mb-2">
                  Password*
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:border-[#4A5FBF] pr-12 text-gray-900"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "🙈" : "👁️"}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="remember"
                    checked={formData.rememberMe}
                    onChange={(e) => setFormData({...formData, rememberMe: e.target.checked})}
                  />
                  <label htmlFor="remember" className="text-sm text-gray-600">
                    Remember me
                  </label>
                </div>
                <Link href="/forgot-password" className="text-sm text-[#4A5FBF] hover:underline">
                  Forget Password
                </Link>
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
                    Logging In...
                  </>
                ) : (
                  'Log In'
                )}
              </button>

              {/* Social Login */}
              <div className="text-center">
                <p className="text-gray-600 mb-4">Or Register With</p>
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