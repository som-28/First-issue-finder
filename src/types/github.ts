export interface GitHubIssue {
  id: number;
  title: string;
  body?: string;
  html_url: string;
  number: number;
  labels: Array<{
    id: number;
    name: string;
    color: string;
  }>;
  user: {
    login: string;
    avatar_url: string;
  };
  repository_url: string;
  created_at: string;
  updated_at: string;
  comments: number;
  state: 'open' | 'closed';
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description?: string;
  html_url: string;
  stargazers_count: number;
  language?: string;
  updated_at: string;
  owner: {
    login: string;
    avatar_url: string;
  };
}

export interface SearchFilters {
  language?: string;
  labels: string[];
  minStars?: number;
  maxStars?: number;
  query?: string;
  sort?: 'created' | 'updated' | 'comments';
  order?: 'asc' | 'desc';
  repository?: string;
  organization?: string;
  since?: string;
}

export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  name?: string;
  email?: string;
  bio?: string;
  public_repos: number;
}

export interface SavedIssue extends GitHubIssue {
  savedAt: string;
  notes?: string;
}