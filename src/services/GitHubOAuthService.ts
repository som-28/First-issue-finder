import { Octokit } from '@octokit/rest';

interface GitHubOAuthConfig {
  clientId: string;
  redirectUri: string;
  scope: string[];
}

class GitHubOAuthService {
  private config: GitHubOAuthConfig;

  constructor() {
    this.config = {
      clientId: import.meta.env.VITE_GITHUB_CLIENT_ID || '',
      redirectUri: import.meta.env.VITE_GITHUB_REDIRECT_URI || window.location.origin + '/auth/callback',
      scope: ['read:user', 'user:email', 'public_repo']
    };
  }

  // Check if OAuth is properly configured
  isConfigured(): boolean {
    return !!(this.config.clientId && this.config.clientId !== 'your_github_client_id');
  }

  // Generate the GitHub OAuth authorization URL for device flow
  getAuthUrl(): string {
    // For frontend-only apps, we'll use a different approach
    // Instead of full OAuth, we'll provide a direct link to create a token
    return `https://github.com/settings/tokens/new?scopes=repo,user:email,read:user&description=GitHub%20First%20Issue%20Finder`;
  }

  // Simple GitHub login using GitHub's public API
  async loginWithGitHub(): Promise<boolean> {
    try {
      // Open GitHub in a new window for token creation
      const newWindow = window.open(
        'https://github.com/settings/tokens/new?scopes=repo,user:email,read:user&description=GitHub%20First%20Issue%20Finder',
        'github-token',
        'width=800,height=600,scrollbars=yes,resizable=yes'
      );

      // Show instructions to the user
      return new Promise((resolve) => {
        const modal = this.showTokenInstructions(newWindow, resolve);
        document.body.appendChild(modal);
      });
    } catch (error) {
      console.error('GitHub login failed:', error);
      return false;
    }
  }

  // Show token input instructions
  private showTokenInstructions(githubWindow: Window | null, resolve: (value: boolean) => void): HTMLElement {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Create GitHub Token
        </h3>
        <ol class="text-sm text-gray-600 dark:text-gray-300 space-y-2 mb-4">
          <li>1. Click "Generate token" in the GitHub window</li>
          <li>2. Copy the generated token</li>
          <li>3. Paste it below and click "Login"</li>
        </ol>
        <div class="space-y-3">
          <input
            type="password"
            id="github-token-input"
            placeholder="Paste your GitHub token here"
            class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          />
          <div class="flex space-x-2">
            <button id="token-login-btn" class="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700">
              Login
            </button>
            <button id="token-cancel-btn" class="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400">
              Cancel
            </button>
          </div>
        </div>
      </div>
    `;

    const tokenInput = modal.querySelector('#github-token-input') as HTMLInputElement;
    const loginBtn = modal.querySelector('#token-login-btn') as HTMLButtonElement;
    const cancelBtn = modal.querySelector('#token-cancel-btn') as HTMLButtonElement;

    loginBtn.onclick = async () => {
      const token = tokenInput.value.trim();
      if (token) {
        const success = await this.loginWithToken(token);
        githubWindow?.close();
        document.body.removeChild(modal);
        resolve(success);
      }
    };

    cancelBtn.onclick = () => {
      githubWindow?.close();
      document.body.removeChild(modal);
      resolve(false);
    };

    return modal;
  }

  // Generate a random state parameter for security (kept for compatibility)
  // private generateState(): string {
  //   const state = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  //   sessionStorage.setItem('github_oauth_state', state);
  //   return state;
  // }

  // Verify the state parameter
  private verifyState(state: string): boolean {
    const storedState = sessionStorage.getItem('github_oauth_state');
    sessionStorage.removeItem('github_oauth_state');
    return storedState === state;
  }

  // Handle the OAuth callback
  async handleCallback(code: string, state: string): Promise<string | null> {
    try {
      // Verify state parameter
      if (!this.verifyState(state)) {
        throw new Error('Invalid state parameter');
      }

      // In a real production app, you would exchange the code for an access token
      // on your backend server to keep the client secret secure.
      // For this demo, we'll use a GitHub App or provide instructions for users.
      
      // For now, we'll simulate the token exchange
      // In production, this should be done on your backend:
      const response = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: this.config.clientId,
          client_secret: import.meta.env.VITE_GITHUB_CLIENT_SECRET, // Should be on backend!
          code: code,
        }),
      });

      const data = await response.json();
      
      if (data.access_token) {
        return data.access_token;
      } else {
        throw new Error(data.error_description || 'Failed to get access token');
      }
    } catch (error) {
      console.error('OAuth callback error:', error);
      return null;
    }
  }

  // Start the OAuth flow
  startOAuthFlow(): void {
    const authUrl = this.getAuthUrl();
    window.location.href = authUrl;
  }

  // Alternative: Open OAuth in popup (better UX)
  async startOAuthPopup(): Promise<string | null> {
    return new Promise((resolve) => {
      const authUrl = this.getAuthUrl();
      const popup = window.open(
        authUrl,
        'github-oauth',
        'width=600,height=700,scrollbars=yes,resizable=yes'
      );

      // Listen for the popup to close or receive a message
      const checkClosed = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkClosed);
          resolve(null);
        }
      }, 1000);

      // Listen for messages from the popup
      const messageListener = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        
        if (event.data.type === 'GITHUB_OAUTH_SUCCESS') {
          clearInterval(checkClosed);
          popup?.close();
          window.removeEventListener('message', messageListener);
          resolve(event.data.token);
        } else if (event.data.type === 'GITHUB_OAUTH_ERROR') {
          clearInterval(checkClosed);
          popup?.close();
          window.removeEventListener('message', messageListener);
          resolve(null);
        }
      };

      window.addEventListener('message', messageListener);
    });
  }

  // For development/demo purposes - simplified login
  async loginWithToken(token: string): Promise<boolean> {
    try {
      const octokit = new Octokit({ auth: token });
      const { data } = await octokit.rest.users.getAuthenticated();
      
      // Store the token and user info
      localStorage.setItem('github_token', token);
      localStorage.setItem('github_user', JSON.stringify(data));
      
      return true;
    } catch (error) {
      console.error('Token validation failed:', error);
      return false;
    }
  }

  // Get stored token
  getStoredToken(): string | null {
    return localStorage.getItem('github_token');
  }

  // Get stored user
  getStoredUser(): any | null {
    const user = localStorage.getItem('github_user');
    return user ? JSON.parse(user) : null;
  }

  // Logout
  logout(): void {
    localStorage.removeItem('github_token');
    localStorage.removeItem('github_user');
  }
}

export default GitHubOAuthService;