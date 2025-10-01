import { useState } from 'react';
import { useApp } from '../context/AppContext';
import GitHubOAuthService from '../services/GitHubOAuthService';

export default function QuickLogin() {
  const { state, dispatch } = useApp();
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const oauthService = new GitHubOAuthService();

  const handleQuickStart = () => {
    // Open GitHub token creation in new tab
    window.open(
      'https://github.com/settings/tokens/new?scopes=repo,user:email,read:user&description=GitHub%20First%20Issue%20Finder',
      '_blank'
    );
    setShowTokenInput(true);
  };

  const handleTokenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;

    setLoading(true);
    try {
      const success = await oauthService.loginWithToken(token.trim());
      if (success) {
        const user = oauthService.getStoredUser();
        dispatch({ type: 'SET_GITHUB_TOKEN', payload: token.trim() });
        dispatch({ type: 'SET_USER', payload: user });
        setShowTokenInput(false);
        setToken('');
      } else {
        alert('Invalid token. Please check and try again.');
      }
    } catch (error) {
      alert('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoMode = () => {
    dispatch({ type: 'SET_AUTHENTICATED', payload: false });
  };

  if (state.isAuthenticated && state.user) {
    return null; // User is already logged in
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 mb-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          🚀 Get Started with GitHub
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          Login to unlock higher rate limits, save issues, and get personalized recommendations
        </p>

        {!showTokenInput ? (
          <div className="space-y-3">
            <button
              onClick={handleQuickStart}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
            >
              Quick Login with GitHub
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Creates a secure token in 30 seconds
            </p>
            <button
              onClick={handleDemoMode}
              className="block w-full sm:w-auto text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 mt-2"
            >
              Continue without login
            </button>
          </div>
        ) : (
          <form onSubmit={handleTokenSubmit} className="space-y-3">
            <div className="bg-white dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
              <div className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                <p className="font-medium mb-2">Steps:</p>
                <ol className="list-decimal list-inside space-y-1 text-left">
                  <li>GitHub should have opened in a new tab</li>
                  <li>Click "Generate token" (green button)</li>
                  <li>Copy the token and paste it below</li>
                </ol>
              </div>
              
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your GitHub token here (ghp_...)"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm"
                disabled={loading}
              />
            </div>
            
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={loading || !token.trim()}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-lg transition-colors disabled:cursor-not-allowed"
              >
                {loading ? 'Logging in...' : 'Complete Login'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowTokenInput(false);
                  setToken('');
                }}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}