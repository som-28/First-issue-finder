# GitHub First Issue Finder

A modern web application designed to help new open-source contributors easily discover beginner-friendly issues across GitHub repositories. Built with React, TypeScript, and Tailwind CSS.

## ✨ Features

### Core Functionality
- **🔍 Smart Issue Search**: Find issues labeled with beginner-friendly tags like "good first issue", "help wanted", etc.
- **🎯 Advanced Filtering**: Filter by programming language, repository stars, labels, and more
- **📊 Repository Information**: View repository details, stars, and last activity
- **🔖 Save for Later**: Bookmark interesting issues to review later
- **🌐 GitHub Integration**: Direct links to view and work on issues

### User Experience
- **🌓 Dark/Light Theme**: Toggle between themes for comfortable viewing
- **📱 Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **⚡ Fast Search**: Powered by GitHub's search API for quick results
- **🔄 Real-time Updates**: Fresh data from GitHub's live API

### Contributor Guidance
- **📚 Getting Started Guide**: Step-by-step instructions for new contributors
- **💡 Beginner Tips**: Helpful advice for making your first contribution
- **🛠️ Git Workflow**: Learn the proper fork, clone, and pull request process
- **📖 Best Practices**: Code style, testing, and documentation guidelines

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- GitHub Personal Access Token (optional, for higher rate limits)

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to `http://localhost:5173`

### GitHub Authentication

**Option 1: OAuth Login (Recommended)**

For the best user experience, set up GitHub OAuth:

1. Create a GitHub OAuth App at [GitHub Developer Settings](https://github.com/settings/developers)
2. Copy `.env.example` to `.env` and add your OAuth credentials
3. See `GITHUB_OAUTH_SETUP.md` for detailed instructions

**Option 2: Personal Access Token (Fallback)**

If OAuth is not configured, you can use a Personal Access Token:

1. Go to GitHub Settings > Developer settings > Personal access tokens
2. Generate a new token with `repo`, `user:email`, and `read:user` scopes
3. Click "Login with GitHub" and enter your token when prompted

## 🛠️ Tech Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom design system
- **Build Tool**: Vite for fast development and building
- **Icons**: Heroicons for consistent iconography
- **API**: GitHub REST API via Octokit
- **State Management**: React Context + useReducer

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Header.tsx      # App header with theme toggle and auth
│   ├── SearchFilters.tsx # Issue search and filtering interface
│   ├── IssueCard.tsx   # Individual issue display component
│   ├── IssueList.tsx   # List of issues with pagination
│   ├── Sidebar.tsx     # Navigation and saved issues
│   ├── GettingStartedGuide.tsx # Step-by-step contributor guide
│   └── LoadingSpinner.tsx # Loading state component
├── context/            # React Context for state management
│   └── AppContext.tsx  # Global app state and actions
├── services/           # External API integrations
│   └── GitHubService.ts # GitHub API client and methods
├── types/             # TypeScript type definitions
│   └── github.ts      # GitHub API response types
├── App.tsx            # Main application component
├── main.tsx          # Application entry point
└── index.css         # Global styles and Tailwind imports
```

## 🎯 Key Features in Detail

### Search & Filtering
- Search across all public repositories or filter by specific repos/organizations
- Filter by programming language, stars, labels, and creation date
- Sort by relevance, recent activity, or comment count
- Advanced filters for fine-tuned results

### Issue Information
Each issue card displays:
- Repository name and link
- Issue title and description preview
- Labels with proper styling
- Author information
- Creation and last update dates
- Number of comments
- Direct link to GitHub

### Contributor Support
- Interactive getting started guide with progress tracking
- Git command examples for common workflows
- Tips for first-time contributors
- Best practices for open source contribution

### Personalization
- Save interesting issues for later review
- Dark/light theme preference persistence
- GitHub authentication for personalized recommendations
- Local storage for saved preferences

## 🚀 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Vite](https://vitejs.dev/) for blazing fast development
- Styled with [Tailwind CSS](https://tailwindcss.com/) for utility-first design
- Icons by [Heroicons](https://heroicons.com/) for beautiful, consistent icons
- Powered by [GitHub API](https://docs.github.com/en/rest) for real-time data
- Inspired by the open source community's welcoming spirit

---

**Happy contributing! 🎉**
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
