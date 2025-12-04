import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Card, CardContent, CardActions,
  Grid, Chip, Stack, IconButton, Alert, CircularProgress, Divider, Button,
  Pagination, MenuItem, Select, FormControl, InputLabel
} from '@mui/material';
import {
  Assignment as AssignmentIcon, ArrowForward as ArrowForwardIcon,
  ArrowBack as ArrowBackIcon, AccessTime as AccessTimeIcon,
  CheckCircle as CheckCircleIcon, PlayArrow as PlayArrowIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';
import { evaluationService } from '../../services/api';

const EvaluationTasks = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => {
    loadTasks();
  }, [page, pageSize]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await evaluationService.getMyTasks(page, pageSize);
      setTasks(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
    } catch (err) {
      console.error('Error loading evaluation tasks:', err);
      setError('Failed to load evaluation tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getTaskTypeLabel = (taskTypeName) => {
    if (!taskTypeName) return 'N/A';
    return taskTypeName;
  };

  const getTaskTypeColor = (taskTypeName) => {
    if (!taskTypeName) return 'default';
    const colorMap = {
      'Bug Report Evaluation': 'error',
      'Code Clone Detection': 'primary',
      'SOLID Violation Analysis': 'warning',
      'Snapshot Comparison': 'info'
    };
    return colorMap[taskTypeName] || 'secondary';
  };

  const getStatusColor = (status) => {
    const statusColors = {
      'PENDING': 'default',
      'IN_PROGRESS': 'warning',
      'SUBMITTED': 'success',
      'REVIEWED': 'info'
    };
    return statusColors[status] || 'default';
  };

  const getStatusLabel = (status) => {
    const statusLabels = {
      'PENDING': 'Not Started',
      'IN_PROGRESS': 'In Progress',
      'SUBMITTED': 'Submitted',
      'REVIEWED': 'Reviewed'
    };
    return statusLabels[status] || status;
  };

  const formatDueDate = (dueDate) => {
    if (!dueDate) return 'No deadline';
    const date = new Date(dueDate);
    const now = new Date();
    const diffTime = date - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return 'Overdue';
    } else if (diffDays === 0) {
      return 'Due today';
    } else if (diffDays === 1) {
      return 'Due tomorrow';
    } else if (diffDays <= 7) {
      return `Due in ${diffDays} days`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getDueDateColor = (dueDate) => {
    if (!dueDate) return 'text.secondary';
    const date = new Date(dueDate);
    const now = new Date();
    const diffDays = Math.ceil((date - now) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'error.main';
    if (diffDays <= 3) return 'error.main';
    if (diffDays <= 7) return 'warning.main';
    return 'text.secondary';
  };

  const handleStartTask = async (assignmentId, e) => {
    e.stopPropagation();
    try {
      await evaluationService.startTask(assignmentId);
      navigate(`/participant/evaluation/${assignmentId}`);
    } catch (err) {
      console.error('Error starting task:', err);
      setError('Failed to start task. Please try again.');
    }
  };

  const handleViewTask = (assignmentId, status) => {
    navigate(`/participant/evaluation/${assignmentId}`);
  };

  if (loading && tasks.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton
            onClick={() => navigate('/dashboard')}
            sx={{
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              '&:hover': { bgcolor: 'action.hover' }
            }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              My Evaluation Tasks
            </Typography>
            <Typography variant="body2" color="text.secondary">
              View and complete your assigned evaluation tasks
            </Typography>
          </Box>
        </Box>

        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Page Size</InputLabel>
          <Select
            value={pageSize}
            label="Page Size"
            onChange={(e) => {
              setPageSize(e.target.value);
              setPage(0);
            }}
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={20}>20</MenuItem>
            <MenuItem value={50}>50</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {tasks.length === 0 ? (
        <Card elevation={0} sx={{ border: 1, borderColor: 'divider', p: 4, textAlign: 'center' }}>
          <AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" mb={2}>
            No evaluation tasks assigned
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            You don't have any evaluation tasks at the moment. Check back later for new assignments.
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </Card>
      ) : (
        <>
          <Grid container spacing={3}>
            {tasks.map((assignment) => (
              <Grid item xs={12} md={6} lg={4} key={assignment.id}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    border: 1,
                    borderColor: 'divider',
                    transition: 'all 0.3s',
                    '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' },
                    cursor: 'pointer'
                  }}
                  onClick={() => handleViewTask(assignment.id, assignment.status)}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" gap={1}>
                      <Chip
                        label={getTaskTypeLabel(assignment.taskTypeName)}
                        color={getTaskTypeColor(assignment.taskTypeName)}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                      <Chip
                        label={getStatusLabel(assignment.status)}
                        color={getStatusColor(assignment.status)}
                        size="small"
                        variant="outlined"
                      />
                      {assignment.status === 'SUBMITTED' && (
                        <Chip
                          icon={<CheckCircleIcon />}
                          label="Done"
                          color="success"
                          size="small"
                        />
                      )}
                    </Stack>

                    <Typography variant="h6" fontWeight={600} gutterBottom noWrap title={assignment.taskTitle}>
                      {assignment.taskTitle}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        mb: 2,
                        minHeight: 40
                      }}
                    >
                      {assignment.taskDescription || 'No description available'}
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    <Stack spacing={1.5}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ minWidth: 80 }}>
                          Assignment ID:
                        </Typography>
                        <Typography variant="body2" fontWeight={500}>
                          #{assignment.id}
                        </Typography>
                      </Box>

                      {assignment.dueDate && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AccessTimeIcon sx={{ fontSize: 16, color: getDueDateColor(assignment.dueDate) }} />
                          <Typography
                            variant="body2"
                            fontWeight={500}
                            sx={{ color: getDueDateColor(assignment.dueDate) }}
                          >
                            {formatDueDate(assignment.dueDate)}
                          </Typography>
                        </Box>
                      )}

                      {assignment.assignedAt && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 80 }}>
                            Assigned:
                          </Typography>
                          <Typography variant="body2">
                            {new Date(assignment.assignedAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                      )}

                      {assignment.submittedAt && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 80 }}>
                            Submitted:
                          </Typography>
                          <Typography variant="body2" color="success.main" fontWeight={600}>
                            {new Date(assignment.submittedAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                      )}
                    </Stack>
                  </CardContent>

                  <Divider />

                  <CardActions sx={{ p: 2, justifyContent: 'flex-end' }}>
                    {assignment.status === 'PENDING' ? (
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<PlayArrowIcon />}
                        onClick={(e) => handleStartTask(assignment.id, e)}
                      >
                        Start Task
                      </Button>
                    ) : assignment.status === 'IN_PROGRESS' ? (
                      <Button
                        size="small"
                        variant="contained"
                        endIcon={<ArrowForwardIcon />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewTask(assignment.id, assignment.status);
                        }}
                      >
                        Continue
                      </Button>
                    ) : (
                      <Button
                        size="small"
                        endIcon={<DescriptionIcon />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewTask(assignment.id, assignment.status);
                        }}
                      >
                        View Details
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>

          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination
                count={totalPages}
                page={page + 1}
                onChange={(e, value) => setPage(value - 1)}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default EvaluationTasks;
