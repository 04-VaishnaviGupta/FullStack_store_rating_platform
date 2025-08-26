import React, { useState, useEffect } from 'react';
import { Search, MapPin, Edit2, Check, X } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import StarRating from '../components/StarRating';

interface Store {
  id: string;
  name: string;
  address: string;
  averageRating: number;
  totalRatings: number;
  userRating: number | null;
}

const UserDashboard: React.FC = () => {
  const { request, loading } = useApi();
  const [stores, setStores] = useState<Store[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingStore, setEditingStore] = useState<string | null>(null);
  const [newRating, setNewRating] = useState(0);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: ''
  });

  useEffect(() => {
    loadStores();
  }, [searchTerm]);

  const loadStores = async () => {
    try {
      const params = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : '';
      const data = await request(`/stores${params}`);
      setStores(data);
    } catch (err) {
      console.error('Failed to load stores:', err);
    }
  };

  const handleRateStore = async (storeId: string, rating: number) => {
    try {
      await request(`/stores/${storeId}/ratings`, {
        method: 'POST',
        body: JSON.stringify({ rating })
      });
      
      // Update local state
      setStores(stores.map(store => 
        store.id === storeId 
          ? { ...store, userRating: rating }
          : store
      ));
      
      setEditingStore(null);
      setNewRating(0);
      
      // Reload stores to get updated average
      loadStores();
    } catch (err) {
      alert(`Failed to submit rating: ${err}`);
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

  const startEditing = (storeId: string, currentRating: number | null) => {
    setEditingStore(storeId);
    setNewRating(currentRating || 0);
  };

  const cancelEditing = () => {
    setEditingStore(null);
    setNewRating(0);
  };

  const filteredStores = stores;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Store Directory</h1>
          <p className="text-gray-600 mt-2">Discover and rate stores in your area</p>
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

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search stores by name or address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Stores Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStores.map((store) => (
            <div key={store.id} className="bg-white rounded-xl shadow hover:shadow-md transition-shadow">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 break-words" title={store.name}>{store.name}</h3>
                
                <div className="flex items-start text-gray-600 mb-4">
                  <MapPin className="w-4 h-4 mt-1 mr-2 flex-shrink-0" />
                  <span className="text-sm break-words" title={store.address}>{store.address}</span>
                </div>

                <div className="space-y-3">
                  {/* Average Rating */}
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Overall Rating</p>
                    <div className="flex items-center">
                      <StarRating rating={store.averageRating} />
                      <span className="ml-2 text-sm text-gray-600">
                        ({store.totalRatings} {store.totalRatings === 1 ? 'rating' : 'ratings'})
                      </span>
                    </div>
                  </div>

                  {/* User's Rating */}
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Your Rating</p>
                    {editingStore === store.id ? (
                      <div className="space-y-2">
                        <StarRating 
                          rating={newRating}
                          interactive={true}
                          onRatingChange={setNewRating}
                        />
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleRateStore(store.id, newRating)}
                            disabled={newRating === 0}
                            className="inline-flex items-center px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Save
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="inline-flex items-center px-3 py-1 bg-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-400 transition-colors"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <StarRating
                          rating={store.userRating || 0}
                          interactive={true}
                          onRatingChange={(r) => handleRateStore(store.id, r)}
                        />
                        <button
                          onClick={() => startEditing(store.id, store.userRating)}
                          className="inline-flex items-center px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                        >
                          <Edit2 className="w-4 h-4 mr-1" />
                          {store.userRating ? 'Update' : 'Rate'}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredStores.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              {searchTerm ? 'No stores found matching your search.' : 'No stores available yet.'}
            </p>
          </div>
        )}

        {loading && (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;