import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/layout/Layout';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const AiAssistant = lazy(() => import('./pages/AiAssistant'));
const Expenses = lazy(() => import('./pages/Expenses'));
const Income = lazy(() => import('./pages/Income'));
const Budget = lazy(() => import('./pages/Budget'));
const Subscriptions = lazy(() => import('./pages/Subscriptions'));
const Recurring = lazy(() => import('./pages/Recurring'));
const CalendarPage = lazy(() => import('./pages/CalendarPage'));
const WealthHub = lazy(() => import('./pages/WealthHub'));
const Goals = lazy(() => import('./pages/Goals'));
const SharedFinance = lazy(() => import('./pages/SharedFinance'));
const Challenges = lazy(() => import('./pages/Challenges'));
const FinancialAnalysis = lazy(() => import('./pages/FinancialAnalysis'));
const Reports = lazy(() => import('./pages/Reports'));
const Profile = lazy(() => import('./pages/Profile'));

function ProtectedPage({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<ProtectedPage><Dashboard /></ProtectedPage>} />
              <Route path="/assistant" element={<ProtectedPage><AiAssistant /></ProtectedPage>} />
              <Route path="/expenses" element={<ProtectedPage><Expenses /></ProtectedPage>} />
              <Route path="/income" element={<ProtectedPage><Income /></ProtectedPage>} />
              <Route path="/budget" element={<ProtectedPage><Budget /></ProtectedPage>} />
              <Route path="/subscriptions" element={<ProtectedPage><Subscriptions /></ProtectedPage>} />
              <Route path="/recurring" element={<ProtectedPage><Recurring /></ProtectedPage>} />
              <Route path="/calendar" element={<ProtectedPage><CalendarPage /></ProtectedPage>} />
              <Route path="/wealth" element={<ProtectedPage><WealthHub /></ProtectedPage>} />
              <Route path="/goals" element={<ProtectedPage><Goals /></ProtectedPage>} />
              <Route path="/shared" element={<ProtectedPage><SharedFinance /></ProtectedPage>} />
              <Route path="/challenges" element={<ProtectedPage><Challenges /></ProtectedPage>} />
              <Route path="/analysis" element={<ProtectedPage><FinancialAnalysis /></ProtectedPage>} />
              <Route path="/reports" element={<ProtectedPage><Reports /></ProtectedPage>} />
              <Route path="/profile" element={<ProtectedPage><Profile /></ProtectedPage>} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
