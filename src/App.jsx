import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './shared/context/AppContext';
import Layout from './shared/components/Layout';
import AuthPage from './pages/AuthPage';
import RoleHome from './pages/RoleHome';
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
            <Route path="/currencies" element={<ComingSoon title="Currency Search & Details" moduleName="Module 1" />} />
            <Route path="/watchlist" element={<ComingSoon title="My Watchlist" moduleName="Module 1" />} />
            <Route path="/exchange" element={<ComingSoon title="Exchange Calculator & Review" moduleName="Module 2" />} />
            <Route path="/my-requests" element={<ComingSoon title="My Exchange Requests" moduleName="Module 2" />} />
            <Route path="/subscriptions" element={<ComingSoon title="Subscription Plans & My Plan" moduleName="Module 3" />} />
            <Route path="/alerts" element={<ComingSoon title="Target-Rate Alert Management" moduleName="Module 4" />} />
            <Route path="/notifications" element={<ComingSoon title="Notifications Center" moduleName="Module 4" />} />
            <Route path="/profile" element={<ComingSoon title="Profile & Document Vault (KYC)" moduleName="Module 5" />} />
            <Route path="/support" element={<ComingSoon title="Help, FAQ & Support Tickets" moduleName="Module 6" />} />
            <Route path="/employee/enquiries" element={<ComingSoon title="Assigned Exchange Enquiries" moduleName="Employee View" />} />
            <Route path="/employee/tickets" element={<ComingSoon title="Support Ticket Management" moduleName="Module 6" />} />
            <Route path="/admin/charges" element={<ComingSoon title="Service Charge Management" moduleName="Module 2 - Admin" />} />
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
