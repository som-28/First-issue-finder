import { Octokit } from '@octokit/rest';
import type { GitHubIssue, GitHubRepository, SearchFilters, GitHubUser } from '../types/github';

class GitHubService {
  private octokit: Octokit;

  constructor(token?: string) {
    this.octokit = new Octokit({
      auth: token,
    });
  }

  setToken(token: string) {
    this.octokit = new Octokit({
      auth: token,
    });
  }

  async searchIssues(filters: SearchFilters, page = 1, perPage = 30): Promise<{
    issues: GitHubIssue[];
    totalCount: number;
    hasNextPage: boolean;
  }> {
    try {
      let query = 'is:issue is:open';
      
      // Add beginner-friendly labels
      const beginnerLabels = [
        'good first issue',
        'help wanted',
        'beginner friendly',
        'first-timers-only',
        'up for grabs',
        'easy',
        'starter',
        'newcomer'
      ];
      
      if (filters.labels.length > 0) {
        const labelQuery = filters.labels.map(label => `label:"${label}"`).join(' ');
        query += ` ${labelQuery}`;
      } else {
        // Default to beginner-friendly labels
        const defaultLabels = beginnerLabels.slice(0, 3).map(label => `label:"${label}"`).join(' OR ');
        query += ` (${defaultLabels})`;
      }

      if (filters.language) {
        query += ` language:${filters.language}`;
      }

      if (filters.repository) {
        query += ` repo:${filters.repository}`;
      }

      if (filters.organization) {
        query += ` org:${filters.organization}`;
      }

      if (filters.query) {
        query += ` ${filters.query}`;
      }

      if (filters.minStars) {
        query += ` stars:>=${filters.minStars}`;
      }

      if (filters.maxStars) {
        query += ` stars:<=${filters.maxStars}`;
      }

      if (filters.since) {
        query += ` created:>=${filters.since}`;
      }

      const response = await this.octokit.rest.search.issuesAndPullRequests({
        q: query,
        sort: filters.sort || 'updated',
        order: filters.order || 'desc',
        page,
        per_page: perPage,
      });

      const issues = response.data.items
        .filter(item => !item.pull_request) // Filter out pull requests
        .map(item => ({
          id: item.id,
          title: item.title,
          body: item.body,
          html_url: item.html_url,
          number: item.number,
          labels: item.labels?.map(label => ({
            id: typeof label === 'object' && label !== null ? (label as any).id : 0,
            name: typeof label === 'string' ? label : (label as any).name,
            color: typeof label === 'object' && label !== null ? (label as any).color || 'gray' : 'gray',
          })) || [],
          user: {
            login: item.user?.login || 'unknown',
            avatar_url: item.user?.avatar_url || '',
          },
          repository_url: item.repository_url,
          created_at: item.created_at,
          updated_at: item.updated_at,
          comments: item.comments,
          state: item.state as 'open' | 'closed',
        }));

      return {
        issues,
        totalCount: response.data.total_count,
        hasNextPage: response.data.items.length === perPage,
      };
    } catch (error) {
      console.error('Error searching issues:', error);
      throw new Error('Failed to search issues');
    }
  }

  async getRepository(owner: string, repo: string): Promise<GitHubRepository> {
    try {
      const response = await this.octokit.rest.repos.get({
        owner,
        repo,
      });

      return {
        id: response.data.id,
        name: response.data.name,
        full_name: response.data.full_name,
        description: response.data.description || undefined,
        html_url: response.data.html_url,
        stargazers_count: response.data.stargazers_count,
        language: response.data.language || undefined,
        updated_at: response.data.updated_at,
        owner: {
          login: response.data.owner.login,
          avatar_url: response.data.owner.avatar_url,
        },
      };
    } catch (error) {
      console.error('Error fetching repository:', error);
      throw new Error('Failed to fetch repository');
    }
  }

  async getUser(): Promise<GitHubUser | null> {
    try {
      const response = await this.octokit.rest.users.getAuthenticated();
      return {
        login: response.data.login,
        id: response.data.id,
        avatar_url: response.data.avatar_url,
        name: response.data.name || undefined,
        email: response.data.email || undefined,
        bio: response.data.bio || undefined,
        public_repos: response.data.public_repos,
      };
    } catch (error) {
      console.error('Error fetching user:', error);
      return null;
    }
  }

  async getRepositoryContributingGuide(owner: string, repo: string): Promise<string | null> {
    try {
      // Try to get CONTRIBUTING.md
      const contributingResponse = await this.octokit.rest.repos.getContent({
        owner,
        repo,
        path: 'CONTRIBUTING.md',
      });

      if ('content' in contributingResponse.data) {
        return atob(contributingResponse.data.content);
      }
    } catch (error) {
      // If CONTRIBUTING.md doesn't exist, try README.md
      try {
        const readmeResponse = await this.octokit.rest.repos.getContent({
          owner,
          repo,
          path: 'README.md',
        });

        if ('content' in readmeResponse.data) {
          return atob(readmeResponse.data.content);
        }
      } catch (readmeError) {
        console.log('No contributing guide or README found');
      }
    }
    return null;
  }

  async getUserStarredRepos(): Promise<GitHubRepository[]> {
    try {
      const response = await this.octokit.rest.activity.listReposStarredByAuthenticatedUser({
        per_page: 50,
      });

      return response.data.map(repo => ({
        id: repo.id,
        name: repo.name,
        full_name: repo.full_name,
        description: repo.description || undefined,
        html_url: repo.html_url,
        stargazers_count: repo.stargazers_count,
        language: repo.language || undefined,
        updated_at: repo.updated_at || new Date().toISOString(),
        owner: {
          login: repo.owner.login,
          avatar_url: repo.owner.avatar_url,
        },
      }));
    } catch (error) {
      console.error('Error fetching starred repos:', error);
      return [];
    }
  }

  getPopularLanguages(): string[] {
    return [
      'JavaScript',
      'TypeScript',
      'Python',
      'Java',
      'Go',
      'Rust',
      'C++',
      'C#',
      'PHP',
      'Ruby',
      'Swift',
      'Kotlin',
      'Dart',
      'Scala',
      'HTML',
      'CSS',
      'Vue',
      'React',
      'Angular',
    ];
  }

  getBeginnerLabels(): string[] {
    return [
      'good first issue',
      'help wanted',
      'beginner friendly',
      'first-timers-only',
      'up for grabs',
      'easy',
      'starter',
      'newcomer',
      'hacktoberfest',
      'documentation',
    ];
  }
}

export default GitHubService;