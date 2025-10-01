import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import SearchFilters from './components/SearchFilters';
import IssueList from './components/IssueList';
import Sidebar from './components/Sidebar';
import QuickLogin from './components/QuickLogin';
import OAuthCallback from './components/OAuthCallback';

function HomePage() {
  return (
    <>
      <Header />
      <SearchFilters />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Login Banner */}
        <QuickLogin />
        
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <main className="flex-1">
            <IssueList />
          </main>
          
          {/* Sidebar */}
          <aside className="lg:order-first">
            <Sidebar />
          </aside>
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <AppProvider>
      <Router basename="/First-issue-finder">
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth/callback" element={<OAuthCallback />} />
          </Routes>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
