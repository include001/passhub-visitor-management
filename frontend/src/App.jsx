import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import NotificationDrawer from './components/NotificationDrawer';
import api from './services/api';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import PreRegister from './pages/public/PreRegister';
import PublicPassView from './pages/public/PublicPassView';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/UserManagement';
import PassList from './pages/admin/PassList';
import Reports from './pages/admin/Reports';
import AuditLogs from './pages/admin/AuditLogs';

// Security
import SecurityDashboard from './pages/security/Dashboard';
import ScanTerminal from './pages/security/ScanTerminal';
import OnPremises from './pages/security/OnPremises';
import WalkInPass from './pages/security/WalkInPass';
import SecurityLogs from './pages/security/Logs';

// Host
import HostDashboard from './pages/host/Dashboard';
import Approvals from './pages/host/Approvals';
import InviteVisitor from './pages/host/InviteVisitor';
import MyVisitors from './pages/host/MyVisitors';

// Visitor
import VisitorDashboard from './pages/visitor/Dashboard';

// Protected Route Guard
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-xs">
        Authenticating...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If not authorized for this role, redirect to appropriate role home
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'security') return <Navigate to="/security" replace />;
    if (user.role === 'host') return <Navigate to="/host" replace />;
    return <Navigate to="/visitor" replace />;
  }

  return children;
};

// Layout with Navbar and Sidebar
const MainLayout = ({ children }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data);
      setUnreadCount(res.data.unreadCount);
    } catch (err) {
      console.warn('Failed to fetch notifications:', err.message);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar
        onOpenNotifications={() => setShowNotifications(true)}
        unreadCount={unreadCount}
      />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      <NotificationDrawer
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
        onRefresh={fetchNotifications}
      />
    </div>
  );
};

// Root index redirector
const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'security') return <Navigate to="/security" replace />;
  if (user.role === 'host') return <Navigate to="/host" replace />;
  return <Navigate to="/visitor" replace />;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/public/pre-register" element={<PreRegister />} />
          <Route path="/pass/:id" element={<PublicPassView />} />

          {/* Root Redirect */}
          <Route path="/" element={<RootRedirect />} />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MainLayout>
                  <AdminDashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MainLayout>
                  <UserManagement />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/passes"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MainLayout>
                  <PassList />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={['admin', 'security']}>
                <MainLayout>
                  <Reports />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit-logs"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MainLayout>
                  <AuditLogs />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Security Routes */}
          <Route
            path="/security"
            element={
              <ProtectedRoute allowedRoles={['security', 'admin']}>
                <MainLayout>
                  <SecurityDashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/security/scan"
            element={
              <ProtectedRoute allowedRoles={['security', 'admin']}>
                <MainLayout>
                  <ScanTerminal />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/security/on-premises"
            element={
              <ProtectedRoute allowedRoles={['security', 'admin', 'host']}>
                <MainLayout>
                  <OnPremises />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/security/walk-in"
            element={
              <ProtectedRoute allowedRoles={['security', 'admin']}>
                <MainLayout>
                  <WalkInPass />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/security/logs"
            element={
              <ProtectedRoute allowedRoles={['security', 'admin']}>
                <MainLayout>
                  <SecurityLogs />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Host Routes */}
          <Route
            path="/host"
            element={
              <ProtectedRoute allowedRoles={['host', 'admin']}>
                <MainLayout>
                  <HostDashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/approvals"
            element={
              <ProtectedRoute allowedRoles={['host', 'admin', 'security']}>
                <MainLayout>
                  <Approvals />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/invite"
            element={
              <ProtectedRoute allowedRoles={['host', 'admin']}>
                <MainLayout>
                  <InviteVisitor />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/host/visitors"
            element={
              <ProtectedRoute allowedRoles={['host', 'admin']}>
                <MainLayout>
                  <MyVisitors />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Visitor Routes */}
          <Route
            path="/visitor"
            element={
              <ProtectedRoute allowedRoles={['visitor', 'host', 'security', 'admin']}>
                <MainLayout>
                  <VisitorDashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
