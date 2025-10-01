import { useState } from 'react';
import { useApp } from '../context/AppContext';
import SimpleGitHubOAuth from '../services/SimpleGitHubOAuth';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface SimpleLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SimpleLoginModal({ isOpen, onClose }: SimpleLoginModalProps) {
  const { dispatch } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [token, setToken] = useState('');
  const oauthService = new SimpleGitHubOAuth();

  if (!isOpen) return null;

  const handleOAuthLogin = () => {
    if (!oauthService.isConfigured()) {
      setError('OAuth is not configured. Please use a Personal Access Token instead.');
      return;
    }

    try {
      oauthService.startOAuthFlow();
    } catch (err) {
      setError('Failed to start OAuth flow. Please try using a Personal Access Token.');
    }
  };

  const handleTokenLogin = async () => {
    if (!token.trim()) {
      setError('Please enter a GitHub token');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await oauthService.loginWithToken(token.trim());
      
      if (result.success && result.user) {
        dispatch({ type: 'SET_GITHUB_TOKEN', payload: token.trim() });
        dispatch({ type: 'SET_USER', payload: result.user });
        onClose();
      } else {
        setError('Invalid token or failed to authenticate');
      }
    } catch (err) {
      setError('Authentication failed. Please check your token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Connect to GitHub
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="space-y-4">
          {/* OAuth Login */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Option 1: GitHub OAuth (Recommended)
            </h3>
            <button
              onClick={handleOAuthLogin}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              Continue with GitHub
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Secure login with your GitHub account
            </p>
          </div>

          <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Option 2: Personal Access Token
            </h3>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter your GitHub token"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              onKeyPress={(e) => e.key === 'Enter' && handleTokenLogin()}
            />
            <button
              onClick={handleTokenLogin}
              disabled={loading || !token.trim()}
              className="w-full mt-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-colors"
            >
              {loading ? 'Authenticating...' : 'Login with Token'}
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              <a
                href="https://github.com/settings/tokens/new?scopes=read:user,user:email&description=GitHub%20First%20Issue%20Finder"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-700"
              >
                Create a token
              </a>{' '}
              with 'read:user' and 'user:email' scopes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}