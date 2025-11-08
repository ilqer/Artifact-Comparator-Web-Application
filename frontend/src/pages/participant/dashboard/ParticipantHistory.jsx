import React from 'react';
import { Box, Typography, Container, Grid, Card, CardContent, Chip, Stack, Divider } from '@mui/material';
import { CheckCircle, CalendarToday, Assessment, TrendingUp } from '@mui/icons-material';

const ParticipantHistory = () => {
  const completedStudies = [
    {
      id: 1,
      title: 'Test Case Evaluation',
      description: 'Evaluate different test case implementations',
      enrolledAt: '2025-09-15',
      completedAt: '2025-10-20',
      completedTasks: 8,
      totalTasks: 8,
      totalEvaluations: 16,
      averageScore: 92
    },
    {
      id: 2,
      title: 'UML Diagram Assessment',
      description: 'Compare UML diagram quality',
      enrolledAt: '2025-08-10',
      completedAt: '2025-09-25',
      completedTasks: 6,
      totalTasks: 6,
      totalEvaluations: 12,
      averageScore: 88
    }
  ];

  const totalCompleted = completedStudies.length;
  const totalTasks = completedStudies.reduce((sum, s) => sum + s.completedTasks, 0);
  const totalEvaluations = completedStudies.reduce((sum, s) => sum + s.totalEvaluations, 0);
  const avgScore = Math.round(completedStudies.reduce((sum, s) => sum + s.averageScore, 0) / completedStudies.length);

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>Study History</Typography>
        <Typography variant="body2" color="text.secondary">Review your past study participations</Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Completed Studies', value: totalCompleted, icon: CheckCircle, color: 'success' },
          { label: 'Tasks Completed', value: totalTasks, icon: Assessment, color: 'info' },
          { label: 'Total Evaluations', value: totalEvaluations, icon: CalendarToday, color: 'primary' },
          { label: 'Average Score', value: `${avgScore}%`, icon: TrendingUp, color: 'warning' }
        ].map((stat, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="body2" color="text.secondary" mb={0.5}>{stat.label}</Typography>
                    <Typography variant="h4" fontWeight={700}>{stat.value}</Typography>
                  </Box>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${stat.color}.50`, display: 'flex' }}>
                    <stat.icon sx={{ fontSize: 28, color: `${stat.color}.main` }} />
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Completed Studies</Typography>
          <Divider sx={{ mb: 3 }} />
          {completedStudies.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CheckCircle sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">No completed studies yet</Typography>
            </Box>
          ) : (
            <Stack spacing={3}>
              {completedStudies.map(study => (
                <Box key={study.id} sx={{ p: 3, border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="start" mb={2}>
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                        <Typography variant="h6" fontWeight={600}>{study.title}</Typography>
                        <Chip label="Completed" size="small" color="success" icon={<CheckCircle />} />
                      </Stack>
                      <Typography variant="body2" color="text.secondary">{study.description}</Typography>
                    </Box>
                  </Stack>

                  <Grid container spacing={2} sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                    <Grid item xs={6} md={3}>
                      <Typography variant="body2" color="text.secondary">Tasks Completed</Typography>
                      <Typography variant="body1" fontWeight={600}>{study.completedTasks} / {study.totalTasks}</Typography>
                    </Grid>
                    <Grid item xs={6} md={3}>
                      <Typography variant="body2" color="text.secondary">Evaluations</Typography>
                      <Typography variant="body1" fontWeight={600}>{study.totalEvaluations}</Typography>
                    </Grid>
                    <Grid item xs={6} md={3}>
                      <Typography variant="body2" color="text.secondary">Average Score</Typography>
                      <Typography variant="body1" fontWeight={600}>{study.averageScore}%</Typography>
                    </Grid>
                    <Grid item xs={6} md={3}>
                      <Typography variant="body2" color="text.secondary">Duration</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {Math.ceil((new Date(study.completedAt) - new Date(study.enrolledAt)) / (1000 * 60 * 60 * 24))} days
                      </Typography>
                    </Grid>
                  </Grid>

                  <Stack direction="row" spacing={2} sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        Enrolled: {new Date(study.enrolledAt).toLocaleDateString()}
                      </Typography>
                    </Stack>
                    <Typography variant="caption" color="text.secondary">•</Typography>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <CheckCircle sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        Completed: {new Date(study.completedAt).toLocaleDateString()}
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default ParticipantHistory;
