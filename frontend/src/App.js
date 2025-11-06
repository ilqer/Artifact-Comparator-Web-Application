import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';


import Dashboard from './pages/Dashboard';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import AdminPanel from './pages/AdminPanel';
import AdminResearcherRequests from './pages/AdminResearcherRequests';
import AdminReactivationRequests from './pages/AdminReactivationRequests';
import AdminUsers from './pages/AdminUsers';
import PendingApproval from './pages/PendingApproval';
import Rejected from './pages/Rejected';

// ==================== NEW IMPORTS - Researcher Pages ====================
import ResearcherDashboard from './pages/researcher/ResearcherDashboard';
import CreateEditStudy from './pages/researcher/CreateEditStudy';
import StudyPreview from './pages/researcher/StudyPreview';
import AssignArtifacts from './pages/researcher/AssignArtifacts';
import ParticipantEnrollment from './pages/researcher/ParticipantEnrollment';
import StudyStatistics from './pages/researcher/StudyStatistics';
import AIArtifactGenerator from './pages/researcher/AIArtifactGenerator';
import CreateQuiz from './pages/researcher/CreateQuiz';
import StudyResults from './pages/researcher/StudyResults';

// ==================== NEW IMPORTS - Participant Pages ====================
import ParticipantDashboard from './pages/participant/ParticipantDashboard';
import AssignedStudyDetail from './pages/participant/AssignedStudyDetail';
import QuizPage from './pages/participant/QuizPage';
import ResultsFeedback from './pages/participant/ResultsFeedback';

// ==================== NEW IMPORTS - Reviewer Pages ====================
import ReviewerDashboard from './pages/reviewer/ReviewerDashboard';
import AssignedReviews from './pages/reviewer/AssignedReviews';
import ArtifactReview from './pages/reviewer/ArtifactReview';
import ReviewHistory from './pages/reviewer/ReviewHistory';

// ==================== NEW IMPORTS - Admin Pages (additional) ====================
import AdminDashboard from './pages/admin/AdminDashboard';
import MonitorStudies from './pages/admin/MonitorStudies';
import ViewReports from './pages/admin/ViewReports';

// ==================== NEW IMPORTS - Shared Pages ====================
import SideBySideComparator from './pages/shared/SideBySideComparator';
import NotificationsPage from './pages/shared/NotificationsPage';
import StudyHistory from './pages/shared/StudyHistory';
import ErrorPage from './pages/shared/ErrorPage';
import AccessDenied from './pages/shared/AccessDenied';

import './styles/App.css';

// ==================== ROUTE GUARDS ====================
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (user.researcherRequested && location.pathname !== '/pending-approval') {
    return <Navigate to="/pending-approval" replace />;
  }
  
  if (user.researcherRejected && location.pathname !== '/rejected') {
    return <Navigate to="/rejected" replace />;
  }
  
  return children;
};

const RoleRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  
  if (user.researcherRequested && location.pathname !== '/pending-approval') {
    return <Navigate to="/pending-approval" replace />;
  }
  
  if (user.researcherRejected && location.pathname !== '/rejected') {
    return <Navigate to="/rejected" replace />;
  }
  
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/access-denied" replace />;
  }
  
  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="loading">Loading...</div>;
  return user ? <Navigate to="/dashboard" /> : children;
};

// ==================== MAIN APP COMPONENT ====================
function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app">
          <Routes>
            {/* ==================== PUBLIC ROUTES ==================== */}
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

            {/* ==================== MAIN DASHBOARD ==================== */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              }
            />

            {/* ==================== AUTH STATUS PAGES ==================== */}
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

            {/* ==================== RESEARCHER ROUTES ==================== */}
            <Route
              path="/researcher/dashboard"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <ResearcherDashboard />
                </RoleRoute>
              }
            />
            <Route
              path="/researcher/create-study"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <CreateEditStudy />
                </RoleRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/edit"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <CreateEditStudy />
                </RoleRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <StudyPreview />
                </RoleRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/artifacts"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <AssignArtifacts />
                </RoleRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/participants"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <ParticipantEnrollment />
                </RoleRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/statistics"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <StudyStatistics />
                </RoleRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/results"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <StudyResults />
                </RoleRoute>
              }
            />
            <Route
              path="/researcher/ai-generator"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <AIArtifactGenerator />
                </RoleRoute>
              }
            />
            <Route
              path="/researcher/create-quiz"
              element={
                <RoleRoute allowedRoles={['RESEARCHER']}>
                  <CreateQuiz />
                </RoleRoute>
              }
            />

            {/* ==================== PARTICIPANT ROUTES ==================== */}
            <Route
              path="/participant/dashboard"
              element={
                <RoleRoute allowedRoles={['PARTICIPANT']}>
                  <ParticipantDashboard />
                </RoleRoute>
              }
            />
            <Route
              path="/participant/study/:studyId"
              element={
                <RoleRoute allowedRoles={['PARTICIPANT']}>
                  <AssignedStudyDetail />
                </RoleRoute>
              }
            />
            <Route
              path="/participant/study/:studyId/task/:taskId"
              element={
                <RoleRoute allowedRoles={['PARTICIPANT']}>
                  <SideBySideComparator />
                </RoleRoute>
              }
            />
            <Route
              path="/participant/quiz/:quizId"
              element={
                <RoleRoute allowedRoles={['PARTICIPANT']}>
                  <QuizPage />
                </RoleRoute>
              }
            />
            <Route
              path="/participant/results"
              element={
                <RoleRoute allowedRoles={['PARTICIPANT']}>
                  <ResultsFeedback />
                </RoleRoute>
              }
            />

            {/* ==================== REVIEWER ROUTES ==================== */}
            <Route
              path="/reviewer/dashboard"
              element={
                <RoleRoute allowedRoles={['REVIEWER']}>
                  <ReviewerDashboard />
                </RoleRoute>
              }
            />
            <Route
              path="/reviewer/reviews"
              element={
                <RoleRoute allowedRoles={['REVIEWER']}>
                  <AssignedReviews />
                </RoleRoute>
              }
            />
            <Route
              path="/reviewer/review/:reviewId"
              element={
                <RoleRoute allowedRoles={['REVIEWER']}>
                  <ArtifactReview />
                </RoleRoute>
              }
            />
            <Route
              path="/reviewer/history"
              element={
                <RoleRoute allowedRoles={['REVIEWER']}>
                  <ReviewHistory />
                </RoleRoute>
              }
            />

            {/* ==================== ADMIN ROUTES ==================== */}
            <Route
              path="/admin"
              element={
                <RoleRoute allowedRoles={['ADMIN']}>
                  <AdminPanel />
                </RoleRoute>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <RoleRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </RoleRoute>
              }
            />
            <Route
              path="/admin/researcher-requests"
              element={
                <RoleRoute allowedRoles={['ADMIN']}>
                  <AdminResearcherRequests />
                </RoleRoute>
              }
            />
            <Route
              path="/admin/reactivation-requests"
              element={
                <RoleRoute allowedRoles={['ADMIN']}>
                  <AdminReactivationRequests />
                </RoleRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <RoleRoute allowedRoles={['ADMIN']}>
                  <AdminUsers />
                </RoleRoute>
              }
            />
            <Route
              path="/admin/studies"
              element={
                <RoleRoute allowedRoles={['ADMIN']}>
                  <MonitorStudies />
                </RoleRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <RoleRoute allowedRoles={['ADMIN']}>
                  <ViewReports />
                </RoleRoute>
              }
            />

            {/* ==================== SHARED ROUTES ==================== */}
            <Route
              path="/notifications"
              element={
                <PrivateRoute>
                  <NotificationsPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/history"
              element={
                <PrivateRoute>
                  <StudyHistory />
                </PrivateRoute>
              }
            />
            <Route
              path="/comparator/:studyId/:taskId"
              element={
                <PrivateRoute>
                  <SideBySideComparator />
                </PrivateRoute>
              }
            />

            {/* ==================== ERROR PAGES ==================== */}
            <Route path="/access-denied" element={<AccessDenied />} />
            <Route path="/error" element={<ErrorPage />} />

            {/* ==================== CATCH-ALL (404) ==================== */}
            <Route path="*" element={<ErrorPage />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;