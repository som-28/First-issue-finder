import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MagnifyingGlassIcon, FunnelIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function SearchFilters() {
  const { state, dispatch } = useApp();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [tempFilters, setTempFilters] = useState(state.searchFilters);

  const popularLanguages = state.githubService.getPopularLanguages();
  const beginnerLabels = state.githubService.getBeginnerLabels();

  const handleFilterChange = (key: string, value: any) => {
    setTempFilters(prev => ({ ...prev, [key]: value }));
  };

  const applyFilters = () => {
    dispatch({ type: 'UPDATE_SEARCH_FILTERS', payload: tempFilters });
  };

  const resetFilters = () => {
    const defaultFilters = {
      labels: [],
      sort: 'updated' as const,
      order: 'desc' as const,
    };
    setTempFilters(defaultFilters);
    dispatch({ type: 'UPDATE_SEARCH_FILTERS', payload: defaultFilters });
  };

  const handleLabelToggle = (label: string) => {
    const currentLabels = tempFilters.labels || [];
    const newLabels = currentLabels.includes(label)
      ? currentLabels.filter(l => l !== label)
      : [...currentLabels, label];
    handleFilterChange('labels', newLabels);
  };

  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Search Query */}
        <div className="mb-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search issues by keyword..."
              value={tempFilters.query || ''}
              onChange={(e) => handleFilterChange('query', e.target.value)}
              className="input pl-10"
            />
          </div>
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Quick Filters:
          </span>
          
          {/* Language Filter */}
          <select
            value={tempFilters.language || ''}
            onChange={(e) => handleFilterChange('language', e.target.value || undefined)}
            className="input w-auto min-w-[120px]"
          >
            <option value="">All Languages</option>
            {popularLanguages.map(lang => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>

          {/* Sort Filter */}
          <select
            value={tempFilters.sort || 'updated'}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="input w-auto min-w-[120px]"
          >
            <option value="updated">Recently Updated</option>
            <option value="created">Recently Created</option>
            <option value="comments">Most Commented</option>
          </select>

          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="btn-secondary flex items-center space-x-2"
          >
            <FunnelIcon className="w-4 h-4" />
            <span>Advanced</span>
          </button>

          {/* Apply/Reset Buttons */}
          <div className="flex space-x-2 ml-auto">
            <button onClick={resetFilters} className="btn-secondary">
              Reset
            </button>
            <button onClick={applyFilters} className="btn-primary">
              Apply Filters
            </button>
          </div>
        </div>

        {/* Advanced Filters */}
        {showAdvanced && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-4">
            {/* Labels */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Labels
              </label>
              <div className="flex flex-wrap gap-2">
                {beginnerLabels.map(label => (
                  <button
                    key={label}
                    onClick={() => handleLabelToggle(label)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      tempFilters.labels?.includes(label)
                        ? 'bg-primary-100 text-primary-800 border-primary-300 dark:bg-primary-900 dark:text-primary-200'
                        : 'bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    } border`}
                  >
                    {label}
                    {tempFilters.labels?.includes(label) && (
                      <XMarkIcon className="w-3 h-3 ml-1 inline" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Repository and Organization */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Repository (owner/repo)
                </label>
                <input
                  type="text"
                  placeholder="e.g., facebook/react"
                  value={tempFilters.repository || ''}
                  onChange={(e) => handleFilterChange('repository', e.target.value || undefined)}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Organization
                </label>
                <input
                  type="text"
                  placeholder="e.g., microsoft"
                  value={tempFilters.organization || ''}
                  onChange={(e) => handleFilterChange('organization', e.target.value || undefined)}
                  className="input"
                />
              </div>
            </div>

            {/* Stars Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Minimum Stars
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={tempFilters.minStars || ''}
                  onChange={(e) => handleFilterChange('minStars', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="input"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Maximum Stars
                </label>
                <input
                  type="number"
                  placeholder="No limit"
                  value={tempFilters.maxStars || ''}
                  onChange={(e) => handleFilterChange('maxStars', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="input"
                />
              </div>
            </div>

            {/* Since Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Created Since
              </label>
              <input
                type="date"
                value={tempFilters.since || ''}
                onChange={(e) => handleFilterChange('since', e.target.value || undefined)}
                className="input w-auto"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}