import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./shared/context/AppContext";
import Layout from "./shared/components/Layout";
import AuthPage from "./pages/AuthPage";
import RoleHome from "./pages/RoleHome";
import CurrenciesPage from "./pages/CurrenciesPage";
import WatchlistPage from "./pages/WatchlistPage";
import ExchangePage from "./pages/ExchangePage";
import MyRequestsPage from "./pages/MyRequestsPage";
import EmployeeEnquiriesPage from "./pages/EmployeeEnquiriesPage";
import AdminChargesPage from "./pages/AdminChargesPage";
import SubscriptionsPage from "./pages/SubscriptionsPage";
import AlertsPage from "./pages/AlertsPage";
import NotificationsPage from "./pages/NotificationsPage";
import AdminPlansPage from "./pages/AdminPlansPage";
import ProfilePage from "./pages/ProfilePage";
import SupportPage from "./pages/SupportPage";
import AdminKycPage from "./pages/AdminKycPage";
import AdminLogsPage from "./pages/AdminLogsPage";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useApp();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated } = useApp();
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicOnlyRoute><AuthPage /></PublicOnlyRoute>} />
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/" element={<RoleHome />} />
            <Route path="/currencies" element={<CurrenciesPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/exchange" element={<ExchangePage />} />
            <Route path="/my-requests" element={<MyRequestsPage />} />
            <Route path="/subscriptions" element={<SubscriptionsPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/employee/enquiries" element={<EmployeeEnquiriesPage />} />
            <Route path="/employee/tickets" element={<SupportPage />} />
            <Route path="/admin/charges" element={<AdminChargesPage />} />
            <Route path="/admin/plans" element={<AdminPlansPage />} />
            <Route path="/admin/alerts" element={<AlertsPage />} />
            <Route path="/admin/kyc" element={<AdminKycPage />} />
            <Route path="/admin/logs" element={<AdminLogsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
