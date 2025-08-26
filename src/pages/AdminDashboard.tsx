import React, { useState, useEffect } from 'react';
import { Users, Store, Star, Plus, X } from 'lucide-react';
import { useApi } from '../hooks/useApi';

interface Stats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: string;
  created_at: string;
  storeRating?: string;
}

interface StoreData {
  id: string;
  name: string;
  address: string;
  users: { name: string; email: string };
  averageRating: string;
  totalRatings: number;
  created_at: string;
}

const AdminDashboard: React.FC = () => {
  const { request, loading } = useApi();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [stores, setStores] = useState<StoreData[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'stores' | 'add-user' | 'add-store'>('overview');
  const [sortField, setSortField] = useState('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    address: '',
    role: 'user'
  });
  
  const [newStore, setNewStore] = useState({
    name: '',
    address: '',
    ownerEmail: ''
  });
  
  // Derived list of store owners for suggestions
  const ownerCandidates = users.filter(u => u.role === 'store_owner');
  // Derived list of existing store names for suggestions (deduped)
  const storeNameOptions = Array.from(new Set(stores.map(s => s.name)));

  // When an owner is selected, prefill the address from the owner's profile if address is empty
  useEffect(() => {
    if (!newStore.ownerEmail) return;
    const match = ownerCandidates.find(
      (o) => o.email.toLowerCase() === newStore.ownerEmail.toLowerCase()
    );
    if (match && match.address && !newStore.address) {
      setNewStore((prev) => ({ ...prev, address: match.address }));
    }
  }, [newStore.ownerEmail, ownerCandidates, newStore.address]);

  useEffect(() => {
    loadStats();
    loadUsers();
    loadStores();
  }, []);

  const loadStats = async () => {
    try {
      const data = await request('/admin/stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const loadUsers = async () => {
    try {
      const data = await request(`/admin/users?sort=${sortField}&order=${sortOrder}`);
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const loadStores = async () => {
    try {
      const data = await request(`/admin/stores?sort=${sortField}&order=${sortOrder}`);
      setStores(data);
    } catch (err) {
      console.error('Failed to load stores:', err);
    }
  };

  // Delete store handler
  const handleDeleteStore = async (storeId: string) => {
    if (!window.confirm('Are you sure you want to delete this store?')) return;
    try {
      await request(`/admin/stores/${storeId}`, { method: 'DELETE' });
      loadStores();
      loadStats();
    } catch (err) {
      alert(`Failed to delete store: ${err}`);
    }
  };

  const handleSort = (field: string) => {
    const newOrder = sortField === field && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortField(field);
    setSortOrder(newOrder);
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'stores') loadStores();
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await request('/admin/users', {
        method: 'POST',
        body: JSON.stringify(newUser)
      });
      setNewUser({ name: '', email: '', password: '', address: '', role: 'user' });
      loadUsers();
      loadStats();
      alert('User added successfully!');
    } catch (err) {
      alert(`Failed to add user: ${err}`);
    }
  };

  const handleAddStore = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await request('/admin/stores', {
        method: 'POST',
        body: JSON.stringify(newStore)
      });
      setNewStore({ name: '', address: '', ownerEmail: '' });
      loadStores();
      loadStats();
      alert('Store added successfully!');
    } catch (err) {
      alert(`Failed to add store: ${err}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage users, stores, and monitor platform statistics</p>
          </div>

          {/* Navigation Tabs */}
          <div>
            <nav className="flex flex-wrap gap-2">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'users', label: 'Users' },
                { id: 'stores', label: 'Stores' },
                { id: 'add-user', label: 'Add User' },
                { id: 'add-store', label: 'Add Store' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-2 px-3 rounded-md text-sm font-medium ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow'
                      : 'bg-white text-gray-700 border border-gray-200 hover:shadow-sm'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.totalUsers}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Store className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Stores</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.totalStores}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Star className="w-6 h-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Ratings</p>
                  <p className="text-2xl font-semibold text-gray-900">{stats.totalRatings}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white shadow rounded-xl">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">All Users</h3>
            </div>

            {/* Desktop / Tablet Table */}
            <div className="hidden md:block overflow-auto -mx-4 md:mx-0 px-4 md:px-0">
              <table className="min-w-full divide-y divide-gray-200 table-fixed w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('name')}
                    >
                      Name {sortField === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('email')}
                    >
                      Email {sortField === 'email' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Store Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Address
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 max-w-xs truncate" title={user.name}>
                        {user.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-md truncate" title={user.email}>
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          user.role === 'admin' ? 'bg-red-100 text-red-800' :
                          user.role === 'store_owner' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {user.role.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.storeRating || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-lg truncate" title={user.address || 'Not provided'}>
                        {user.address || 'Not provided'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4 p-4">
              {users.map((user) => (
                <div key={user.id} className="bg-gray-50 border border-gray-100 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate" title={user.name}>{user.name}</p>
                      <p className="text-sm text-gray-500 truncate" title={user.email}>{user.email}</p>
                      <p className="mt-2 text-sm text-gray-600">{user.address || 'Not provided'}</p>
                    </div>
                    <div className="ml-4 text-right">
                      <div className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role === 'admin' ? 'bg-red-100 text-red-800' :
                        user.role === 'store_owner' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>{user.role.replace('_', ' ')}</div>
                      <div className="text-sm text-gray-700 mt-2">{user.storeRating || 'N/A'}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'stores' && (
          <div className="bg-white shadow rounded-xl">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">All Stores</h3>
            </div>

            {/* Desktop / Tablet Table */}
            <div className="hidden md:block overflow-auto -mx-4 md:mx-0 px-4 md:px-0">
              <table className="min-w-full divide-y divide-gray-200 table-fixed w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th 
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => handleSort('name')}
                    >
                      Store Name {sortField === 'name' && (sortOrder === 'asc' ? '\u2191' : '\u2193')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Owner
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Average Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Ratings
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Address
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {/* Delete */}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stores.map((store) => (
                    <tr key={store.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 max-w-xs truncate" title={store.name}>
                        {store.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate" title={`${store.users?.name} (${store.users?.email})`}>
                        {store.users?.name} ({store.users?.email})
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 flex items-center gap-2">
                        <span className="text-lg font-semibold">{store.averageRating}</span>
                        <span className="text-yellow-500">⭐</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <span className="font-medium">{store.totalRatings}</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500 max-w-lg truncate" title={store.address}>
                        {store.address}
                      </td>
                      <td className="px-2 py-4 text-center">
                        <button
                          title="Delete store"
                          onClick={() => handleDeleteStore(store.id)}
                          className="inline-flex items-center px-2 py-1 bg-red-50 text-red-600 rounded-md hover:bg-red-100"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4 p-4">
              {stores.map((store) => (
                <div key={store.id} className="bg-gray-50 border border-gray-100 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate" title={store.name}>{store.name}</p>
                      <p className="text-sm text-gray-500 truncate" title={`${store.users?.name} (${store.users?.email})`}>{store.users?.name} ({store.users?.email})</p>
                      <p className="mt-2 text-sm text-gray-600">{store.address}</p>
                    </div>
                    <div className="ml-4 text-right">
                      <div className="text-sm text-gray-700 font-semibold">{store.averageRating} ⭐</div>
                      <div className="text-sm text-gray-500 mt-2">{store.totalRatings} ratings</div>
                      <button
                        title="Delete store"
                        onClick={() => handleDeleteStore(store.id)}
                        className="mt-3 inline-flex items-center px-3 py-1 bg-red-50 text-red-600 rounded-md hover:bg-red-100"
                      >
                        <X className="w-4 h-4 mr-1" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add User Tab */}
        {activeTab === 'add-user' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-6">Add New User</h3>
            <form onSubmit={handleAddUser} className="space-y-6 max-w-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700">Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="user">Normal User</option>
                  <option value="store_owner">Store Owner</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Name (20-60 chars)</label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Password (8-16 chars, 1 uppercase, 1 special)</label>
                <input
                  type="password"
                  required
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Address (max 400 chars)</label>
                <textarea
                  value={newUser.address}
                  onChange={(e) => setNewUser({ ...newUser, address: e.target.value })}
                  rows={3}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add User
              </button>
            </form>
          </div>
        )}

        {/* Add Store Tab */}
        {activeTab === 'add-store' && (
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-6">Add New Store</h3>
            <form onSubmit={handleAddStore} className="space-y-6 max-w-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700">Store Name</label>
                <input
                  type="text"
                  list="storeNameOptions"
                  required
                  value={newStore.name}
                  onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Select or type a store name"
                />
                <datalist id="storeNameOptions">
                  {storeNameOptions.map((name, idx) => (
                    <option key={`${name}-${idx}`} value={name} />
                  ))}
                </datalist>
                <p className="mt-2 text-xs text-gray-500">
                  Suggestions are based on existing stores. You can still enter a new name.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Store Owner</label>
                <input
                  type="email"
                  list="ownerOptions"
                  required
                  value={newStore.ownerEmail}
                  onChange={(e) => setNewStore({ ...newStore, ownerEmail: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Select or type owner email"
                />
                <datalist id="ownerOptions">
                  {ownerCandidates.map((o) => (
                    <option key={o.id} value={o.email}>
                      {o.name} ({o.email})
                    </option>
                  ))}
                </datalist>
                <p className="mt-2 text-xs text-gray-500">
                  Tip: pick an existing Store Owner from suggestions. If not found, create one in “Add User” first.
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Address</label>
                <textarea
                  value={newStore.address}
                  onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
                  rows={3}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Store
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;