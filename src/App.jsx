import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './shared/context/AppContext';
import Layout from './shared/components/Layout';
import AuthPage from './pages/AuthPage';
import RoleHome from './pages/RoleHome';
import CurrenciesPage from './pages/CurrenciesPage';
import WatchlistPage from './pages/WatchlistPage';
import ExchangePage from './pages/ExchangePage';
import MyRequestsPage from './pages/MyRequestsPage';
import EmployeeEnquiriesPage from './pages/EmployeeEnquiriesPage';
import AdminChargesPage from './pages/AdminChargesPage';
import ComingSoon from './pages/ComingSoon';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated } = useApp();
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <AuthPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<RoleHome />} />
            <Route path="/currencies" element={<CurrenciesPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/exchange" element={<ExchangePage />} />
            <Route path="/my-requests" element={<MyRequestsPage />} />
            <Route path="/subscriptions" element={<ComingSoon title="Subscription Plans & My Plan" moduleName="Module 3" />} />
            <Route path="/alerts" element={<ComingSoon title="Target-Rate Alert Management" moduleName="Module 4" />} />
            <Route path="/notifications" element={<ComingSoon title="Notifications Center" moduleName="Module 4" />} />
            <Route path="/profile" element={<ComingSoon title="Profile & Document Vault (KYC)" moduleName="Module 5" />} />
            <Route path="/support" element={<ComingSoon title="Help, FAQ & Support Tickets" moduleName="Module 6" />} />
            <Route path="/employee/enquiries" element={<EmployeeEnquiriesPage />} />
            <Route path="/employee/tickets" element={<ComingSoon title="Support Ticket Management" moduleName="Module 6" />} />
            <Route path="/admin/charges" element={<AdminChargesPage />} />
            <Route path="/admin/plans" element={<ComingSoon title="Subscription Plan Management" moduleName="Module 3 - Admin" />} />
            <Route path="/admin/alerts" element={<ComingSoon title="Alert Monitoring" moduleName="Module 4 - Admin" />} />
            <Route path="/admin/kyc" element={<ComingSoon title="Customer Accounts & KYC Review" moduleName="Module 5 - Admin" />} />
            <Route path="/admin/logs" element={<ComingSoon title="Security & Activity Monitoring" moduleName="Module 6 - Admin" />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}