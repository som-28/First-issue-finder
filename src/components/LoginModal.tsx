import { useState } from 'react';
import { useApp } from '../context/AppContext';
import GitHubOAuthService from '../services/GitHubOAuthService';
import { XMarkIcon, KeyIcon, GlobeAltIcon } from '@heroicons/react/24/outline';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { dispatch } = useApp();
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const oauthService = new GitHubOAuthService();

  if (!isOpen) return null;

  const handleTokenLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;

    setLoading(true);
    setError('');

    try {
      const success = await oauthService.loginWithToken(token.trim());
      if (success) {
        const user = oauthService.getStoredUser();
        dispatch({ type: 'SET_GITHUB_TOKEN', payload: token.trim() });
        dispatch({ type: 'SET_USER', payload: user });
        onClose();
      } else {
        setError('Invalid token. Please check your token and try again.');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async () => {
    try {
      const success = await oauthService.loginWithGitHub();
      if (success) {
        const user = oauthService.getStoredUser();
        const token = oauthService.getStoredToken();
        if (user && token) {
          dispatch({ type: 'SET_GITHUB_TOKEN', payload: token });
          dispatch({ type: 'SET_USER', payload: user });
          onClose();
        }
      }
    } catch (err) {
      setError('Failed to login with GitHub. Please try again.');
    }
  };

  const handleDemoMode = () => {
    // Demo mode with limited functionality (no authentication required)
    dispatch({ type: 'SET_AUTHENTICATED', payload: false });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Login to GitHub
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 border border-red-300 dark:border-red-800 rounded-lg">
            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          {/* GitHub Login */}
          <div>
            <button
              onClick={handleOAuthLogin}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-colors bg-gray-900 hover:bg-gray-800 text-white"
            >
              <GlobeAltIcon className="w-5 h-5" />
              <span>Login with GitHub</span>
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Opens GitHub to create a personal access token
            </p>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                or
              </span>
            </div>
          </div>

          {/* Token Login */}
          <form onSubmit={handleTokenLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Personal Access Token
              </label>
              <div className="relative">
                <KeyIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                  className="input pl-10"
                  disabled={loading}
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                <a
                  href="https://github.com/settings/tokens/new?scopes=repo,user:email,read:user&description=GitHub%20First%20Issue%20Finder"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline"
                >
                  Create a new token
                </a>{' '}
                with repo, user:email, and read:user scopes
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !token.trim()}
              className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Authenticating...' : 'Login with Token'}
            </button>
          </form>

          {/* Demo Mode */}
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleDemoMode}
              className="w-full text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
            >
              Continue without login (limited features)
            </button>
          </div>
        </div>

        {/* Help Text */}
        <div className="mt-6 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
            Why login?
          </h4>
          <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
            <li>• Higher API rate limits (5000 vs 60 requests/hour)</li>
            <li>• Save and bookmark issues</li>
            <li>• Personalized recommendations</li>
            <li>• Access to private repositories</li>
          </ul>
        </div>
      </div>
    </div>
  );
}