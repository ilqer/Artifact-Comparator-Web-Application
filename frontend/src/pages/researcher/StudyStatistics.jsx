import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { studyService } from '../../services/api';
import AppTheme from '../../shared-theme/AppTheme';
import ColorModeSelect from '../../shared-theme/ColorModeSelect';
import {
  AppBar, Toolbar, CssBaseline, Box, Typography, Container, Paper, Button,
  IconButton, Grid, Card, CardContent, CircularProgress, Alert,
  FormControl, InputLabel, Select, MenuItem, Stack, Chip, Divider,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  LinearProgress
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  People as PeopleIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Flag as FlagIcon,
  TrendingUp as TrendingUpIcon,
  Assessment as AssessmentIcon,
  Timer as TimerIcon
} from '@mui/icons-material';

const StudyStatistics = ({ embedded = false }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studies, setStudies] = useState([]);
  const [selectedStudyId, setSelectedStudyId] = useState('all');
  const [statistics, setStatistics] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedStudyId && selectedStudyId !== 'all') {
      loadStudyStatistics(selectedStudyId);
    } else {
      setStatistics(null);
    }
  }, [selectedStudyId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [studiesRes, dashboardRes] = await Promise.all([
        studyService.getMyStudies(),
        studyService.getDashboardOverview()
      ]);
      setStudies(studiesRes.data);
      setDashboardStats(dashboardRes.data);
      
      // Auto-select first active study if available
      const activeStudies = studiesRes.data.filter(s => s.status === 'ACTIVE');
      if (activeStudies.length > 0) {
        setSelectedStudyId(activeStudies[0].id);
      }
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load study data');
    } finally {
      setLoading(false);
    }
  };

  const loadStudyStatistics = async (studyId) => {
    try {
      setLoading(true);
      const res = await studyService.getStudyStatistics(studyId);
      setStatistics(res.data);
    } catch (err) {
      console.error('Error loading statistics:', err);
      setError('Failed to load study statistics');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, subtitle, icon: Icon, color = 'primary' }) => (
    <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
          <Box>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={700} mt={1}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${color}.50`, display: 'flex' }}>
            <Icon sx={{ fontSize: 28, color: `${color}.main` }} />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );

  const content = (
    <Container maxWidth="xl" sx={embedded ? { py: 3 } : undefined}>
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} mb={1}>
          Study Statistics
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Track participant activity, completion rates, and study progress
        </Typography>
      </Box>

      {/* Study Filter */}
      <Card elevation={0} sx={{ mb: 4, border: 1, borderColor: 'divider', p: 3 }}>
        <FormControl fullWidth>
          <InputLabel>Select Study</InputLabel>
          <Select
            value={selectedStudyId}
            onChange={(e) => setSelectedStudyId(e.target.value)}
            label="Select Study"
          >
            <MenuItem value="all">All Studies - Overview</MenuItem>
            <Divider />
            {studies.filter(s => s.status === 'ACTIVE').map((study) => (
              <MenuItem key={study.id} value={study.id}>
                {study.title} - <Chip label={study.status} size="small" color="success" sx={{ ml: 1 }} />
              </MenuItem>
            ))}
            {studies.filter(s => s.status !== 'ACTIVE').length > 0 && <Divider />}
            {studies.filter(s => s.status !== 'ACTIVE').map((study) => (
              <MenuItem key={study.id} value={study.id}>
                {study.title} - <Chip label={study.status} size="small" sx={{ ml: 1 }} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Card>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      ) : selectedStudyId === 'all' && dashboardStats ? (
        <>
          {/* Overview Statistics */}
          <Typography variant="h5" fontWeight={600} mb={3}>
            Overall Statistics
          </Typography>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Studies"
                value={dashboardStats.totalStudies}
                subtitle={`${dashboardStats.activeStudies} active`}
                icon={AssessmentIcon}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Participants"
                value={dashboardStats.totalParticipants}
                subtitle="Across all studies"
                icon={PeopleIcon}
                color="info"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Avg Completion"
                value={`${dashboardStats.averageCompletionRate.toFixed(1)}%`}
                subtitle="Completion rate"
                icon={CheckCircleIcon}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Avg Rating"
                value={dashboardStats.averageRating.toFixed(1)}
                subtitle="Out of 5.0"
                icon={TrendingUpIcon}
                color="warning"
              />
            </Grid>
          </Grid>

          {/* Study Breakdown Table */}
          <Typography variant="h5" fontWeight={600} mb={3}>
            Study Breakdown
          </Typography>
          <TableContainer component={Paper} elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell><strong>Study Title</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell align="center"><strong>Participants</strong></TableCell>
                  <TableCell align="center"><strong>Completed</strong></TableCell>
                  <TableCell align="center"><strong>Completion %</strong></TableCell>
                  <TableCell align="center"><strong>Avg Rating</strong></TableCell>
                  <TableCell align="center"><strong>Evaluations</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dashboardStats.studyStats.map((stat) => (
                  <TableRow key={stat.studyId} hover sx={{ cursor: 'pointer' }} onClick={() => setSelectedStudyId(stat.studyId)}>
                    <TableCell>{stat.studyTitle}</TableCell>
                    <TableCell>
                      <Chip
                        label={stat.status}
                        size="small"
                        color={stat.status === 'ACTIVE' ? 'success' : stat.status === 'DRAFT' ? 'warning' : 'default'}
                      />
                    </TableCell>
                    <TableCell align="center">{stat.participantCount}</TableCell>
                    <TableCell align="center">{stat.completedParticipants}</TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={stat.completionPercentage}
                          sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
                        />
                        <Typography variant="body2">{stat.completionPercentage.toFixed(0)}%</Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">{stat.averageRating > 0 ? stat.averageRating.toFixed(1) : 'N/A'}</TableCell>
                    <TableCell align="center">{stat.totalEvaluations}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      ) : statistics ? (
        <>
          {/* Detailed Study Statistics */}
          <Typography variant="h5" fontWeight={600} mb={3}>
            {statistics.studyTitle} - Detailed Statistics
          </Typography>

          {/* Participant Stats */}
          <Typography variant="h6" fontWeight={600} mb={2}>
            Participant Statistics
          </Typography>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Enrolled"
                value={statistics.totalEnrolled}
                icon={PeopleIcon}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Active"
                value={statistics.activeParticipants}
                subtitle="In progress"
                icon={TrendingUpIcon}
                color="info"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Completed"
                value={statistics.completedParticipants}
                subtitle={`${statistics.completionRate}%`}
                icon={CheckCircleIcon}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Dropped"
                value={statistics.droppedParticipants}
                icon={CancelIcon}
                color="error"
              />
            </Grid>
          </Grid>

          {/* Evaluation Stats */}
          <Typography variant="h6" fontWeight={600} mb={2}>
            Evaluation Statistics
          </Typography>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Total Evaluations"
                value={statistics.totalEvaluations}
                subtitle={`${statistics.completedEvaluations} completed`}
                icon={AssessmentIcon}
                color="primary"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Quality Rating"
                value={statistics.averageQualityRating.toFixed(1)}
                subtitle="Out of 5.0"
                icon={TrendingUpIcon}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Consistency Rating"
                value={statistics.averageConsistencyRating.toFixed(1)}
                subtitle="Out of 5.0"
                icon={TrendingUpIcon}
                color="info"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Completeness Rating"
                value={statistics.averageCompletenessRating.toFixed(1)}
                subtitle="Out of 5.0"
                icon={TrendingUpIcon}
                color="warning"
              />
            </Grid>
          </Grid>

          {/* Review Stats */}
          <Typography variant="h6" fontWeight={600} mb={2}>
            Review Statistics
          </Typography>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Accepted"
                value={statistics.acceptedReviews}
                icon={CheckCircleIcon}
                color="success"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Rejected"
                value={statistics.rejectedReviews}
                icon={CancelIcon}
                color="error"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Flagged"
                value={statistics.flaggedReviews}
                icon={FlagIcon}
                color="warning"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Pending"
                value={statistics.pendingReviews}
                icon={TimerIcon}
                color="info"
              />
            </Grid>
          </Grid>

          {/* Additional Stats */}
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
                <Typography variant="h6" fontWeight={600} mb={2}>
                  Overall Average Rating
                </Typography>
                <Typography variant="h3" fontWeight={700} color="primary.main">
                  {statistics.overallAverageRating.toFixed(2)} / 5.0
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={(statistics.overallAverageRating / 5) * 100}
                  sx={{ mt: 2, height: 8, borderRadius: 4 }}
                />
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
                <Typography variant="h6" fontWeight={600} mb={2}>
                  Average Evaluation Time
                </Typography>
                <Typography variant="h3" fontWeight={700} color="info.main">
                  {statistics.averageEvaluationTimeMinutes} min
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={1}>
                  Time per evaluation
                </Typography>
              </Card>
            </Grid>
          </Grid>

          {statistics.lastActivityAt && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="body2" color="text.secondary">
                Last activity: {new Date(statistics.lastActivityAt).toLocaleString()}
              </Typography>
            </Box>
          )}
        </>
      ) : (
        <Paper sx={{ p: 4, textAlign: 'center', border: 1, borderColor: 'divider' }}>
          <Typography variant="body1" color="text.secondary">
            Select a study to view detailed statistics
          </Typography>
        </Paper>
      )}

      {!embedded && (
        <Box sx={{ mt: 3 }}>
          <Button variant="outlined" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </Box>
      )}
    </Container>
  );

  if (embedded) {
    return content;
  }

  return (
    <AppTheme>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="fixed" color="default" elevation={0}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={() => navigate(-1)} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>Study Statistics</Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
          <Toolbar />
          {content}
        </Box>
      </Box>
    </AppTheme>
  );
};

export default StudyStatistics;
