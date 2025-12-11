import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Chip,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { reviewerEvaluationService } from '../../services/api';

const ReviewerEvaluationComparison = () => {
  const { studyId } = useParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState('');
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studyId]);

  const loadTasks = async () => {
    try {
      setInitialLoading(true);
      const response = await reviewerEvaluationService.getDashboard(studyId);
      setTasks(response.data?.filterOptions?.tasks || []);
    } catch (err) {
      console.error('Failed to load tasks for comparison', err);
      setError(err.response?.data?.message || 'Unable to load tasks.');
    } finally {
      setInitialLoading(false);
    }
  };

  const loadComparison = async (taskId) => {
    if (!taskId) {
      setComparison(null);
      return;
    }
    try {
      setLoading(true);
      setError('');
      const response = await reviewerEvaluationService.getComparison(studyId, taskId);
      setComparison(response.data);
    } catch (err) {
      console.error('Failed to load comparison data', err);
      setError(err.response?.data?.message || 'Unable to load comparison information.');
      setComparison(null);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskChange = (value) => {
    setSelectedTask(value);
    loadComparison(value);
  };

  if (initialLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Evaluation Comparison
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Select a task to compare participant evaluations.
          </Typography>
        </Box>
        <Box sx={{ flexGrow: 1 }} />
        <Button variant="outlined" onClick={() => navigate(-1)}>
          Back
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 3 }} elevation={0}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Select Task</InputLabel>
              <Select
                label="Select Task"
                value={selectedTask}
                onChange={(e) => handleTaskChange(e.target.value)}
              >
                <MenuItem value="">
                  <em>Choose a task</em>
                </MenuItem>
                {tasks.map((task) => (
                  <MenuItem key={task.id} value={task.id}>
                    {task.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && comparison && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h5" fontWeight={600} gutterBottom>
            Task: {comparison.taskTitle}{' '}
            <Typography component="span" variant="body2" color="text.secondary">
              · {comparison.artifactType}
            </Typography>
          </Typography>

          <Table size="small" sx={{ mb: 3 }}>
            <TableHead>
              <TableRow>
                <TableCell>Participant</TableCell>
                <TableCell>Submitted</TableCell>
                <TableCell>Time Spent</TableCell>
                <TableCell>Annotations</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Quality</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(comparison.rows || []).map((row) => (
                <TableRow key={row.assignmentId}>
                  <TableCell>{row.participantName}</TableCell>
                  <TableCell>{formatDateTime(row.submittedAt)}</TableCell>
                  <TableCell>{formatDuration(row.timeSpentSeconds)}</TableCell>
                  <TableCell>{row.annotationCount || 0}</TableCell>
                  <TableCell>
                    {row.reviewerStatus ? (
                      <Chip
                        label={row.reviewerStatus}
                        color={
                          row.reviewerStatus === 'VALID'
                            ? 'success'
                            : row.reviewerStatus === 'SUSPICIOUS'
                              ? 'warning'
                              : 'default'
                        }
                        size="small"
                      />
                    ) : (
                      <Chip label="UNREVIEWED" size="small" />
                    )}
                  </TableCell>
                  <TableCell>{row.reviewerQualityScore || '—'}</TableCell>
                  <TableCell align="right">
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() =>
                        navigate(`/reviewer/studies/${studyId}/evaluations/${row.assignmentId}`)
                      }
                    >
                      Open
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Stack spacing={2}>
            {(comparison.rows || []).map((row) => (
              <Accordion key={`detail-${row.assignmentId}`} disableGutters>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    {row.participantName} — Submission Snapshot
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  {row.submissionData ? (
                    <Paper
                      variant="outlined"
                      sx={{ p: 2, bgcolor: 'background.default', maxHeight: 320, overflow: 'auto' }}
                    >
                      <Typography
                        component="pre"
                        sx={{ fontFamily: 'monospace', fontSize: '0.85rem', mb: 0 }}
                      >
                        {JSON.stringify(row.submissionData, null, 2)}
                      </Typography>
                    </Paper>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Submission data is not available.
                    </Typography>
                  )}
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        </Box>
      )}
    </Container>
  );
};

const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString();
};

const formatDuration = (seconds) => {
  if (seconds === null || seconds === undefined) return '—';
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}m ${remaining.toString().padStart(2, '0')}s`;
};

export default ReviewerEvaluationComparison;
