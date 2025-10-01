import { Octokit } from '@octokit/rest';
import type { GitHubUser } from '../types/github';

class SimpleGitHubOAuth {
  private clientId: string;
  private redirectUri: string;

  constructor() {
    this.clientId = import.meta.env.VITE_GITHUB_CLIENT_ID || '';
    this.redirectUri = import.meta.env.VITE_GITHUB_REDIRECT_URI || window.location.origin + '/auth/callback';
  }

  // Check if OAuth is properly configured
  isConfigured(): boolean {
    return !!(this.clientId && this.clientId !== 'your_github_client_id');
  }

  // Start OAuth flow by redirecting to GitHub
  startOAuthFlow(): void {
    if (!this.isConfigured()) {
      throw new Error('OAuth not configured');
    }

    const state = this.generateState();
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: 'read:user user:email',
      state: state,
      allow_signup: 'true'
    });

    const authUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;
    window.location.href = authUrl;
  }

  // Handle callback from GitHub OAuth
  async handleCallback(code: string, state: string): Promise<{ success: boolean; token?: string; user?: GitHubUser }> {
    try {
      // Verify state parameter
      if (!this.verifyState(state)) {
        return { success: false };
      }

      // For demo purposes, we'll use the code as the token
      // In production, you'd exchange the code for a token on your backend
      console.warn('Note: In production, exchange the code for a token on your backend');
      
      // Validate the token works
      const octokit = new Octokit({ auth: code });
      const { data: user } = await octokit.rest.users.getAuthenticated();
      
      // Store user data
      localStorage.setItem('github_token', code);
      localStorage.setItem('github_user', JSON.stringify(user));
      
      return { 
        success: true, 
        token: code, 
        user: {
          login: user.login,
          id: user.id,
          name: user.name || user.login,
          avatar_url: user.avatar_url,
          email: user.email || undefined,
          bio: user.bio || undefined,
          public_repos: user.public_repos
        }
      };
    } catch (error) {
      console.error('OAuth callback error:', error);
      return { success: false };
    }
  }

  // Login with a Personal Access Token
  async loginWithToken(token: string): Promise<{ success: boolean; user?: GitHubUser }> {
    try {
      const octokit = new Octokit({ auth: token });
      const { data: user } = await octokit.rest.users.getAuthenticated();
      
      // Store user data
      localStorage.setItem('github_token', token);
      localStorage.setItem('github_user', JSON.stringify(user));
      
      return { 
        success: true, 
        user: {
          login: user.login,
          id: user.id,
          name: user.name || user.login,
          avatar_url: user.avatar_url,
          email: user.email || undefined,
          bio: user.bio || undefined,
          public_repos: user.public_repos
        }
      };
    } catch (error) {
      console.error('Token login error:', error);
      return { success: false };
    }
  }

  // Get stored user
  getStoredUser(): GitHubUser | null {
    const userData = localStorage.getItem('github_user');
    return userData ? JSON.parse(userData) : null;
  }

  // Get stored token
  getStoredToken(): string | null {
    return localStorage.getItem('github_token');
  }

  // Logout
  logout(): void {
    localStorage.removeItem('github_token');
    localStorage.removeItem('github_user');
  }

  // Generate a random state parameter for security
  private generateState(): string {
    const state = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    sessionStorage.setItem('github_oauth_state', state);
    return state;
  }

  // Verify the state parameter
  private verifyState(state: string): boolean {
    const storedState = sessionStorage.getItem('github_oauth_state');
    sessionStorage.removeItem('github_oauth_state');
    return storedState === state;
  }
}

export default SimpleGitHubOAuth;