import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// ==================== EXISTING IMPORTS (Keep these) ====================
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Dashboardnew from './pages/Dashboardnew';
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

// ==================== EXISTING ROUTE GUARDS (Keep these) ====================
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
                  <Dashboardnew />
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
                <PrivateRoute>
                  <ResearcherDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/researcher/create-study"
              element={
                <PrivateRoute>
                  <CreateEditStudy />
                </PrivateRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/edit"
              element={
                <PrivateRoute>
                  <CreateEditStudy />
                </PrivateRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId"
              element={
                <PrivateRoute>
                  <StudyPreview />
                </PrivateRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/artifacts"
              element={
                <PrivateRoute>
                  <AssignArtifacts />
                </PrivateRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/participants"
              element={
                <PrivateRoute>
                  <ParticipantEnrollment />
                </PrivateRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/statistics"
              element={
                <PrivateRoute>
                  <StudyStatistics />
                </PrivateRoute>
              }
            />
            <Route
              path="/researcher/study/:studyId/results"
              element={
                <PrivateRoute>
                  <StudyResults />
                </PrivateRoute>
              }
            />
            <Route
              path="/researcher/ai-generator"
              element={
                <PrivateRoute>
                  <AIArtifactGenerator />
                </PrivateRoute>
              }
            />
            <Route
              path="/researcher/create-quiz"
              element={
                <PrivateRoute>
                  <CreateQuiz />
                </PrivateRoute>
              }
            />

            {/* ==================== PARTICIPANT ROUTES ==================== */}
            <Route
              path="/participant/dashboard"
              element={
                <PrivateRoute>
                  <ParticipantDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/participant/study/:studyId"
              element={
                <PrivateRoute>
                  <AssignedStudyDetail />
                </PrivateRoute>
              }
            />
            <Route
              path="/participant/study/:studyId/task/:taskId"
              element={
                <PrivateRoute>
                  <SideBySideComparator />
                </PrivateRoute>
              }
            />
            <Route
              path="/participant/quiz/:quizId"
              element={
                <PrivateRoute>
                  <QuizPage />
                </PrivateRoute>
              }
            />
            <Route
              path="/participant/results"
              element={
                <PrivateRoute>
                  <ResultsFeedback />
                </PrivateRoute>
              }
            />

            {/* ==================== REVIEWER ROUTES ==================== */}
            <Route
              path="/reviewer/dashboard"
              element={
                <PrivateRoute>
                  <ReviewerDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/reviewer/reviews"
              element={
                <PrivateRoute>
                  <AssignedReviews />
                </PrivateRoute>
              }
            />
            <Route
              path="/reviewer/review/:reviewId"
              element={
                <PrivateRoute>
                  <ArtifactReview />
                </PrivateRoute>
              }
            />
            <Route
              path="/reviewer/history"
              element={
                <PrivateRoute>
                  <ReviewHistory />
                </PrivateRoute>
              }
            />

            {/* ==================== ADMIN ROUTES ==================== */}
            <Route
              path="/admin"
              element={
                <PrivateRoute>
                  <AdminPanel />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <PrivateRoute>
                  <AdminDashboard />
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
              path="/admin/studies"
              element={
                <PrivateRoute>
                  <MonitorStudies />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <PrivateRoute>
                  <ViewReports />
                </PrivateRoute>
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

            {/* ==================== LEGACY ROUTES (backwards compatibility) ==================== */}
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

            {/* ==================== CATCH-ALL (404) ==================== */}
            <Route path="*" element={<ErrorPage />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;