import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { userAPI } from '../lib/api';
import { useRouter } from 'next/router';
import { isAuthenticated } from '../lib/auth';
import toast from 'react-hot-toast';
import { DocumentDuplicateIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

export default function Dashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [apiKeys, setApiKeys] = useState([]);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    loadDashboardData();
    loadApiKeys();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await userAPI.getDashboard();
      setDashboardData(response.data.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadApiKeys = async () => {
    try {
      const response = await userAPI.getApiKeys();
      setApiKeys(response.data.data);
    } catch (error) {
      console.error('Failed to load API keys:', error);
    }
  };

  const handleCreateApiKey = async () => {
    if (!newKeyName.trim()) {
      toast.error('Please enter a name for the API key');
      return;
    }

    try {
      const response = await userAPI.createApiKey({ name: newKeyName });
      toast.success('API key created successfully!');
      setNewKeyName('');
      setShowNewKeyModal(false);
      loadApiKeys();

      // Show the new key
      toast.success(`New API Key: ${response.data.data.key}`, { duration: 8000 });
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Failed to create API key';
      toast.error(message);
    }
  };

  const handleDeleteApiKey = async (id) => {
    if (!confirm('Are you sure you want to delete this API key?')) return;

    try {
      await userAPI.deleteApiKey(id);
      toast.success('API key deleted');
      loadApiKeys();
    } catch (error) {
      toast.error('Failed to delete API key');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  if (loading) {
    return (
      <Layout title="Dashboard">
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-gray-600">Loading...</div>
        </div>
      </Layout>
    );
  }

  if (!dashboardData) return null;

  const { stats } = dashboardData;
  const usagePercentage = Math.round((stats.monthlyUsage / stats.limits.monthly) * 100);

  return (
    <Layout title="Dashboard - ScreenCapture API">
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back! Here's your API overview.</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="card">
              <div className="text-sm text-gray-600 mb-1">This Month</div>
              <div className="text-3xl font-bold text-gray-900">{stats.monthlyUsage}</div>
              <div className="text-sm text-gray-500 mt-1">screenshots captured</div>
            </div>

            <div className="card">
              <div className="text-sm text-gray-600 mb-1">Remaining</div>
              <div className="text-3xl font-bold text-primary-600">{stats.remainingCredits}</div>
              <div className="text-sm text-gray-500 mt-1">credits available</div>
            </div>

            <div className="card">
              <div className="text-sm text-gray-600 mb-1">Today</div>
              <div className="text-3xl font-bold text-gray-900">{stats.todayUsage}</div>
              <div className="text-sm text-gray-500 mt-1">API calls made</div>
            </div>

            <div className="card">
              <div className="text-sm text-gray-600 mb-1">Current Plan</div>
              <div className="text-3xl font-bold text-gray-900 capitalize">{stats.tier}</div>
              <div className="text-sm text-gray-500 mt-1">{stats.limits.monthly} screenshots/mo</div>
            </div>
          </div>

          {/* Usage Bar */}
          <div className="card mb-8">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-gray-900">Monthly Usage</h3>
              <span className="text-sm text-gray-600">
                {stats.monthlyUsage} / {stats.limits.monthly}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-primary-600 h-4 rounded-full transition-all"
                style={{ width: `${Math.min(usagePercentage, 100)}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {usagePercentage}% of monthly limit used
            </p>
          </div>

          {/* API Keys Section */}
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900">API Keys</h2>
              <button
                onClick={() => setShowNewKeyModal(true)}
                className="btn-primary flex items-center"
              >
                <PlusIcon className="h-5 w-5 mr-1" />
                New Key
              </button>
            </div>

            <div className="space-y-3">
              {apiKeys.map((key) => (
                <div key={key.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium text-gray-900">{key.name}</div>
                    <div className="text-sm text-gray-600 font-mono mt-1">
                      {key.key.substring(0, 20)}...{key.key.substring(key.key.length - 8)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Created: {new Date(key.created_at).toLocaleDateString()}
                      {key.last_used_at && ` • Last used: ${new Date(key.last_used_at).toLocaleDateString()}`}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => copyToClipboard(key.key)}
                      className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded"
                      title="Copy to clipboard"
                    >
                      <DocumentDuplicateIcon className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteApiKey(key.id)}
                      className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded"
                      title="Delete key"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}

              {apiKeys.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No API keys yet. Create one to get started!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* New API Key Modal */}
      {showNewKeyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Create New API Key</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Key Name
              </label>
              <input
                type="text"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                className="input-field"
                placeholder="Production API Key"
              />
            </div>
            <div className="flex space-x-3">
              <button onClick={handleCreateApiKey} className="btn-primary flex-1">
                Create Key
              </button>
              <button
                onClick={() => {
                  setShowNewKeyModal(false);
                  setNewKeyName('');
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
