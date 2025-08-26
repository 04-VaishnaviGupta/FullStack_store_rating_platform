import React, { useState, useEffect } from 'react';
import { Store, Users, Star } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import StarRating from '../components/StarRating';

interface StoreRating {
  rating: number;
  created_at: string;
  users: {
    name: string;
  };
}

interface StoreData {
  id: string;
  name: string;
  address: string;
  averageRating: number;
  totalRatings: number;
  ratings: StoreRating[];
}

interface DashboardData {
  hasStore: boolean;
  store?: StoreData;
  message?: string;
}

const OwnerDashboard: React.FC = () => {
  const { request, loading } = useApi();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: ''
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await request('/owner/dashboard');
      setDashboardData(data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await request('/users/password', {
        method: 'PUT',
        body: JSON.stringify(passwordForm)
      });
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setShowPasswordForm(false);
      alert('Password updated successfully!');
    } catch (err) {
      alert(`Failed to update password: ${err}`);
    }
  };

  if (loading && !dashboardData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!dashboardData?.hasStore) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
  <div className="text-center bg-white rounded-2xl shadow-md p-8 max-w-md">
          <Store className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Store Assigned</h2>
          <p className="text-gray-600 mb-6">
            {dashboardData?.message || 'No store has been assigned to your account yet.'}
          </p>
          <p className="text-sm text-gray-500">
            Please contact the system administrator to have a store assigned to your account.
          </p>
        </div>
      </div>
    );
  }

  const store = dashboardData.store!;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Store Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your store and view customer feedback</p>
        </div>

        {/* Password Change Section */}
  <div className="bg-white rounded-xl shadow p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">Account Settings</h2>
            <button
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Change Password
            </button>
          </div>
          
          {showPasswordForm && (
            <form onSubmit={handlePasswordChange} className="max-w-md space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  8-16 characters, must include uppercase letter and special character
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  Update Password
                </button>
                <button
                  type="button"
                  onClick={() => setShowPasswordForm(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Store Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Store className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Store Name</p>
                <p className="text-lg font-semibold text-gray-900 break-words" title={store.name}>{store.name}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                <p className="text-lg font-semibold text-gray-900">
                    {store.averageRating.toFixed(1)} ⭐
                  </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Ratings</p>
                <p className="text-lg font-semibold text-gray-900">{store.totalRatings}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Store Details */}
  <div className="bg-white rounded-xl shadow p-6 mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Store Information</h2>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-600">Address:</span>
              <p className="text-gray-900 break-words" title={store.address}>{store.address}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-600">Overall Rating:</span>
              <div className="flex items-center mt-1">
                <StarRating rating={store.averageRating} />
              </div>
            </div>
          </div>
        </div>

        {/* Customer Ratings */}
  <div className="bg-white rounded-xl shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Customer Ratings</h2>
          </div>
          
          {store.ratings.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {store.ratings.map((rating, index) => (
                <div key={index} className="p-6 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{rating.users.name}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(rating.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <StarRating rating={rating.rating} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <Star className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No ratings yet</h3>
              <p className="text-gray-500">
                Your store hasn't received any customer ratings yet. 
                Share your store with customers to start receiving feedback!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerDashboard;