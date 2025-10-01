import { useState } from 'react';
import { useApp } from '../context/AppContext';
import SimpleGitHubOAuth from '../services/SimpleGitHubOAuth';
import SimpleLoginModal from './SimpleLoginModal';
import { SunIcon, MoonIcon, UserIcon } from '@heroicons/react/24/outline';

export default function Header() {
  const { state, dispatch } = useApp();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const oauthService = new SimpleGitHubOAuth();

  const toggleTheme = () => {
    dispatch({ 
      type: 'SET_THEME', 
      payload: state.theme === 'light' ? 'dark' : 'light' 
    });
  };

  const handleLogin = () => {
    setShowLoginModal(true);
  };

  const handleLogout = () => {
    oauthService.logout();
    dispatch({ type: 'SET_USER', payload: null });
  };

  return (
    <>
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo and Title */}
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">GFI</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  GitHub First Issues
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Find beginner-friendly open source issues
                </p>
              </div>
            </div>

            {/* Right side - Theme toggle and user menu */}
            <div className="flex items-center space-x-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                aria-label="Toggle theme"
              >
                {state.theme === 'light' ? (
                  <MoonIcon className="w-5 h-5" />
                ) : (
                  <SunIcon className="w-5 h-5" />
                )}
              </button>

              {/* User Authentication */}
              {state.isAuthenticated && state.user ? (
                <div className="flex items-center space-x-3">
                  <img
                    src={state.user.avatar_url}
                    alt={state.user.login}
                    className="w-8 h-8 rounded-full"
                  />
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {state.user.name || state.user.login}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      @{state.user.login}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleLogin}
                  className="flex items-center space-x-2 btn-primary"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>Login with GitHub</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Login Modal */}
      <SimpleLoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </>
  );
}