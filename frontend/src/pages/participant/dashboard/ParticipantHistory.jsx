import React, { useState, useEffect } from 'react';
import { Box, Typography, Container, Grid, Card, CardContent, Chip, Stack, Divider, CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton } from '@mui/material';
import { CheckCircle, CalendarToday, Assessment, TrendingUp, Close } from '@mui/icons-material';
import { studyService } from '../../../services/api';

const ParticipantHistory = () => {
  const [completedStudies, setCompletedStudies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStudy, setSelectedStudy] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  const handleOpenSummary = (study) => {
    setSelectedStudy(study);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedStudy(null);
  };

  useEffect(() => {
    const fetchCompletedStudies = async () => {
      try {
        setLoading(true);
        const response = await studyService.getMyCompletedStudies();
        setCompletedStudies(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching completed studies:', err);
        setError('Failed to load completed studies');
      } finally {
        setLoading(false);
      }
    };
    fetchCompletedStudies();
  }, []);

  const totalCompleted = completedStudies.length;

  // Calculate statistics from completed studies
  const totalTasks = completedStudies.reduce((sum, study) => {
    // Assuming each study represents a task/evaluation
    return sum + 1;
  }, 0);

  const totalEvaluations = totalTasks; // Each completed study is an evaluation

  // Calculate average progress (as a proxy for score since we don't have actual scores yet)
  const averageProgress = completedStudies.length > 0
    ? Math.round(completedStudies.reduce((sum, study) => sum + (study.progress || 0), 0) / completedStudies.length)
    : 0;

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
          { label: 'Average Progress', value: `${averageProgress}%`, icon: TrendingUp, color: 'warning' }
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
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : completedStudies.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CheckCircle sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">No completed studies yet</Typography>
            </Box>
          ) : (
            <Stack spacing={3}>
              {completedStudies.map(study => (
                <Box 
                  key={study.id} 
                  sx={{ 
                    p: 3, 
                    border: 1, 
                    borderColor: 'divider', 
                    borderRadius: 1,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                      boxShadow: 2,
                      borderColor: 'primary.main'
                    }
                  }}
                  onClick={() => handleOpenSummary(study)}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="start" mb={2}>
                    <Box>
                      <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                        <Typography variant="h6" fontWeight={600}>{study.studyTitle}</Typography>
                        <Chip label="Completed" size="small" color="success" icon={<CheckCircle />} />
                      </Stack>
                      <Typography variant="body2" color="text.secondary">{study.studyDescription || 'No description'}</Typography>
                    </Box>
                  </Stack>

                  <Grid container spacing={2} sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                    <Grid item xs={6} md={4}>
                      <Typography variant="body2" color="text.secondary">Progress</Typography>
                      <Typography variant="body1" fontWeight={600}>{study.progress}%</Typography>
                    </Grid>
                    <Grid item xs={6} md={4}>
                      <Typography variant="body2" color="text.secondary">Status</Typography>
                      <Typography variant="body1" fontWeight={600}>{study.status}</Typography>
                    </Grid>
                    <Grid item xs={6} md={4}>
                      <Typography variant="body2" color="text.secondary">Duration</Typography>
                      <Typography variant="body1" fontWeight={600}>
                        {study.completedAt && study.enrolledAt ? 
                          Math.ceil((new Date(study.completedAt) - new Date(study.enrolledAt)) / (1000 * 60 * 60 * 24)) : 0} days
                      </Typography>
                    </Grid>
                  </Grid>

                  <Stack direction="row" spacing={2} sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        Enrolled: {study.enrolledAt ? new Date(study.enrolledAt).toLocaleDateString() : 'N/A'}
                      </Typography>
                    </Stack>
                    {study.completedAt && (
                      <>
                        <Typography variant="caption" color="text.secondary">•</Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <CheckCircle sx={{ fontSize: 16, color: 'text.secondary' }} />
                          <Typography variant="caption" color="text.secondary">
                            Completed: {new Date(study.completedAt).toLocaleDateString()}
                          </Typography>
                        </Stack>
                      </>
                    )}
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Summary Modal */}
      <Dialog 
        open={openModal} 
        onClose={handleCloseModal}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">Study Summary</Typography>
            <IconButton onClick={handleCloseModal} size="small">
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {selectedStudy && (
            <Stack spacing={3}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>Study Title</Typography>
                <Typography variant="h6">{selectedStudy.studyTitle}</Typography>
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>Description</Typography>
                <Typography variant="body1">{selectedStudy.studyDescription || 'No description available'}</Typography>
              </Box>

              <Divider />

              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>Enrollment Date</Typography>
                  <Typography variant="body1">
                    {selectedStudy.enrolledAt ? new Date(selectedStudy.enrolledAt).toLocaleDateString() : 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>Completion Date</Typography>
                  <Typography variant="body1">
                    {selectedStudy.completedAt ? new Date(selectedStudy.completedAt).toLocaleDateString() : 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>Duration</Typography>
                  <Typography variant="body1">
                    {selectedStudy.completedAt && selectedStudy.enrolledAt ? 
                      `${Math.ceil((new Date(selectedStudy.completedAt) - new Date(selectedStudy.enrolledAt)) / (1000 * 60 * 60 * 24))} days` : 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>Progress</Typography>
                  <Typography variant="body1">{selectedStudy.progress}%</Typography>
                </Grid>
              </Grid>

              <Divider />

              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>Status</Typography>
                <Chip 
                  label={selectedStudy.status} 
                  color="success" 
                  size="small"
                  icon={<CheckCircle />}
                />
              </Box>

              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>Study Period</Typography>
                <Typography variant="body1">
                  {selectedStudy.startDate ? new Date(selectedStudy.startDate).toLocaleDateString() : 'N/A'} - {selectedStudy.endDate ? new Date(selectedStudy.endDate).toLocaleDateString() : 'Ongoing'}
                </Typography>
              </Box>

              <Alert severity="info">
                Total score will be available once the evaluation system is implemented.
              </Alert>
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseModal} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ParticipantHistory;
