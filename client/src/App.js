import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Roadmap from './pages/Roadmap';
import ProblemList from './pages/ProblemList';
import AllProblems from './pages/AllProblems';
import ProblemDetail from './pages/ProblemDetail';
import Progress from './pages/Progress';
import Revision from './pages/Revision';
import Settings from './pages/Settings';
import Companies from './pages/Companies';
import CompanyProblems from './pages/CompanyProblems';
import Interview from './pages/Interview';
import PatternMode from './pages/PatternMode';
import Flashcards from './pages/Flashcards';
import TopicNotes from './pages/TopicNotes';
import SystemDesign from './pages/SystemDesign';
import SystemDesignList from './pages/SystemDesignList';
import SystemDesignDetail from './pages/SystemDesignDetail';
import Behavioral from './pages/Behavioral';
import StudyPlan from './pages/StudyPlan';
import InterviewExp from './pages/InterviewExp';
import LLD from './pages/LLD';
import LLDList from './pages/LLDList';
import LLDDetail from './pages/LLDDetail';
import ComplexityDrill from './pages/ComplexityDrill';
import JSReact from './pages/JSReact';
import JSConceptList from './pages/JSConceptList';
import JSConceptDetail from './pages/JSConceptDetail';
import CaseStudies from './pages/CaseStudies';
import CaseStudyDetail from './pages/CaseStudyDetail';
import './styles/global.css';
import { ThemeProvider } from './context/ThemeContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!user) return <Navigate to="/login" />;
  return <Layout>{children}</Layout>;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (user) return <Navigate to="/dashboard" />;
  return children;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/dashboard" />} />
    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

    {/* DSA */}
    <Route path="/roadmap" element={<ProtectedRoute><Roadmap /></ProtectedRoute>} />
    <Route path="/roadmap/:topicSlug/notes" element={<ProtectedRoute><TopicNotes /></ProtectedRoute>} />
    <Route path="/roadmap/:topicSlug" element={<ProtectedRoute><ProblemList /></ProtectedRoute>} />
    <Route path="/problems" element={<ProtectedRoute><AllProblems /></ProtectedRoute>} />
    <Route path="/problem/:slug" element={<ProtectedRoute><ProblemDetail /></ProtectedRoute>} />

    {/* System Design — specific routes BEFORE param routes */}
    <Route path="/system-design/question/:slug" element={<ProtectedRoute><SystemDesignDetail /></ProtectedRoute>} />
    <Route path="/system-design/:topicSlug" element={<ProtectedRoute><SystemDesignList /></ProtectedRoute>} />
    <Route path="/system-design" element={<ProtectedRoute><SystemDesign /></ProtectedRoute>} />

    {/* LLD — specific routes BEFORE param routes */}
    <Route path="/lld/question/:slug" element={<ProtectedRoute><LLDDetail /></ProtectedRoute>} />
    <Route path="/lld/:topicSlug" element={<ProtectedRoute><LLDList /></ProtectedRoute>} />
    <Route path="/lld" element={<ProtectedRoute><LLD /></ProtectedRoute>} />

    {/* JavaScript — specific routes BEFORE param routes */}
    <Route path="/js/concept/:slug" element={<ProtectedRoute><JSConceptDetail /></ProtectedRoute>} />
    <Route path="/js/:topicSlug" element={<ProtectedRoute><JSConceptList /></ProtectedRoute>} />
    <Route path="/js" element={<ProtectedRoute><JSReact module="js" /></ProtectedRoute>} />

    {/* React — specific routes BEFORE param routes */}
    <Route path="/react/concept/:slug" element={<ProtectedRoute><JSConceptDetail /></ProtectedRoute>} />
    <Route path="/react/:topicSlug" element={<ProtectedRoute><JSConceptList /></ProtectedRoute>} />
    <Route path="/react" element={<ProtectedRoute><JSReact module="react" /></ProtectedRoute>} />

    {/* Behavioral */}
    <Route path="/behavioral" element={<ProtectedRoute><Behavioral /></ProtectedRoute>} />

    {/* Practice */}
    <Route path="/flashcards" element={<ProtectedRoute><Flashcards /></ProtectedRoute>} />
    <Route path="/pattern" element={<ProtectedRoute><PatternMode /></ProtectedRoute>} />
    <Route path="/interview" element={<ProtectedRoute><Interview /></ProtectedRoute>} />
    <Route path="/complexity" element={<ProtectedRoute><ComplexityDrill /></ProtectedRoute>} />
    <Route path="/companies/:company" element={<ProtectedRoute><CompanyProblems /></ProtectedRoute>} />
    <Route path="/companies" element={<ProtectedRoute><Companies /></ProtectedRoute>} />

    {/* Track */}
    <Route path="/progress" element={<ProtectedRoute><Progress /></ProtectedRoute>} />
    <Route path="/study-plan" element={<ProtectedRoute><StudyPlan /></ProtectedRoute>} />
    <Route path="/interview-exp" element={<ProtectedRoute><InterviewExp /></ProtectedRoute>} />
    <Route path="/revision" element={<ProtectedRoute><Revision /></ProtectedRoute>} />

    {/* Case Studies */}
    <Route path="/case-studies/:slug" element={<ProtectedRoute><CaseStudyDetail /></ProtectedRoute>} />
    <Route path="/case-studies" element={<ProtectedRoute><CaseStudies /></ProtectedRoute>} />

    {/* Settings */}
    <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

    {/* 404 fallback */}
    <Route path="*" element={<Navigate to="/dashboard" />} />
  </Routes>
);

function App() {
  return (
    <ThemeProvider>
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <Toaster
            position="bottom-right"
            gutter={8}
            toastOptions={{
              duration: 2000,
              style: { background: '#1a1a1a', color: '#e8e8e8', border: '1px solid #2a2a2a', fontSize: '14px' },
              success: { iconTheme: { primary: '#00b8a3', secondary: '#0a0a0a' } },
              error: { iconTheme: { primary: '#ef4743', secondary: '#0a0a0a' } },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
