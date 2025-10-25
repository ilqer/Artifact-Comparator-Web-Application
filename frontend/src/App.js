import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Dashboardnew from './pages/Dashboardnew';
import './styles/App.css';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import AdminResearcherRequests from './pages/AdminResearcherRequests';
import AdminReactivationRequests from './pages/AdminReactivationRequests';
import AdminPanel from './pages/AdminPanel';
import AdminUsers from './pages/AdminUsers';
import PendingApproval from './pages/PendingApproval';
import Rejected from './pages/Rejected';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) {
    return <div className="loading">Loading...</div>;
  }
  
  if (!user) return <Navigate to="/login" />;
  // If user requested researcher, allow only the pending page
  if (user.researcherRequested && location.pathname !== '/pending-approval') {
    return <Navigate to="/pending-approval" replace />;
  }
  // If user was rejected, send to rejection info page
  if (user.researcherRejected && location.pathname !== '/rejected') {
    return <Navigate to="/rejected" replace />;
  }
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading">Loading...</div>;
  }
  
  return user ? <Navigate to="/dashboard" /> : children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <SignIn />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <SignUp />
                </PublicRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboardnew />
                </PrivateRoute>
              }
            />
            <Route
              path="/pending-approval"
              element={
                <PrivateRoute>
                  <PendingApproval />
                </PrivateRoute>
              }
            />
            <Route
              path="/rejected"
              element={
                <PrivateRoute>
                  <Rejected />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <PrivateRoute>
                  <AdminPanel />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/researcher-requests"
              element={
                <PrivateRoute>
                  <AdminResearcherRequests />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/reactivation-requests"
              element={
                <PrivateRoute>
                  <AdminReactivationRequests />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <PrivateRoute>
                  <AdminUsers />
                </PrivateRoute>
              }
            />
            <Route
              path="/registerold"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />
            <Route
              path="/loginold"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/dashboardold"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;