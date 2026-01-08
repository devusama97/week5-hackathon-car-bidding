"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "../../redux/store";
import { getProfile } from "../../redux/slices/authSlice";
import { authApi } from "../../redux/api/authApi";
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as yup from 'yup';

const profileSchema = yup.object({
  name: yup.string().required('Name is required'),
  phone: yup.string().required('Phone is required'),
  address: yup.string(),
  city: yup.string(),
  country: yup.string()
});

export default function ProfilePage() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, loading } = useSelector((state: RootState) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!user) {
      dispatch(getProfile());
    }
  }, [dispatch, user]);

  const handleUpdateProfile = async (values: any) => {
    setUpdating(true);
    try {
      await authApi.updateProfile(values);
      dispatch(getProfile());
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to update profile');
    } finally {
      setUpdating(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4A5FBF]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-100 to-purple-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-[#4A5FBF] mb-4">My Profile</h1>
          <p className="text-gray-600 mb-8">
            Manage your account settings and preferences
          </p>
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center gap-2 text-sm">
            <Link href="/" className="text-[#4A5FBF] hover:underline">Home</Link>
            <span className="text-gray-400">›</span>
            <span className="text-gray-600">My Profile</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <nav className="space-y-2">
                <div className="bg-[#4A5FBF] text-white px-4 py-3 rounded-md">
                  Personal Information
                </div>
                <Link 
                  href="/profile/my-cars"
                  className="block w-full text-left px-4 py-3 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  My Cars
                </Link>
                <Link 
                  href="/profile/my-bids"
                  className="block w-full text-left px-4 py-3 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  My Bids
                </Link>
                <Link 
                  href="/profile/wishlist"
                  className="block w-full text-left px-4 py-3 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  Wishlist
                </Link>
              </nav>
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-3">
            {/* Personal Information */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="bg-[#4A5FBF] text-white p-4 rounded-t-lg flex justify-between items-center">
                <h3 className="font-semibold">Personal Information</h3>
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-white hover:text-yellow-300"
                >
                  {isEditing ? "❌" : "✏️"}
                </button>
              </div>
              <div className="p-6">
                {isEditing ? (
                  <Formik
                    initialValues={{
                      name: user.name || '',
                      email: user.email || '',
                      phone: user.phone || '',
                      address: user.address || '',
                      city: user.city || '',
                      country: user.country || ''
                    }}
                    validationSchema={profileSchema}
                    onSubmit={handleUpdateProfile}
                  >
                    <Form>
                      <div className="flex items-start gap-6">
                        <div className="w-20 h-20 bg-[#4A5FBF] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <Field
                              name="name"
                              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4A5FBF]"
                            />
                            <ErrorMessage name="name" component="div" className="text-red-500 text-sm" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <Field
                              name="email"
                              type="email"
                              disabled
                              className="w-full p-3 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                            />
                            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                            <Field
                              name="phone"
                              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4A5FBF]"
                            />
                            <ErrorMessage name="phone" component="div" className="text-red-500 text-sm" />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                            <Field
                              name="address"
                              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4A5FBF]"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                            <Field
                              name="city"
                              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4A5FBF]"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                            <Field
                              name="country"
                              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4A5FBF]"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="mt-6 flex gap-4">
                        <button
                          type="submit"
                          disabled={updating}
                          className="bg-[#4A5FBF] text-white px-6 py-2 rounded-md hover:bg-[#3A4FAF] disabled:opacity-50 flex items-center gap-2"
                        >
                          {updating ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              Updating...
                            </>
                          ) : (
                            '💾 Save Changes'
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="bg-gray-500 text-white px-6 py-2 rounded-md hover:bg-gray-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </Form>
                  </Formik>
                ) : (
                  <div className="flex items-start gap-6">
                    <div className="w-20 h-20 bg-[#4A5FBF] rounded-full flex items-center justify-center text-white text-2xl font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <p className="text-gray-900">{user.name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <p className="text-gray-900">{user.email}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                        <p className="text-gray-900">{user.phone || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                        <p className="text-gray-900">{user.address || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                        <p className="text-gray-900">{user.city || 'Not provided'}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                        <p className="text-gray-900">{user.country || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}