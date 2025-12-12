import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { alpha } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import IconButton from '@mui/material/IconButton';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import PeopleIcon from '@mui/icons-material/People';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DescriptionIcon from '@mui/icons-material/Description';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import QuizIcon from '@mui/icons-material/Quiz';
import AppNavbar from '../components/AppNavbar';
import Header from '../components/Header';
import SideMenu from '../components/SideMenu';
import AppTheme from '../../shared-theme/AppTheme';
import { studyService } from '../../services/api';
import {
  chartsCustomizations,
  dataGridCustomizations,
  datePickersCustomizations,
  treeViewCustomizations,
} from '../theme/customizations';

const xThemeComponents = {
  ...chartsCustomizations,
  ...dataGridCustomizations,
  ...datePickersCustomizations,
  ...treeViewCustomizations,
};

const AssignedStudyDetail = (props) => {
  const { studyId } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [currentTab, setCurrentTab] = useState('Study Details');
  const [study, setStudy] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStudyDetails();
  }, [studyId]);

  const loadStudyDetails = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Load study details
      const studyResponse = await studyService.getStudyById(studyId);
      setStudy(studyResponse.data);

      // Try to load enrollment info (might not exist if not enrolled yet)
      try {
        const invitationsResponse = await studyService.getMyInvitations();
        const myInvitation = invitationsResponse.data.find(inv => inv.studyId === parseInt(studyId));
        if (myInvitation) {
          setEnrollment(myInvitation);
        }
      } catch (err) {
        console.log('No enrollment found, user might not be enrolled yet');
      }
    } catch (err) {
      console.error('Failed to load study details', err);
      setError('Unable to load study details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!enrollment) return;
    
    try {
      await studyService.acceptInvitation(enrollment.id);
      alert('Study invitation accepted!');
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to accept invitation', err);
      alert('Failed to accept invitation. Please try again.');
    }
  };

  const handleDecline = async () => {
    if (!enrollment) return;
    
    try {
      await studyService.declineInvitation(enrollment.id);
      alert('Study invitation declined.');
      navigate('/dashboard');
    } catch (err) {
      console.error('Failed to decline invitation', err);
      alert('Failed to decline invitation. Please try again.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleProfileClick = () => {
    navigate('/dashboard');
  };

  const renderContent = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 10 }}>
          <CircularProgress size={60} />
          <Typography variant="body1" color="text.secondary" sx={{ mt: 3 }}>
            Loading study details...
          </Typography>
        </Box>
      );
    }

    if (error || !study) {
      return (
        <Box sx={{ maxWidth: 600, mx: 'auto', py: 6 }}>
          <Alert severity="error" sx={{ mb: 3 }}>
            {error || 'Study not found'}
          </Alert>
          <Button variant="contained" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </Box>
      );
    }

    const isInvited = enrollment?.status === 'INVITED';
    const isEnrolled = enrollment?.status === 'ACTIVE' || enrollment?.status === 'COMPLETED';

    return (
      <Box sx={{ width: '100%', maxWidth: { sm: '100%', md: '1700px' }, pt: 3 }}>
        {/* Header Card */}
        <Card elevation={0} sx={{ mb: 4, border: 1, borderColor: 'divider' }}>
          <CardContent sx={{ p: 3 }}>
            <Stack direction="row" alignItems="center" spacing={2} mb={2}>
              <IconButton onClick={() => navigate('/dashboard')} size="large">
                <ArrowBackIcon />
              </IconButton>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h4" fontWeight={700} gutterBottom>
                  {study.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Study #{studyId}
                </Typography>
              </Box>
              {isInvited && (
                <Chip label="Invited" color="warning" />
              )}
              {isEnrolled && (
                <Chip label="Enrolled" color="success" icon={<CheckCircleIcon />} />
              )}
            </Stack>
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            {/* Description */}
            <Card elevation={0} sx={{ mb: 3, border: 1, borderColor: 'divider' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
                  <DescriptionIcon color="primary" />
                  <Typography variant="h6" fontWeight={600}>
                    Description
                  </Typography>
                </Stack>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  {study.description || 'No description provided.'}
                </Typography>
              </CardContent>
            </Card>

            {/* Study Information */}
            <Card elevation={0} sx={{ mb: 3, border: 1, borderColor: 'divider' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Study Information
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <List dense disablePadding>
                  <ListItem>
                    <ListItemIcon>
                      <CalendarTodayIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Start Date"
                      secondary={study.startDate ? new Date(study.startDate).toLocaleDateString() : 'Not specified'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <CalendarTodayIcon color="error" />
                    </ListItemIcon>
                    <ListItemText
                      primary="End Date"
                      secondary={study.endDate ? new Date(study.endDate).toLocaleDateString() : 'Not specified'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <PeopleIcon color="success" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Researcher"
                      secondary={study.researcherName || 'Unknown'}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <AssignmentIcon color="info" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Study Status"
                      secondary={
                        <Chip
                          label={study.status || 'ACTIVE'}
                          size="small"
                          color={study.status === 'ACTIVE' ? 'success' : 'default'}
                        />
                      }
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            {/* Enrollment Progress (if enrolled) */}
            {isEnrolled && enrollment && (
              <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    Your Progress
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  <Box sx={{ mb: 2 }}>
                    <Stack direction="row" justifyContent="space-between" mb={1}>
                      <Typography variant="body2" color="text.secondary">
                        Overall Progress
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {enrollment.progress || 0}%
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={enrollment.progress || 0}
                      sx={{ height: 8, borderRadius: 1 }}
                    />
                  </Box>
                  <Grid container spacing={2} sx={{ mt: 2 }}>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">
                        Enrolled On
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {enrollment.enrolledAt ? new Date(enrollment.enrolledAt).toLocaleDateString() : 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="caption" color="text.secondary">
                        Days Remaining
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {enrollment.daysRemaining !== undefined ? `${enrollment.daysRemaining} days` : 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
          </Grid>

          {/* Sidebar */}
          <Grid item xs={12} md={4}>
            {/* Action Card for Invited */}
            {isInvited && (
              <Card elevation={0} sx={{ mb: 3, border: 2, borderColor: 'warning.main' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={600} gutterBottom color="warning.main">
                    You're Invited!
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Typography variant="body2" color="text.secondary" paragraph>
                    You have been invited to participate in this study. Review the details and decide whether to accept or decline.
                  </Typography>
                  <Stack spacing={2}>
                    <Button
                      variant="contained"
                      color="success"
                      fullWidth
                      startIcon={<ThumbUpIcon />}
                      onClick={handleAccept}
                      size="large"
                    >
                      Accept Invitation
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      fullWidth
                      startIcon={<ThumbDownIcon />}
                      onClick={handleDecline}
                      size="large"
                    >
                      Decline
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions for Enrolled */}
            {isEnrolled && (
              <Card elevation={0} sx={{ mb: 3, border: 1, borderColor: 'divider' }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={600} gutterBottom>
                    Quick Actions
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Stack spacing={2}>
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<QuizIcon />}
                      onClick={() => navigate(`/participant/quiz/${studyId}`)}
                      size="large"
                    >
                      Take Quiz
                    </Button>
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<AssignmentIcon />}
                      onClick={() => navigate('/participant/evaluation-tasks')}
                      size="large"
                    >
                      View Tasks
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* Study Stats */}
            <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Study Statistics
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Duration
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {study.startDate && study.endDate
                        ? `${Math.ceil(
                            (new Date(study.endDate) - new Date(study.startDate)) /
                              (1000 * 60 * 60 * 24)
                          )} days`
                        : 'Not specified'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Created On
                    </Typography>
                    <Typography variant="body1" fontWeight={600}>
                      {study.createdAt ? new Date(study.createdAt).toLocaleDateString() : 'N/A'}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  };

  return (
    <AppTheme {...props} themeComponents={xThemeComponents}>
      <CssBaseline enableColorScheme />
      <Box sx={{ display: 'flex' }}>
        <SideMenu
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          onLogout={handleLogout}
          onProfileClick={handleProfileClick}
          user={user}
        />
        <AppNavbar />
        <Box
          component="main"
          sx={(theme) => ({
            flexGrow: 1,
            backgroundColor: theme.vars
              ? `rgba(${theme.vars.palette.background.defaultChannel} / 1)`
              : alpha(theme.palette.background.default, 1),
            overflow: 'auto',
            minHeight: '100vh',
          })}
        >
          <Stack
            spacing={2}
            sx={{
              alignItems: 'center',
              mx: 3,
              pb: 5,
              mt: { xs: 8, md: 0 },
            }}
          >
            <Header currentTab={currentTab} />
            {renderContent()}
          </Stack>
        </Box>
      </Box>
    </AppTheme>
  );
};

export default AssignedStudyDetail;
