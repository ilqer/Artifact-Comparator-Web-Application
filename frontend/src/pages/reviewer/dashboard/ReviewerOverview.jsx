import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Container, Grid, Card, CardContent, Button, Chip, Stack, LinearProgress, Divider } from '@mui/material';
import { Assignment, CheckCircle, Flag, TrendingUp, Schedule } from '@mui/icons-material';

const ReviewerOverview = ({ user }) => {
  const navigate = useNavigate();

  const stats = {
    pending: 12,
    inProgress: 3,
    completed: 45,
    flagged: 2,
    avgQuality: 4.3,
    totalIssues: 18
  };

  const recentReviews = [
    { id: 1, study: 'Code Quality Comparison', participant: 'John Doe', status: 'pending', priority: 'high', dueDate: '2025-11-10' },
    { id: 2, study: 'AI Documentation Study', participant: 'Jane Smith', status: 'in-progress', priority: 'medium', dueDate: '2025-11-12' },
    { id: 3, study: 'Test Case Evaluation', participant: 'Bob Johnson', status: 'pending', priority: 'low', dueDate: '2025-11-15' }
  ];

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Welcome back, {user?.fullName || 'Reviewer'}</Typography>
        <Typography variant="body1" color="text.secondary">Here's your review activity overview</Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Pending Reviews', value: stats.pending, icon: Assignment, color: 'warning' },
          { label: 'In Progress', value: stats.inProgress, icon: Schedule, color: 'info' },
          { label: 'Completed', value: stats.completed, icon: CheckCircle, color: 'success' },
          { label: 'Flagged', value: stats.flagged, icon: Flag, color: 'error' }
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

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Recent Reviews</Typography>
              <Divider sx={{ mb: 2 }} />
              <Stack spacing={2}>
                {recentReviews.map(review => (
                  <Box key={review.id} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1, '&:hover': { bgcolor: 'action.hover' } }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography variant="body1" fontWeight={600}>{review.study}</Typography>
                        <Typography variant="body2" color="text.secondary">{review.participant}</Typography>
                      </Box>
                      <Stack direction="row" spacing={1}>
                        <Chip label={review.status} size="small" color={review.status === 'pending' ? 'warning' : 'info'} />
                        <Chip label={review.priority} size="small" variant="outlined" />
                      </Stack>
                    </Stack>
                  </Box>
                ))}
              </Stack>
              <Button fullWidth variant="outlined" sx={{ mt: 2 }} onClick={() => navigate('/reviewer/reviews')}>View All Reviews</Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card elevation={0} sx={{ border: 1, borderColor: 'divider', mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Performance</Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ mb: 3 }}>
                <Stack direction="row" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">Avg Quality Score</Typography>
                  <Typography variant="body2" fontWeight={600}>{stats.avgQuality}/5.0</Typography>
                </Stack>
                <LinearProgress variant="determinate" value={(stats.avgQuality / 5) * 100} sx={{ height: 8, borderRadius: 1 }} />
              </Box>
              <Box>
                <Stack direction="row" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">Issues Found</Typography>
                  <Typography variant="body2" fontWeight={600}>{stats.totalIssues}</Typography>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Quick Actions</Typography>
              <Divider sx={{ mb: 2 }} />
              <Stack spacing={2}>
                <Button variant="contained" fullWidth onClick={() => navigate('/reviewer/reviews')}>View All Reviews</Button>
                <Button variant="outlined" fullWidth onClick={() => navigate('/reviewer/history')}>Review History</Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default ReviewerOverview;
