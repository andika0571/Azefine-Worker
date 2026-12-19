import React, { Suspense, lazy, useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { DataProvider } from './context/DataContext';
import { Layout } from './components/Layout';
import { AdminRoute, ProtectedRoute } from './src/components/ProtectedRoute';

// Eager Home for fastest initial landing paint
import Home from './pages/Home';

// Lazy-loaded routes for code-splitting
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const Store = lazy(() => import('./pages/Store'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPostDetail = lazy(() => import('./pages/BlogPostDetail'));
const Contact = lazy(() => import('./pages/Contact'));
const Admin = lazy(() => import('./pages/Admin'));
const UserDashboard = lazy(() => import('./pages/UserDashboard'));
const Login = lazy(() => import('./pages/Login'));

// Scroll to top on route change helper
const ScrollToTopHelper = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4 py-20 text-slate-500 dark:text-slate-400">
    <Loader2 size={32} className="animate-spin text-brand" />
    <p className="text-sm font-medium">Memuat halaman...</p>
  </div>
);

const App: React.FC = () => {
  return (
    <DataProvider>
      <HashRouter>
        <ScrollToTopHelper />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Admin Route - Protected & No Public Layout */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <Admin />
                </AdminRoute>
              }
            />

            {/* Public Routes - With Layout */}
            <Route path="/" element={<Layout><Home /></Layout>} />
            <Route path="/about" element={<Layout><About /></Layout>} />
            <Route path="/services" element={<Layout><Services /></Layout>} />
            <Route path="/store" element={<Layout><Store /></Layout>} />
            <Route path="/store/:id" element={<Layout><ProductDetail /></Layout>} />
            <Route path="/blog" element={<Layout><Blog /></Layout>} />
            <Route path="/blog/:id" element={<Layout><BlogPostDetail /></Layout>} />
            <Route path="/contact" element={<Layout><Contact /></Layout>} />
            <Route path="/login" element={<Login />} />

            {/* Member Route - Protected */}
            <Route
              path="/user-dashboard"
              element={
                <ProtectedRoute>
                  <Layout><UserDashboard /></Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Suspense>
      </HashRouter>
    </DataProvider>
  );
};

export default App;