import { useState } from 'react';
import { 
  ChevronDownIcon, 
  ChevronRightIcon,
  CodeBracketIcon,
  DocumentTextIcon,
  CommandLineIcon,
  CheckCircleIcon 
} from '@heroicons/react/24/outline';

const gettingStartedSteps = [
  {
    id: 'find-issue',
    title: 'Find an Issue',
    description: 'Look for issues labeled with "good first issue" or "help wanted"',
    tips: [
      'Start with simpler issues like documentation fixes',
      'Read the issue description carefully',
      'Check if someone is already working on it',
      'Look for issues in projects you use or find interesting'
    ]
  },
  {
    id: 'understand-project',
    title: 'Understand the Project',
    description: 'Learn about the project structure and contribution guidelines',
    tips: [
      'Read the README.md file thoroughly',
      'Check for CONTRIBUTING.md guidelines',
      'Look at recent pull requests to understand the style',
      'Set up the development environment locally'
    ]
  },
  {
    id: 'fork-clone',
    title: 'Fork & Clone',
    description: 'Create your own copy of the repository',
    tips: [
      'Fork the repository to your GitHub account',
      'Clone your fork to your local machine',
      'Set up the original repo as upstream remote',
      'Create a new branch for your changes'
    ],
    code: `# Clone your fork
git clone https://github.com/YOUR_USERNAME/REPO_NAME.git
cd REPO_NAME

# Add upstream remote
git remote add upstream https://github.com/ORIGINAL_OWNER/REPO_NAME.git

# Create a new branch
git checkout -b fix-issue-123`
  },
  {
    id: 'make-changes',
    title: 'Make Changes',
    description: 'Implement your solution following project conventions',
    tips: [
      'Keep changes focused and minimal',
      'Follow the existing code style',
      'Add tests if required',
      'Update documentation if needed'
    ]
  },
  {
    id: 'test-commit',
    title: 'Test & Commit',
    description: 'Verify your changes work and commit them',
    tips: [
      'Run existing tests to ensure nothing breaks',
      'Test your changes thoroughly',
      'Write clear, descriptive commit messages',
      'Follow the project\'s commit message format'
    ],
    code: `# Run tests
npm test

# Stage and commit changes
git add .
git commit -m "Fix issue #123: Add proper error handling"

# Push to your fork
git push origin fix-issue-123`
  },
  {
    id: 'create-pr',
    title: 'Create Pull Request',
    description: 'Submit your changes for review',
    tips: [
      'Use a clear, descriptive title',
      'Reference the issue number in the description',
      'Explain what you changed and why',
      'Be responsive to feedback and reviews'
    ]
  }
];

export default function GettingStartedGuide() {
  const [expandedStep, setExpandedStep] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

  const toggleStep = (stepId: string) => {
    setExpandedStep(expandedStep === stepId ? null : stepId);
  };

  const toggleCompleted = (stepId: string) => {
    setCompletedSteps(prev => 
      prev.includes(stepId) 
        ? prev.filter(id => id !== stepId)
        : [...prev, stepId]
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
          <DocumentTextIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Getting Started Guide
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Step-by-step guide for new contributors
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {gettingStartedSteps.map((step, index) => {
          const isExpanded = expandedStep === step.id;
          const isCompleted = completedSteps.includes(step.id);

          return (
            <div key={step.id} className="border border-gray-200 dark:border-gray-700 rounded-lg">
              <button
                onClick={() => toggleStep(step.id)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCompleted(step.id);
                    }}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isCompleted
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-gray-300 dark:border-gray-600 hover:border-green-500'
                    }`}
                  >
                    {isCompleted && <CheckCircleIcon className="w-4 h-4" />}
                  </button>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      {index + 1}.
                    </span>
                    <h3 className={`font-medium ${
                      isCompleted 
                        ? 'text-green-600 dark:text-green-400 line-through' 
                        : 'text-gray-900 dark:text-white'
                    }`}>
                      {step.title}
                    </h3>
                  </div>
                </div>
                {isExpanded ? (
                  <ChevronDownIcon className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                )}
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-gray-600 dark:text-gray-300 mb-4 pt-4">
                    {step.description}
                  </p>

                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                      Tips:
                    </h4>
                    <ul className="space-y-2">
                      {step.tips.map((tip, tipIndex) => (
                        <li key={tipIndex} className="flex items-start space-x-2 text-sm text-gray-600 dark:text-gray-300">
                          <span className="text-primary-500 mt-1">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>

                    {step.code && (
                      <div className="mt-4">
                        <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-2 flex items-center space-x-2">
                          <CodeBracketIcon className="w-4 h-4" />
                          <span>Example Commands:</span>
                        </h4>
                        <pre className="bg-gray-900 dark:bg-gray-950 text-gray-100 p-3 rounded-lg text-sm overflow-x-auto">
                          <code>{step.code}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="flex items-start space-x-3">
          <CommandLineIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
          <div>
            <h3 className="font-medium text-blue-900 dark:text-blue-100 text-sm">
              Remember
            </h3>
            <p className="text-blue-700 dark:text-blue-300 text-sm mt-1">
              Don't be afraid to ask questions! Most open source communities are welcoming and happy to help newcomers. 
              Use issue comments, discussions, or community channels if you need guidance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}