import React, { useState, useEffect } from 'react';
import { Box, Typography, Container, Grid, Card, CardContent, Chip, Stack, Divider, CircularProgress, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, List, ListItem, ListItemText, ListItemIcon } from '@mui/material';
import { CheckCircle, CalendarToday, Assessment, TrendingUp, Close, Assignment, Quiz as QuizIcon, ExpandMore, ExpandLess } from '@mui/icons-material';
import { studyService } from '../../../services/api';

const ParticipantHistory = () => {
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStudy, setSelectedStudy] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [expandedStudies, setExpandedStudies] = useState({});

  const handleOpenSummary = (study) => {
    setSelectedStudy(study);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedStudy(null);
  };

  const toggleStudyExpansion = (studyId) => {
    setExpandedStudies(prev => ({
      ...prev,
      [studyId]: !prev[studyId]
    }));
  };

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const response = await studyService.getParticipantHistory();
        setHistoryData(response.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching participant history:', err);
        setError('Failed to load history');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Calculate overall statistics
  const totalCompleted = historyData.filter(h => h.enrollmentStatus === 'COMPLETED').length;
  const totalTasks = historyData.reduce((sum, h) => sum + (h.totalTasksCompleted || 0), 0);
  const totalEvaluations = historyData.reduce((sum, h) => sum + (h.totalEvaluationsCompleted || 0), 0);
  const averageProgress = historyData.length > 0
    ? Math.round(historyData.reduce((sum, h) => sum + (h.progress || 0), 0) / historyData.length)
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
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Study History</Typography>
          <Divider sx={{ mb: 3 }} />
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : historyData.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CheckCircle sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">No study participation yet</Typography>
            </Box>
          ) : (
            <Stack spacing={3}>
              {historyData.map(study => {
                const isExpanded = expandedStudies[study.studyId];
                const hasCompletedTasks = study.completedTasks && study.completedTasks.length > 0;
                
                return (
                  <Box 
                    key={study.studyId} 
                    sx={{ 
                      p: 3, 
                      border: 1, 
                      borderColor: 'divider', 
                      borderRadius: 1,
                      transition: 'all 0.2s',
                      '&:hover': {
                        boxShadow: 2,
                        borderColor: 'primary.main'
                      }
                    }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="start" mb={2}>
                      <Box sx={{ flex: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center" mb={1} flexWrap="wrap">
                          <Typography variant="h6" fontWeight={600}>{study.studyTitle}</Typography>
                          <Chip 
                            label={study.enrollmentStatus === 'COMPLETED' ? 'Completed' : study.enrollmentStatus} 
                            size="small" 
                            color={study.enrollmentStatus === 'COMPLETED' ? 'success' : 'default'} 
                            icon={study.enrollmentStatus === 'COMPLETED' ? <CheckCircle /> : null} 
                          />
                          {hasCompletedTasks && (
                            <Chip 
                              label={`${study.totalTasksCompleted} Tasks`} 
                              size="small" 
                              color="primary" 
                              variant="outlined"
                            />
                          )}
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          {study.studyDescription || 'No description'}
                        </Typography>
                      </Box>
                    </Stack>

                    <Grid container spacing={2} sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                      <Grid item xs={6} md={3}>
                        <Typography variant="body2" color="text.secondary">Progress</Typography>
                        <Typography variant="body1" fontWeight={600}>{study.progress || 0}%</Typography>
                      </Grid>
                      <Grid item xs={6} md={3}>
                        <Typography variant="body2" color="text.secondary">Evaluations</Typography>
                        <Typography variant="body1" fontWeight={600}>{study.totalEvaluationsCompleted || 0}</Typography>
                      </Grid>
                      <Grid item xs={6} md={3}>
                        <Typography variant="body2" color="text.secondary">Quizzes</Typography>
                        <Typography variant="body1" fontWeight={600}>{study.totalQuizzesCompleted || 0}</Typography>
                      </Grid>
                      <Grid item xs={6} md={3}>
                        <Typography variant="body2" color="text.secondary">Total Tasks</Typography>
                        <Typography variant="body1" fontWeight={600}>{study.totalTasksCompleted || 0}</Typography>
                      </Grid>
                    </Grid>

                    <Stack direction="row" spacing={2} sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }} alignItems="center">
                      <Stack direction="row" spacing={0.5} alignItems="center" flex={1}>
                        <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          Enrolled: {study.enrolledAt ? new Date(study.enrolledAt).toLocaleDateString() : 'N/A'}
                        </Typography>
                      </Stack>
                      {study.completedAt && (
                        <>
                          <Typography variant="caption" color="text.secondary">•</Typography>
                          <Stack direction="row" spacing={0.5} alignItems="center" flex={1}>
                            <CheckCircle sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="caption" color="text.secondary">
                              Completed: {new Date(study.completedAt).toLocaleDateString()}
                            </Typography>
                          </Stack>
                        </>
                      )}
                      
                      {hasCompletedTasks && (
                        <Button
                          size="small"
                          onClick={() => toggleStudyExpansion(study.studyId)}
                          endIcon={isExpanded ? <ExpandLess /> : <ExpandMore />}
                        >
                          {isExpanded ? 'Hide' : 'View'} Tasks
                        </Button>
                      )}
                    </Stack>

                    {/* Completed Tasks List */}
                    {hasCompletedTasks && isExpanded && (
                      <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                        <Typography variant="subtitle2" fontWeight={600} mb={2}>
                          Completed Tasks ({study.completedTasks.length})
                        </Typography>
                        <List dense>
                          {study.completedTasks.map((task, idx) => (
                            <ListItem 
                              key={idx}
                              sx={{ 
                                mb: 1, 
                                bgcolor: 'background.paper',
                                border: 1,
                                borderColor: 'divider',
                                borderRadius: 1
                              }}
                            >
                              <ListItemIcon>
                                {task.taskType === 'EVALUATION' ? (
                                  <Assessment color="primary" />
                                ) : (
                                  <QuizIcon color="secondary" />
                                )}
                              </ListItemIcon>
                              <ListItemText
                                primary={
                                  <Stack direction="row" spacing={1} alignItems="center">
                                    <Typography variant="body2" fontWeight={500}>
                                      {task.taskTitle}
                                    </Typography>
                                    <Chip 
                                      label={task.taskType} 
                                      size="small" 
                                      color={task.taskType === 'EVALUATION' ? 'primary' : 'secondary'}
                                      sx={{ height: 20 }}
                                    />
                                    {task.score != null && (
                                      <Chip 
                                        label={`Score: ${task.score}`} 
                                        size="small" 
                                        color="success"
                                        variant="outlined"
                                        sx={{ height: 20 }}
                                      />
                                    )}
                                  </Stack>
                                }
                                secondary={
                                  <Typography variant="caption" color="text.secondary">
                                    Completed: {task.completedAt ? new Date(task.completedAt).toLocaleString() : 'N/A'}
                                    {' • Status: '}{task.status || 'UNKNOWN'}
                                  </Typography>
                                }
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}
                  </Box>
                );
              })}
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
