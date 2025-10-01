import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import SimpleGitHubOAuth from '../services/SimpleGitHubOAuth';

export default function OAuthCallback() {
  const navigate = useNavigate();
  const { dispatch } = useApp();
  const oauthService = new SimpleGitHubOAuth();

  useEffect(() => {
    const handleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const error = urlParams.get('error');

      if (error) {
        console.error('OAuth error:', error);
        navigate('/?error=oauth_failed');
        return;
      }

      if (code && state) {
        try {
          const result = await oauthService.handleCallback(code, state);
          
          if (result.success && result.token && result.user) {
            dispatch({ type: 'SET_GITHUB_TOKEN', payload: result.token });
            dispatch({ type: 'SET_USER', payload: result.user });
            navigate('/?success=oauth_login');
          } else {
            navigate('/?error=oauth_failed');
          }
        } catch (error) {
          console.error('Callback handling error:', error);
          navigate('/?error=oauth_failed');
        }
      } else {
        navigate('/?error=invalid_callback');
      }
    };

    handleCallback();
  }, [navigate, dispatch, oauthService]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600 dark:text-gray-400">
          Completing GitHub authentication...
        </p>
      </div>
    </div>
  );
}