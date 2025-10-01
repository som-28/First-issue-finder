import { useState } from 'react';
import { useApp } from '../context/AppContext';
import GettingStartedGuide from './GettingStartedGuide';
import { 
  BookmarkIcon, 
  LightBulbIcon,
  ChevronRightIcon,
  ChevronDownIcon 
} from '@heroicons/react/24/outline';

export default function Sidebar() {
  const { state } = useApp();
  const [activeSection, setActiveSection] = useState<string>('guide');

  const sections = [
    {
      id: 'guide',
      title: 'Getting Started',
      icon: LightBulbIcon,
      content: <GettingStartedGuide />
    },
    {
      id: 'saved',
      title: 'Saved Issues',
      icon: BookmarkIcon,
      count: state.savedIssues.length,
      content: (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Saved Issues ({state.savedIssues.length})
          </h3>
          {state.savedIssues.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              No saved issues yet. Click the bookmark icon on any issue to save it for later.
            </p>
          ) : (
            <div className="space-y-3">
              {state.savedIssues.slice(0, 5).map(issue => (
                <div key={issue.id} className="border-b border-gray-200 dark:border-gray-700 pb-3 last:border-b-0">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2">
                    {issue.title}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {issue.repository_url.split('/').slice(-2).join('/')} • #{issue.number}
                  </p>
                  <a
                    href={issue.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    View on GitHub
                  </a>
                </div>
              ))}
              {state.savedIssues.length > 5 && (
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  +{state.savedIssues.length - 5} more saved issues
                </p>
              )}
            </div>
          )}
        </div>
      )
    },
    {
      id: 'tips',
      title: 'Beginner Tips',
      icon: LightBulbIcon,
      content: (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
            Beginner Tips
          </h3>
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
              <h4 className="font-medium text-blue-900 dark:text-blue-100 text-sm mb-2">
                🎯 Start Small
              </h4>
              <p className="text-blue-700 dark:text-blue-300 text-sm">
                Begin with documentation fixes, typos, or simple bug fixes before tackling larger features.
              </p>
            </div>
            
            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
              <h4 className="font-medium text-green-900 dark:text-green-100 text-sm mb-2">
                💬 Communicate Early
              </h4>
              <p className="text-green-700 dark:text-green-300 text-sm">
                Comment on issues to let others know you're working on them. Ask questions if anything is unclear.
              </p>
            </div>
            
            <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <h4 className="font-medium text-yellow-900 dark:text-yellow-100 text-sm mb-2">
                🔍 Read the Docs
              </h4>
              <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                Always check README, CONTRIBUTING.md, and issue templates before starting work.
              </p>
            </div>
            
            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
              <h4 className="font-medium text-purple-900 dark:text-purple-100 text-sm mb-2">
                🧪 Test Everything
              </h4>
              <p className="text-purple-700 dark:text-purple-300 text-sm">
                Make sure your changes work and don't break existing functionality before submitting.
              </p>
            </div>
            
            <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
              <h4 className="font-medium text-red-900 dark:text-red-100 text-sm mb-2">
                🎉 Celebrate Progress
              </h4>
              <p className="text-red-700 dark:text-red-300 text-sm">
                Every contribution matters! Be proud of your progress and keep learning.
              </p>
            </div>
          </div>
        </div>
      )
    }
  ];

  const handleSectionToggle = (sectionId: string) => {
    setActiveSection(activeSection === sectionId ? '' : sectionId);
  };

  return (
    <div className="w-full lg:w-80 space-y-4">
      {sections.map(section => {
        const Icon = section.icon;
        const isActive = activeSection === section.id;
        
        return (
          <div key={section.id}>
            <button
              onClick={() => handleSectionToggle(section.id)}
              className="w-full flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="font-medium text-gray-900 dark:text-white">
                  {section.title}
                </span>
                {section.count !== undefined && section.count > 0 && (
                  <span className="bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 text-xs font-medium px-2 py-0.5 rounded-full">
                    {section.count}
                  </span>
                )}
              </div>
              {isActive ? (
                <ChevronDownIcon className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronRightIcon className="w-4 h-4 text-gray-400" />
              )}
            </button>
            
            {isActive && (
              <div className="mt-4">
                {section.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}