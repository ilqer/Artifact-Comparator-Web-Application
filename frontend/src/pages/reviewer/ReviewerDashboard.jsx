import * as React from 'react';
import { reviewerAssignmentService } from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { alpha } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import AppNavbar from '../components/AppNavbar';
import Header from '../components/Header';
import SideMenu from '../components/SideMenu';
import AppTheme from '../../shared-theme/AppTheme';
import {
  chartsCustomizations,
  dataGridCustomizations,
  datePickersCustomizations,
  treeViewCustomizations,
} from '../theme/customizations';

// Import MUI components
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import Avatar from '@mui/material/Avatar';

// Icons
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import WarningIcon from '@mui/icons-material/Warning';
import PersonIcon from '@mui/icons-material/Person';
import BarChartIcon from '@mui/icons-material/BarChart';

const xThemeComponents = {
  ...chartsCustomizations,
  ...dataGridCustomizations,
  ...datePickersCustomizations,
  ...treeViewCustomizations,
};

export default function ReviewerDashboard(props) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [currentTab, setCurrentTab] = React.useState('Reviewer Dashboard');
  const [reviews, setReviews] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        // Tüm assignment'ları alalım (veya istersen pending+active ayrı da çekebilirsin)
        const res = await reviewerAssignmentService.getMyAssignments();

        const mapped = (res.data || []).map((a) => {
          // Backend status: PENDING, ACCEPTED, IN_PROGRESS, COMPLETED
          let status;
          switch (a.status) {
            case 'PENDING':
              status = 'pending';
              break;
            case 'COMPLETED':
              status = 'completed';
              break;
            case 'IN_PROGRESS':
            case 'ACCEPTED':
            default:
              status = 'pending'; // dashboard'ta "pending reviews" kartına girsin
              break;
          }

          const flaggedCount = a.flaggedEvaluations ?? 0;
          if (flaggedCount > 0 && status !== 'completed') {
            status = 'flagged';
          }

          return {
            studyId: a.studyId,
            id: a.id,
            studyName: a.studyTitle || 'Untitled study',

            // Şimdilik participant yok, o yüzden assign eden researcher'ı burada gösteriyoruz
            participantName: a.assignedByName || 'Study owner',

            // Reviewer email'i varsa dursun, bazı yerlerde işine yarayabilir
            participantEmail: a.reviewerEmail || '',

            // AssignedAt tarihini "review görevinin başlangıç tarihi" gibi kullanıyoruz
            evaluationDate: a.assignedAt,

            status,
            priority: 'medium', // istersen backend'e gerçek priority alanı eklersin

            // İlerleme ve sayılar doğrudan ReviewerAssignmentDTO'dan:
            completeness: a.progressPercentage ?? 0,
            artifactsCount: a.totalEvaluations ?? 0,
            issuesFound: flaggedCount,
          };
        });

        setReviews(mapped);
      } catch (err) {
        console.error('Error loading reviewer dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);



  const pendingReviews = reviews.filter(r => r.status === 'pending');
  const completedReviews = reviews.filter(r => r.status === 'completed');
  const flaggedReviews = reviews.filter(r => r.status === 'flagged');

  const stats = {
    total: reviews.length,
    pending: pendingReviews.length,
    completed: completedReviews.length,
    flagged: flaggedReviews.length,
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  const handleProfileClick = () => {
    navigate('/dashboard');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'completed': return 'success';
      case 'flagged': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  const renderReviewerContent = () => (
    <Box sx={{ width: '100%', maxWidth: 1400, mx: 'auto' }}>
      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            sx={{ 
              p: 3, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              color: 'white'
            }}
          >
            <AssignmentIcon sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h3">{stats.total}</Typography>
            <Typography variant="body2">Total Reviews</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            sx={{ 
              p: 3, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              background: (theme) => `linear-gradient(135deg, ${theme.palette.warning.main} 0%, ${theme.palette.warning.dark} 100%)`,
              color: 'white'
            }}
          >
            <PendingIcon sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h3">{stats.pending}</Typography>
            <Typography variant="body2">Pending Reviews</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            sx={{ 
              p: 3, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              background: (theme) => `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
              color: 'white'
            }}
          >
            <CheckCircleIcon sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h3">{stats.completed}</Typography>
            <Typography variant="body2">Completed</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper 
            sx={{ 
              p: 3, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center',
              background: (theme) => `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
              color: 'white'
            }}
          >
            <WarningIcon sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h3">{stats.flagged}</Typography>
            <Typography variant="body2">Flagged Issues</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Quick Actions</Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button 
            variant="contained" 
            onClick={() => navigate('/reviewer/reviews')}
            startIcon={<AssignmentIcon />}
          >
            View All Reviews
          </Button>
          <Button 
            variant="outlined" 
            onClick={() => navigate('/reviewer/history')}
            startIcon={<BarChartIcon />}
          >
            View History
          </Button>
          <Button 
            variant="outlined" 
            color="error"
            onClick={() => {
              const flagged = reviews.filter(r => r.status === 'flagged');
              if (flagged.length > 0) {
                navigate(`/reviewer/studies/${flagged[0].studyId}/reviewer-dashboard`);
              }
            }}
            disabled={flaggedReviews.length === 0}
          >
            Review Flagged ({flaggedReviews.length})
          </Button>
        </Box>
      </Paper>

      <Grid container spacing={3}>
        {/* Pending Reviews */}
        <Grid item xs={12} lg={8}>
          <Card variant="outlined">
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Pending Reviews ({pendingReviews.length})
                </Typography>
                <Button 
                  size="small" 
                  onClick={() => navigate('/reviewer/reviews')}
                >
                  View All
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />
              {loading ? (
                <Box sx={{ p: 2 }}>
                  <LinearProgress />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
                    Loading reviews...
                  </Typography>
                </Box>
              ) : pendingReviews.length === 0 ? (
                <Box sx={{ p: 3, textAlign: 'center' }}>
                  <CheckCircleIcon sx={{ fontSize: 60, color: 'success.main', mb: 2 }} />
                  <Typography variant="h6" gutterBottom>All Caught Up!</Typography>
                  <Typography variant="body2" color="text.secondary">
                    No pending reviews at the moment.
                  </Typography>
                </Box>
              ) : (
                <List>
                  {pendingReviews.slice(0, 5).map((review, index) => (
                    <React.Fragment key={review.id}>
                      <ListItem 
                        alignItems="flex-start"
                        secondaryAction={
                          <Button 
                            variant="contained" 
                            size="small"
                            disabled={!review.studyId}
                            onClick={() =>
                              navigate(`/reviewer/studies/${review.studyId}/reviewer-dashboard`)
                            }
                          >
                            Open Workspace
                          </Button>
                        }
                      >
                        <ListItemAvatar>
                          <Avatar>
                            <PersonIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                              <Typography variant="subtitle1">
                                {review.studyName}
                              </Typography>
                              <Chip 
                                label={review.priority} 
                                size="small" 
                                color={getPriorityColor(review.priority)}
                              />
                            </Box>
                          }
                          secondary={
                            <React.Fragment>
                              <Typography variant="body2" color="text.primary">
                                Participant: {review.participantName}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Date: {new Date(review.evaluationDate).toLocaleDateString()} • 
                                Artifacts: {review.artifactsCount} • 
                                Completeness: {review.completeness}%
                              </Typography>
                              {review.issuesFound > 0 && (
                                <Typography variant="body2" color="warning.main">
                                  ⚠️ {review.issuesFound} potential issue(s) detected
                                </Typography>
                              )}
                            </React.Fragment>
                          }
                        />
                      </ListItem>
                      {index < pendingReviews.slice(0, 5).length - 1 && <Divider variant="inset" component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity & Stats */}
        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            {/* Flagged Reviews */}
            {flaggedReviews.length > 0 && (
              <Card variant="outlined" sx={{ borderColor: 'error.main' }}>
                <CardContent>
                  <Typography variant="h6" color="error" gutterBottom>
                    Flagged Reviews
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <List dense>
                    {flaggedReviews.map((review) => (
                      <ListItem 
                        key={review.id}
                        secondaryAction={
                          <Button 
                            size="small" 
                            color="error"
                            disabled={!review.studyId}
                            onClick={() =>
                              navigate(`/reviewer/studies/${review.studyId}/reviewer-dashboard`)
                            }
                          >
                            Open Workspace
                          </Button>
                        }
                      >
                        <ListItemText
                          primary={review.studyName}
                          secondary={`${review.participantName} - ${review.issuesFound} issues`}
                        />
                      </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
            )}

            {/* Completed Today */}
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Completions
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {completedReviews.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No completed reviews yet.
                  </Typography>
                ) : (
                  <List dense>
                    {completedReviews.slice(0, 3).map((review) => (
                      <ListItem key={review.id}>
                        <ListItemText
                          primary={review.studyName}
                          secondary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <CheckCircleIcon fontSize="small" color="success" />
                              <Typography variant="caption">
                                {review.participantName}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </CardContent>
              <CardActions>
                <Button 
                  size="small" 
                  onClick={() => navigate('/reviewer/history')}
                  fullWidth
                >
                  View All History
                </Button>
              </CardActions>
            </Card>

            {/* Performance Stats */}
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Your Performance
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Stack spacing={2}>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Reviews Completed</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {completedReviews.length}/{reviews.length}
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={reviews.length > 0 ? (completedReviews.length / reviews.length) * 100 : 0} 
                      sx={{ height: 8, borderRadius: 1 }}
                    />
                  </Box>
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Average Quality Score</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        92%
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={92} 
                      color="success"
                      sx={{ height: 8, borderRadius: 1 }}
                    />
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );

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
            {renderReviewerContent()}
          </Stack>
        </Box>
      </Box>
    </AppTheme>
  );
}
