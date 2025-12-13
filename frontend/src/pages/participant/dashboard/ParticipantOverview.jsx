import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Container, Grid, Card, CardContent, CardActions, Button, Chip, Stack, LinearProgress, Divider, CircularProgress, Alert } from '@mui/material';
import { Assignment, CheckCircle, Schedule, TrendingUp, Visibility, Quiz, ThumbUp, ThumbDown, AccessTime, Mail, Dashboard, History, Cancel } from '@mui/icons-material';
import { studyService, quizAssignmentService } from '../../../services/api';
import ParticipantHistory from './ParticipantHistory';

const ParticipantOverview = ({ user, initialTab = 0 }) => {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState(initialTab);
  
  // Update tab when initialTab changes
  React.useEffect(() => {
    setCurrentTab(initialTab);
  }, [initialTab]);
  const [assignedStudies, setAssignedStudies] = useState([]);
  const [quizAssignments, setQuizAssignments] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingQuizzes, setLoadingQuizzes] = useState(true);
  const [loadingInvitations, setLoadingInvitations] = useState(true);
  const [error, setError] = useState(null);
  const [quizError, setQuizError] = useState(null);
  const [invitationError, setInvitationError] = useState(null);

  useEffect(() => {
    const fetchAssignedStudies = async () => {
      try {
        setLoading(true);
        const response = await studyService.getMyAssignedStudies();
        setAssignedStudies(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching assigned studies:', err);
        setError('Failed to load assigned studies');
      } finally {
        setLoading(false);
      }
    };

    const fetchQuizAssignments = async () => {
      try {
        setLoadingQuizzes(true);
        const response = await quizAssignmentService.getMyQuizAssignments();
        setQuizAssignments(response.data);
        setQuizError(null);
      } catch (err) {
        console.error('Error fetching quiz assignments:', err);
        setQuizError('Failed to load quiz assignments');
      } finally {
        setLoadingQuizzes(false);
      }
    };

    const fetchInvitations = async () => {
      try {
        setLoadingInvitations(true);
        const response = await studyService.getMyInvitations();
        setInvitations(response.data);
        setInvitationError(null);
      } catch (err) {
        console.error('Error fetching invitations:', err);
        setInvitationError('Failed to load study invitations');
      } finally {
        setLoadingInvitations(false);
      }
    };

    fetchAssignedStudies();
    fetchQuizAssignments();
    fetchInvitations();
  }, []);

  const activeStudies = assignedStudies.filter(s => s.status !== 'COMPLETED' && s.status !== 'DROPPED');
  const completedStudies = assignedStudies.filter(s => s.status === 'COMPLETED');

  const pendingQuizzes = quizAssignments.filter(q => q.status === 'PENDING' || q.status === 'ACCEPTED');
  const completedQuizzes = quizAssignments.filter(q => q.status === 'COMPLETED');

  const stats = {
    activeStudies: activeStudies.length,
    completedStudies: completedStudies.length,
    pendingQuizzes: pendingQuizzes.length,
    completedQuizzes: completedQuizzes.length
  };

  const groupedQuizAssignments = useMemo(() => {
    const buckets = new Map();
    quizAssignments.forEach((assignment) => {
      const key = assignment.studyId ? `study-${assignment.studyId}` : 'standalone';
      if (!buckets.has(key)) {
        buckets.set(key, {
          key,
          studyId: assignment.studyId,
          studyTitle: assignment.studyTitle,
          assignments: []
        });
      }
      buckets.get(key).assignments.push(assignment);
    });
    return Array.from(buckets.values());
  }, [quizAssignments]);

  const handleAcceptQuiz = async (assignmentId) => {
    try {
      await quizAssignmentService.acceptAssignment(assignmentId);
      // Refresh quiz assignments
      const response = await quizAssignmentService.getMyQuizAssignments();
      setQuizAssignments(response.data);
    } catch (err) {
      console.error('Error accepting quiz:', err);
      alert('Failed to accept quiz invitation');
    }
  };

  const handleDeclineQuiz = async (assignmentId) => {
    const reason = window.prompt('Please provide a reason for declining (optional):');
    if (reason === null) return; // User cancelled

    try {
      await quizAssignmentService.declineAssignment(assignmentId, reason);
      // Refresh quiz assignments
      const response = await quizAssignmentService.getMyQuizAssignments();
      setQuizAssignments(response.data);
    } catch (err) {
      console.error('Error declining quiz:', err);
      alert('Failed to decline quiz invitation');
    }
  };

  const handleAcceptEnrollment = async (enrollmentId) => {
    try {
      await studyService.acceptEnrollment(enrollmentId);
      // Refresh invitations and assigned studies
      const [invitationsResponse, studiesResponse] = await Promise.all([
        studyService.getMyInvitations(),
        studyService.getMyAssignedStudies()
      ]);
      setInvitations(invitationsResponse.data);
      setAssignedStudies(studiesResponse.data);
    } catch (err) {
      console.error('Error accepting enrollment:', err);
      alert(err.response?.data?.message || 'Failed to accept study invitation');
    }
  };

  const handleDeclineEnrollment = async (enrollmentId) => {
    if (!window.confirm('Are you sure you want to decline this study invitation?')) {
      return;
    }

    try {
      await studyService.declineEnrollment(enrollmentId);
      // Refresh invitations
      const response = await studyService.getMyInvitations();
      setInvitations(response.data);
    } catch (err) {
      console.error('Error declining enrollment:', err);
      alert(err.response?.data?.message || 'Failed to decline study invitation');
    }
  };

  const getStatusChip = (status) => {
    const statusConfig = {
      PENDING: { label: 'Pending Response', color: 'warning' },
      ACCEPTED: { label: 'Accepted', color: 'info' },
      DECLINED: { label: 'Declined', color: 'error' },
      IN_PROGRESS: { label: 'In Progress', color: 'primary' },
      COMPLETED: { label: 'Completed', color: 'success' },
      EXPIRED: { label: 'Expired', color: 'default' }
    };
    const config = statusConfig[status] || { label: status, color: 'default' };
    return <Chip label={config.label} size="small" color={config.color} />;
  };

  const renderQuizAssignmentCard = (assignment) => (
    <Box key={assignment.id} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="body1" fontWeight={600} gutterBottom>
            {assignment.questionnaireTitle}
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            {assignment.questionnaireDescription || 'No description'}
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
            {getStatusChip(assignment.status)}
            {assignment.studyTitle && (
              <Chip
                label={`Study: ${assignment.studyTitle}`}
                size="small"
                variant="outlined"
              />
            )}
            {assignment.dueDate && (
              <Chip
                icon={<AccessTime />}
                label={`Due: ${new Date(assignment.dueDate).toLocaleDateString()}`}
                size="small"
                variant="outlined"
                color={assignment.overdue ? 'error' : 'default'}
              />
            )}
          </Stack>
        </Box>
      </Stack>

      <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
        {assignment.status === 'PENDING' && (
          <>
            <Button
              size="small"
              variant="contained"
              color="success"
              startIcon={<ThumbUp />}
              onClick={() => handleAcceptQuiz(assignment.id)}
            >
              Accept
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<ThumbDown />}
              onClick={() => handleDeclineQuiz(assignment.id)}
            >
              Decline
            </Button>
          </>
        )}
        {(assignment.status === 'ACCEPTED' || assignment.status === 'IN_PROGRESS') && (
          <Button
            size="small"
            variant="contained"
            startIcon={<Quiz />}
            onClick={() => navigate(`/participant/quiz/${assignment.id}`)}
          >
            {assignment.status === 'IN_PROGRESS' ? 'Continue Quiz' : 'Start Quiz'}
          </Button>
        )}
        {assignment.status === 'COMPLETED' && (
          <Stack direction="row" spacing={2} alignItems="center">
            <Chip
              icon={<CheckCircle />}
              label={`Score: ${assignment.score ? assignment.score.toFixed(1) : 'N/A'}%`}
              color={assignment.passed ? 'success' : 'error'}
              variant="outlined"
            />
            {assignment.passed !== null && (
              <Chip
                icon={assignment.passed ? <CheckCircle /> : <Cancel />}
                label={assignment.passed ? 'Passed' : 'Failed'}
                color={assignment.passed ? 'success' : 'error'}
                variant="outlined"
              />
            )}
            {assignment.canRetake && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<Quiz />}
                onClick={() => navigate(`/participant/quiz/${assignment.id}`)}
              >
                Retake Quiz
              </Button>
            )}
          </Stack>
        )}
        <Button
          size="small"
          variant="text"
          onClick={() => navigate('/notifications')}
        >
          View in Notifications
        </Button>
      </Stack>

      {assignment.notes && (
        <Box sx={{ mt: 2, p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            Notes from Researcher:
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            {assignment.notes}
          </Typography>
        </Box>
      )}
    </Box>
  );

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Participant Dashboard</Typography>
        <Typography variant="body1" color="text.secondary">Track your study participation and progress</Typography>
      </Box>

      {/* Tab Content */}
      {currentTab === 0 && renderOverviewTab()}
      {currentTab === 1 && renderMyStudiesTab()}
      {currentTab === 2 && renderQuizzesTab()}
      {currentTab === 3 && <ParticipantHistory user={user} />}
    </Container>
  );

  function renderOverviewTab() {
    return (
      <>
        <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Active Studies', value: stats.activeStudies, icon: Assignment, color: 'primary' },
          { label: 'Pending Quizzes', value: stats.pendingQuizzes, icon: Schedule, color: 'warning' },
          { label: 'Completed Studies', value: stats.completedStudies, icon: CheckCircle, color: 'success' },
          { label: 'Completed Quizzes', value: stats.completedQuizzes, icon: TrendingUp, color: 'info' }
        ].map((stat, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${stat.color}.50`, display: 'flex' }}>
                    <stat.icon sx={{ fontSize: 28, color: `${stat.color}.main` }} />
                  </Box>
                </Stack>
                <Typography variant="h3" fontWeight={700} mb={0.5}>{stat.value}</Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>{stat.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>Active Studies</Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Assignment />}
              onClick={() => navigate('/participant/evaluation-tasks')}
            >
              View All Tasks
            </Button>
          </Stack>
          <Divider sx={{ mb: 2 }} />
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : activeStudies.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              No active studies assigned yet
            </Typography>
          ) : (
            <Stack spacing={3}>
              {activeStudies.map(study => (
                <Box key={study.id} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                    <Box>
                      <Typography variant="body1" fontWeight={600}>
                        {study.studyTitle || study.title || 'Untitled Study'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {study.studyDescription || study.description || 'No description'}
                      </Typography>
                    </Box>
                    {study.endDate && (
                      <Chip 
                        label={study.daysRemaining >= 0 ? `${study.daysRemaining} days left` : 'Overdue'} 
                        size="small" 
                        variant="outlined"
                        color={study.daysRemaining < 7 ? 'warning' : 'default'}
                      />
                    )}
                  </Stack>
                  <Box sx={{ mb: 2 }}>
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '100%' }}>
                      <Typography variant="caption" color="text.secondary" sx={{ minWidth: 60 }}>Progress</Typography>
                      <Box sx={{ flexGrow: 1, position: 'relative' }}>
                        <LinearProgress 
                          variant="determinate" 
                          value={100} 
                          sx={{ 
                            height: 6, 
                            borderRadius: 1,
                            backgroundColor: 'action.disabledBackground',
                            position: 'absolute',
                            width: '100%'
                          }} 
                        />
                        <LinearProgress 
                          variant="determinate" 
                          value={study.progress ?? 0} 
                          sx={{ 
                            height: 6, 
                            borderRadius: 1,
                            position: 'relative',
                            zIndex: 1
                          }} 
                          color="primary"
                        />
                      </Box>
                      <Typography variant="caption" fontWeight={600} sx={{ minWidth: 40, textAlign: 'right' }}>
                        {study.progress ?? 0}%
                      </Typography>
                    </Stack>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    <Button 
                      size="small" 
                      variant="outlined" 
                      startIcon={<Visibility />}
                      onClick={() => navigate(`/participant/study/${study.studyId}`)}
                    >
                      View Study
                    </Button>
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      {invitations.length > 0 && (
        <Card elevation={0} sx={{ border: 1, borderColor: 'divider', mt: 3, borderColor: 'warning.main' }}>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              <Mail sx={{ verticalAlign: 'middle', mr: 1 }} />
              Study Invitations ({invitations.length})
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {loadingInvitations ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
              </Box>
            ) : invitationError ? (
              <Alert severity="error">{invitationError}</Alert>
            ) : (
              <Stack spacing={2}>
                {invitations.map(invitation => (
                  <Box key={invitation.id} sx={{ p: 2, border: 1, borderColor: 'warning.light', borderRadius: 1, bgcolor: 'warning.50' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body1" fontWeight={600} gutterBottom>
                          {invitation.studyTitle}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {invitation.studyDescription || 'No description'}
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                          <Chip label="Invited" size="small" color="warning" />
                          {invitation.startDate && (
                            <Chip
                              icon={<AccessTime />}
                              label={`Starts: ${new Date(invitation.startDate).toLocaleDateString()}`}
                              size="small"
                              variant="outlined"
                            />
                          )}
                          {invitation.endDate && (
                            <Chip
                              icon={<AccessTime />}
                              label={`Ends: ${new Date(invitation.endDate).toLocaleDateString()}`}
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </Stack>
                      </Box>
                    </Stack>
                    <Stack direction="row" spacing={2}>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Visibility />}
                        onClick={() => navigate(`/participant/study/${invitation.studyId}`)}
                      >
                        View Details
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        color="success"
                        startIcon={<ThumbUp />}
                        onClick={() => handleAcceptEnrollment(invitation.id)}
                      >
                        Accept
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        startIcon={<ThumbDown />}
                        onClick={() => handleDeclineEnrollment(invitation.id)}
                      >
                        Decline
                      </Button>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>
      )}

      <Card elevation={0} sx={{ border: 1, borderColor: 'divider', mt: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Assigned Quizzes</Typography>
          <Divider sx={{ mb: 2 }} />
          {loadingQuizzes ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : quizError ? (
            <Alert severity="error">{quizError}</Alert>
          ) : quizAssignments.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              No quiz assignments yet
            </Typography>
          ) : (
            <Stack spacing={3}>
              {groupedQuizAssignments.map((group) => (
                <Box key={group.key}>
                  <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
                    {group.studyId ? `Study: ${group.studyTitle || 'Study'}` : 'Standalone Quizzes'}
                  </Typography>
                  <Stack spacing={2}>
                    {group.assignments.map((assignment) => renderQuizAssignmentCard(assignment))}
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
      </>
    );
  }

  function renderMyStudiesTab() {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      );
    }

    if (error) {
      return <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>;
    }

    return (
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>My Studies</Typography>
        
        {activeStudies.length === 0 ? (
          <Alert severity="info">You don't have any active studies at the moment.</Alert>
        ) : (
          <Grid container spacing={3}>
            {activeStudies.map((enrollment) => (
              <Grid item xs={12} md={6} lg={4} key={enrollment.id}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' } }}>
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom fontWeight={600} noWrap title={enrollment.studyTitle || enrollment.study?.title}>
                      {enrollment.studyTitle || enrollment.study?.title || enrollment.title || 'Untitled Study'}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                      {getStatusChip(enrollment.status)}
                      {enrollment.completionPercentage !== undefined && (
                        <Chip label={`${enrollment.completionPercentage}% Complete`} size="small" variant="outlined" />
                      )}
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {enrollment.studyDescription || enrollment.study?.description || enrollment.study?.objective || enrollment.description || 'No description'}
                    </Typography>
                    {enrollment.completionPercentage !== undefined && (
                      <LinearProgress variant="determinate" value={enrollment.completionPercentage} sx={{ height: 8, borderRadius: 4 }} />
                    )}
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 2 }}>
                    <Button
                      size="small"
                      fullWidth
                      variant="contained"
                      startIcon={<Visibility />}
                      onClick={() => navigate(`/participant/study/${enrollment.studyId}`)}
                    >
                      View Details
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    );
  }

  function renderQuizzesTab() {
    if (loadingQuizzes) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      );
    }

    if (quizError) {
      return <Alert severity="error" sx={{ mb: 3 }}>{quizError}</Alert>;
    }

    return (
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>Quizzes</Typography>

        {groupedQuizAssignments.length === 0 ? (
          <Alert severity="info">You don't have any quiz assignments yet.</Alert>
        ) : (
          <Stack spacing={2}>
            {groupedQuizAssignments.map((group) => (
              <Card key={group.key} elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    {group.studyId ? `Study: ${group.studyTitle || 'Study'}` : 'Standalone Quizzes'}
                  </Typography>
                  <Stack spacing={2}>
                    {group.assignments.map((assignment) => renderQuizAssignmentCard(assignment))}
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </Box>
    );
  }
};

export default ParticipantOverview;
