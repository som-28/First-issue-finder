import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import GitHubOAuthService from '../services/GitHubOAuthService';
import LoadingSpinner from './LoadingSpinner';

export default function GitHubCallback() {
  const { dispatch } = useApp();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');
        const error = urlParams.get('error');

        if (error) {
          throw new Error(urlParams.get('error_description') || 'OAuth authorization failed');
        }

        if (!code || !state) {
          throw new Error('Missing authorization code or state parameter');
        }

        const oauthService = new GitHubOAuthService();
        const token = await oauthService.handleCallback(code, state);

        if (token) {
          // Validate token and get user info
          const success = await oauthService.loginWithToken(token);
          
          if (success) {
            const user = oauthService.getStoredUser();
            dispatch({ type: 'SET_GITHUB_TOKEN', payload: token });
            dispatch({ type: 'SET_USER', payload: user });
            setStatus('success');
            
            // Redirect back to main app after 2 seconds
            setTimeout(() => {
              window.location.href = '/';
            }, 2000);
          } else {
            throw new Error('Failed to validate GitHub token');
          }
        } else {
          throw new Error('Failed to exchange code for access token');
        }
      } catch (err) {
        console.error('OAuth callback error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error occurred');
        setStatus('error');
      }
    };

    // If this component is loaded in a popup, send message to parent
    if (window.opener) {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const error = urlParams.get('error');

        if (error) {
          window.opener.postMessage({
            type: 'GITHUB_OAUTH_ERROR',
            error: urlParams.get('error_description') || 'OAuth authorization failed'
          }, window.location.origin);
        } else if (code) {
          // Handle the callback and send success message
          handleCallback().then(() => {
            if (status === 'success') {
              window.opener.postMessage({
                type: 'GITHUB_OAUTH_SUCCESS',
                token: new GitHubOAuthService().getStoredToken()
              }, window.location.origin);
            }
          });
          return;
        }
      } catch (error) {
        window.opener.postMessage({
          type: 'GITHUB_OAUTH_ERROR',
          error: 'Failed to process OAuth callback'
        }, window.location.origin);
      }
      window.close();
      return;
    }

    // Handle callback in main window
    handleCallback();
  }, [dispatch, status]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
            Completing GitHub Login...
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Please wait while we complete your authentication.
          </p>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
            Successfully Logged In!
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Redirecting you back to the app...
          </p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </div>
          <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
            Login Failed
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            {error}
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="mt-4 btn-primary"
          >
            Back to App
          </button>
        </div>
      </div>
    );
  }

  return null;
}