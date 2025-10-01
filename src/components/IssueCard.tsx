import { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { GitHubIssue } from '../types/github';
import { 
  CalendarIcon, 
  ChatBubbleLeftIcon, 
  BookmarkIcon,
  ArrowTopRightOnSquareIcon,
  TagIcon 
} from '@heroicons/react/24/outline';
import { BookmarkIcon as BookmarkSolidIcon } from '@heroicons/react/24/solid';

interface IssueCardProps {
  issue: GitHubIssue;
}

export default function IssueCard({ issue }: IssueCardProps) {
  const { state, dispatch } = useApp();
  const [isExpanded, setIsExpanded] = useState(false);
  
  const isSaved = state.savedIssues.some(saved => saved.id === issue.id);
  const repoName = issue.repository_url.split('/').slice(-2).join('/');
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDescription = () => {
    if (!issue.body) return '';
    const maxLength = isExpanded ? 500 : 150;
    return issue.body.length > maxLength 
      ? issue.body.substring(0, maxLength) + '...'
      : issue.body;
  };

  const handleSaveToggle = () => {
    if (isSaved) {
      dispatch({ type: 'REMOVE_SAVED_ISSUE', payload: issue.id });
    } else {
      dispatch({
        type: 'ADD_SAVED_ISSUE',
        payload: {
          ...issue,
          savedAt: new Date().toISOString(),
        }
      });
    }
  };

  const getLabelColor = (color: string) => {
    // Ensure contrast for dark mode
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null;
    };

    const rgb = hexToRgb(color);
    if (!rgb) return color;

    // Calculate brightness
    const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
    return brightness < 128 ? `#${color}` : `#${color}cc`;
  };

  return (
    <div className="card hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <span className="font-medium">{repoName}</span>
          <span>•</span>
          <span>#{issue.number}</span>
        </div>
        <button
          onClick={handleSaveToggle}
          className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label={isSaved ? 'Remove bookmark' : 'Add bookmark'}
        >
          {isSaved ? (
            <BookmarkSolidIcon className="w-5 h-5 text-primary-600" />
          ) : (
            <BookmarkIcon className="w-5 h-5 text-gray-400" />
          )}
        </button>
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 leading-tight">
        {issue.title}
      </h3>

      {/* Description */}
      {issue.body && (
        <div className="mb-3">
          <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
            {getDescription()}
          </p>
          {issue.body.length > 150 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-primary-600 dark:text-primary-400 text-sm hover:underline mt-1"
            >
              {isExpanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      )}

      {/* Labels */}
      {issue.labels && issue.labels.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {issue.labels.slice(0, 5).map((label) => (
            <span
              key={label.id}
              className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full border"
              style={{
                backgroundColor: `#${label.color}20`,
                borderColor: getLabelColor(label.color),
                color: getLabelColor(label.color),
              }}
            >
              <TagIcon className="w-3 h-3 mr-1" />
              {label.name}
            </span>
          ))}
          {issue.labels.length > 5 && (
            <span className="text-xs text-gray-500 dark:text-gray-400 px-2 py-1">
              +{issue.labels.length - 5} more
            </span>
          )}
        </div>
      )}

      {/* Metadata */}
      <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <img
              src={issue.user.avatar_url}
              alt={issue.user.login}
              className="w-4 h-4 rounded-full"
            />
            <span>@{issue.user.login}</span>
          </div>
          <div className="flex items-center space-x-1">
            <CalendarIcon className="w-4 h-4" />
            <span>{formatDate(issue.updated_at)}</span>
          </div>
          <div className="flex items-center space-x-1">
            <ChatBubbleLeftIcon className="w-4 h-4" />
            <span>{issue.comments}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center">
        <a
          href={issue.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary flex items-center space-x-2"
        >
          <span>View on GitHub</span>
          <ArrowTopRightOnSquareIcon className="w-4 h-4" />
        </a>
        
        <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
          <span>Created {formatDate(issue.created_at)}</span>
        </div>
      </div>
    </div>
  );
}