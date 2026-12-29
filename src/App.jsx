import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./shared/context/AppContext";
import Layout from "./shared/components/Layout";
import { isModuleEnabled } from "./shared/moduleFlags";
import HomePage from "./pages/HomePage";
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
import AdminUserDetailPage from "./pages/AdminUserDetailPage";
import AdminWorkloadPage from "./pages/AdminWorkloadPage";
import AdminLogsPage from "./pages/AdminLogsPage";

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useApp();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated } = useApp();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<PublicOnlyRoute><AuthPage /></PublicOnlyRoute>} />
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<RoleHome />} />
            {isModuleEnabled("currencies") && (
              <Route path="/currencies" element={<CurrenciesPage />} />
            )}
            {isModuleEnabled("watchlist") && (
              <Route path="/watchlist" element={<WatchlistPage />} />
            )}
            {isModuleEnabled("exchange") && (
              <Route path="/exchange" element={<ExchangePage />} />
            )}
            {isModuleEnabled("my-requests", "enquiries") && (
              <Route path="/my-requests" element={<MyRequestsPage />} />
            )}
            {isModuleEnabled("subscriptions") && (
              <Route path="/subscriptions" element={<SubscriptionsPage />} />
            )}
            {isModuleEnabled("alerts") && (
              <Route path="/alerts" element={<AlertsPage />} />
            )}
            {isModuleEnabled("notifications") && (
              <Route path="/notifications" element={<NotificationsPage />} />
            )}
            {isModuleEnabled("profile", "kyc") && (
              <Route path="/profile" element={<ProfilePage />} />
            )}
            {isModuleEnabled("support") && (
              <Route path="/support" element={<SupportPage />} />
            )}
            {isModuleEnabled("enquiries", "my-requests", "exchange") && (
              <Route path="/employee/enquiries" element={<EmployeeEnquiriesPage />} />
            )}
            {isModuleEnabled("support", "tickets") && (
              <Route path="/employee/tickets" element={<SupportPage />} />
            )}
            {isModuleEnabled("charges") && (
              <Route path="/admin/charges" element={<AdminChargesPage />} />
            )}
            {isModuleEnabled("subscriptions", "plans") && (
              <Route path="/admin/plans" element={<AdminPlansPage />} />
            )}
            {isModuleEnabled("alerts") && (
              <Route path="/admin/alerts" element={<AlertsPage />} />
            )}
            <Route path="/admin/workload" element={<AdminWorkloadPage />} />
            {isModuleEnabled("kyc", "profile") && (
              <>
                <Route path="/admin/kyc" element={<AdminKycPage />} />
                <Route path="/admin/users/:id" element={<AdminUserDetailPage />} />
              </>
            )}
            {isModuleEnabled("logs") && (
              <Route path="/admin/logs" element={<AdminLogsPage />} />
            )}
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}