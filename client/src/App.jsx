import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Jobs from './pages/Jobs';
import Upload from './pages/Upload';
import Ranking from './pages/Ranking';
import CandidateDetail from './pages/CandidateDetail';
import MyApplications from './pages/MyApplications';
import AIChatbot from './components/AIChatbot';

/**
 * Protected Route wrapper — redirects to login if not authenticated.
 * Optionally restricts by role.
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading, isHR, isCandidate } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-navy-950">
        <div className="relative">
          <div className="w-10 h-10 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
          <div className="absolute inset-0 w-10 h-10 rounded-full animate-glow-pulse" />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  // Role-based redirects
  if (requiredRole === 'hr' && !isHR) {
    return <Navigate to="/my-applications" replace />;
  }
  if (requiredRole === 'candidate' && !isCandidate) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

/**
 * Layout wrapper — includes sidebar for authenticated pages.
 */
const AppLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-navy-950 bg-mesh">
      <Sidebar />
      <main className="lg:ml-[260px] min-h-screen pt-14 lg:pt-0">
        {children}
      </main>
    </div>
  );
};

/**
 * Page transition animation wrapper.
 */
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

/**
 * Main App component — all routes defined here with role-based access.
 */
const App = () => {
  const location = useLocation();

  return (
    <>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* === HR Only Routes === */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiredRole="hr">
              <AppLayout>
                <PageTransition><Dashboard /></PageTransition>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/ranking"
          element={
            <ProtectedRoute requiredRole="hr">
              <AppLayout>
                <PageTransition><Ranking /></PageTransition>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidates/:id"
          element={
            <ProtectedRoute requiredRole="hr">
              <AppLayout>
                <PageTransition><CandidateDetail /></PageTransition>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload"
          element={
            <ProtectedRoute requiredRole="hr">
              <AppLayout>
                <PageTransition><Upload /></PageTransition>
              </AppLayout>
            </ProtectedRoute>
          }
        />

        {/* === Candidate Only Routes === */}
        <Route
          path="/my-applications"
          element={
            <ProtectedRoute requiredRole="candidate">
              <AppLayout>
                <PageTransition><MyApplications /></PageTransition>
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/apply"
          element={
            <ProtectedRoute requiredRole="candidate">
              <AppLayout>
                <PageTransition><Upload /></PageTransition>
              </AppLayout>
            </ProtectedRoute>
          }
        />

        {/* === Shared Routes (both roles) === */}
        <Route
          path="/jobs"
          element={
            <ProtectedRoute>
              <AppLayout>
                <PageTransition><Jobs /></PageTransition>
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
      <AIChatbot />
    </>
  );
};

export default App;
