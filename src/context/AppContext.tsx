import React, { createContext, useContext, useReducer, useEffect } from 'react';
import GitHubService from '../services/GitHubService';
import GitHubOAuthService from '../services/GitHubOAuthService';
import type { GitHubUser, SavedIssue, SearchFilters } from '../types/github';

interface AppState {
  user: GitHubUser | null;
  isAuthenticated: boolean;
  savedIssues: SavedIssue[];
  searchFilters: SearchFilters;
  theme: 'light' | 'dark';
  githubService: GitHubService;
}

type AppAction =
  | { type: 'SET_USER'; payload: GitHubUser | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'ADD_SAVED_ISSUE'; payload: SavedIssue }
  | { type: 'REMOVE_SAVED_ISSUE'; payload: number }
  | { type: 'UPDATE_SEARCH_FILTERS'; payload: Partial<SearchFilters> }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' }
  | { type: 'SET_GITHUB_TOKEN'; payload: string };

const initialState: AppState = {
  user: null,
  isAuthenticated: false,
  savedIssues: [],
  searchFilters: {
    labels: [],
    sort: 'updated',
    order: 'desc',
  },
  theme: 'light',
  githubService: new GitHubService(),
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: action.payload !== null,
      };
    case 'SET_AUTHENTICATED':
      return {
        ...state,
        isAuthenticated: action.payload,
      };
    case 'ADD_SAVED_ISSUE':
      return {
        ...state,
        savedIssues: [...state.savedIssues, action.payload],
      };
    case 'REMOVE_SAVED_ISSUE':
      return {
        ...state,
        savedIssues: state.savedIssues.filter(issue => issue.id !== action.payload),
      };
    case 'UPDATE_SEARCH_FILTERS':
      return {
        ...state,
        searchFilters: { ...state.searchFilters, ...action.payload },
      };
    case 'SET_THEME':
      return {
        ...state,
        theme: action.payload,
      };
    case 'SET_GITHUB_TOKEN':
      state.githubService.setToken(action.payload);
      return state;
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load saved data from localStorage on mount
  useEffect(() => {
    const oauthService = new GitHubOAuthService();
    
    const savedTheme = localStorage.getItem('gfi-theme') as 'light' | 'dark';
    if (savedTheme) {
      dispatch({ type: 'SET_THEME', payload: savedTheme });
    }

    const savedIssues = localStorage.getItem('gfi-saved-issues');
    if (savedIssues) {
      try {
        const parsedIssues = JSON.parse(savedIssues);
        parsedIssues.forEach((issue: SavedIssue) => {
          dispatch({ type: 'ADD_SAVED_ISSUE', payload: issue });
        });
      } catch (error) {
        console.error('Error loading saved issues:', error);
      }
    }

    // Check for existing GitHub authentication
    const token = oauthService.getStoredToken();
    if (token) {
      dispatch({ type: 'SET_GITHUB_TOKEN', payload: token });
      const user = oauthService.getStoredUser();
      if (user) {
        dispatch({ type: 'SET_USER', payload: user });
      } else {
        // Token exists but no user info, try to fetch it
        state.githubService.getUser().then(fetchedUser => {
          if (fetchedUser) {
            dispatch({ type: 'SET_USER', payload: fetchedUser });
            localStorage.setItem('github_user', JSON.stringify(fetchedUser));
          }
        }).catch(error => {
          console.error('Failed to fetch user info:', error);
          // Invalid token, remove it
          oauthService.logout();
        });
      }
    }
  }, []);

  // Save theme to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('gfi-theme', state.theme);
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  // Save issues to localStorage when they change
  useEffect(() => {
    localStorage.setItem('gfi-saved-issues', JSON.stringify(state.savedIssues));
  }, [state.savedIssues]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}