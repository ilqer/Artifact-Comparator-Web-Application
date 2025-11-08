import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Container, Grid, Card, CardContent, Button, Chip, Stack, LinearProgress, Divider } from '@mui/material';
import { Assignment, CheckCircle, Schedule, TrendingUp, Visibility, Quiz } from '@mui/icons-material';

const ParticipantOverview = ({ user }) => {
  const navigate = useNavigate();

  const stats = {
    activeStudies: 2,
    completedStudies: 5,
    pendingTasks: 3,
    completedTasks: 24
  };

  const activeStudies = [
    { id: 1, title: 'Code Quality Comparison', progress: 65, tasksCompleted: 4, totalTasks: 6, deadline: '2025-11-15' },
    { id: 2, title: 'AI Documentation Study', progress: 40, tasksCompleted: 2, totalTasks: 5, deadline: '2025-11-20' }
  ];

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Welcome back, {user?.fullName || 'Participant'}</Typography>
        <Typography variant="body1" color="text.secondary">Track your study participation and progress</Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Active Studies', value: stats.activeStudies, icon: Assignment, color: 'primary' },
          { label: 'Pending Tasks', value: stats.pendingTasks, icon: Schedule, color: 'warning' },
          { label: 'Completed Studies', value: stats.completedStudies, icon: CheckCircle, color: 'success' },
          { label: 'Completed Tasks', value: stats.completedTasks, icon: TrendingUp, color: 'info' }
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
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Active Studies</Typography>
          <Divider sx={{ mb: 2 }} />
          <Stack spacing={3}>
            {activeStudies.map(study => (
              <Box key={study.id} sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                  <Box>
                    <Typography variant="body1" fontWeight={600}>{study.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {study.tasksCompleted} / {study.totalTasks} tasks completed
                    </Typography>
                  </Box>
                  <Chip label={`Due: ${study.deadline}`} size="small" variant="outlined" />
                </Stack>
                <Box sx={{ mb: 2 }}>
                  <Stack direction="row" justifyContent="space-between" mb={1}>
                    <Typography variant="caption" color="text.secondary">Progress</Typography>
                    <Typography variant="caption" fontWeight={600}>{study.progress}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={study.progress} sx={{ height: 6, borderRadius: 1 }} />
                </Box>
                <Stack direction="row" spacing={1}>
                  <Button 
                    size="small" 
                    variant="outlined" 
                    startIcon={<Visibility />}
                    onClick={() => navigate(`/participant/study/${study.id}`)}
                  >
                    View Study
                  </Button>
                  <Button 
                    size="small" 
                    variant="contained" 
                    startIcon={<Quiz />}
                    onClick={() => navigate(`/participant/quiz/${study.id}`)}
                  >
                    Take Quiz
                  </Button>
                </Stack>
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
};

export default ParticipantOverview;
