import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import IssueCard from './IssueCard';
import LoadingSpinner from './LoadingSpinner';
import type { GitHubIssue } from '../types/github';

export default function IssueList() {
  const { state } = useApp();
  const [issues, setIssues] = useState<GitHubIssue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);

  const fetchIssues = async (page = 1, append = false) => {
    setLoading(true);
    setError(null);

    try {
      const result = await state.githubService.searchIssues(
        state.searchFilters,
        page,
        30
      );

      setIssues(prev => append ? [...prev, ...result.issues] : result.issues);
      setTotalCount(result.totalCount);
      setHasNextPage(result.hasNextPage);
      setCurrentPage(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch issues');
      console.error('Error fetching issues:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch issues when filters change
  useEffect(() => {
    fetchIssues();
  }, [state.searchFilters]);

  const handleLoadMore = () => {
    if (!loading && hasNextPage) {
      fetchIssues(currentPage + 1, true);
    }
  };

  const handleRetry = () => {
    fetchIssues(1);
  };

  if (loading && issues.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && issues.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 max-w-md mx-auto">
          <h3 className="text-lg font-medium text-red-800 dark:text-red-400 mb-2">
            Error Loading Issues
          </h3>
          <p className="text-red-600 dark:text-red-300 text-sm mb-4">
            {error}
          </p>
          <button
            onClick={handleRetry}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (issues.length === 0 && !loading) {
    return (
      <div className="text-center py-12">
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8 max-w-md mx-auto">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No Issues Found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
            Try adjusting your search filters or check back later for new issues.
          </p>
          <button
            onClick={() => fetchIssues()}
            className="btn-primary"
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Results Summary */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          {totalCount > 0 ? (
            <>
              Found {totalCount.toLocaleString()} issue{totalCount !== 1 ? 's' : ''}
              {state.searchFilters.language && (
                <span className="text-gray-600 dark:text-gray-400">
                  {' '}in {state.searchFilters.language}
                </span>
              )}
            </>
          ) : (
            'Search Results'
          )}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Showing {issues.length} of {totalCount.toLocaleString()} results
        </p>
      </div>

      {/* Issues Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} />
        ))}
      </div>

      {/* Load More Button */}
      {hasNextPage && (
        <div className="text-center">
          <button
            onClick={handleLoadMore}
            disabled={loading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" />
                <span>Loading...</span>
              </>
            ) : (
              <span>Load More Issues</span>
            )}
          </button>
        </div>
      )}

      {/* Error Message for Load More */}
      {error && issues.length > 0 && (
        <div className="text-center mt-4">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 max-w-md mx-auto">
            <p className="text-red-600 dark:text-red-300 text-sm mb-2">
              {error}
            </p>
            <button
              onClick={handleLoadMore}
              className="btn-secondary text-sm"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}