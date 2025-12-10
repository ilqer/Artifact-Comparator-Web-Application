import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  List,
  ListItem,
  ListItemText,
  IconButton
} from '@mui/material';
import { BarChart } from '@mui/x-charts';
import RefreshIcon from '@mui/icons-material/Refresh';
import { reviewerEvaluationService } from '../../services/api';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const initialFilters = {
  participantId: '',
  status: '',
  taskId: '',
  taskType: '',
  submittedFrom: '',
  submittedTo: '',
  qualityScore: '',
  minQualityScore: '',
  maxQualityScore: '',
  minTimeSeconds: '',
  maxTimeSeconds: ''
};

const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString();
};

const ReviewerStudyDashboard = () => {
  const { studyId } = useParams();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState(initialFilters);
  const [fastThreshold, setFastThreshold] = useState(20);
  const [applyingFilters, setApplyingFilters] = useState(false);

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studyId]);

  const loadDashboard = async (overrideFilters = filters, overrideThreshold = fastThreshold) => {
    try {
      setLoading(true);
      setError('');
      const params = buildQueryParams(overrideFilters);
      if (overrideThreshold) {
        params.fastThresholdSeconds = overrideThreshold;
      }
      const response = await reviewerEvaluationService.getDashboard(studyId, params);
      setDashboard(response.data);
      if (response.data?.fastThresholdSeconds) {
        setFastThreshold(response.data.fastThresholdSeconds);
      }
    } catch (err) {
      console.error('Failed to load reviewer dashboard', err);
      setError(err.response?.data?.message || 'Unable to load reviewer dashboard.');
    } finally {
      setLoading(false);
    }
  };

  const buildQueryParams = (currentFilters) => {
    const params = {};
    Object.entries(currentFilters).forEach(([key, value]) => {
      if (value !== '' && value !== null && value !== undefined) {
        params[key] = value;
      }
    });
    return params;
  };

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyFilters = async () => {
    setApplyingFilters(true);
    await loadDashboard(filters, fastThreshold);
    setApplyingFilters(false);
  };

  const handleClearFilters = () => {
    setFilters(initialFilters);
    loadDashboard(initialFilters, fastThreshold);
  };

  const qualitySeries = useMemo(() => {
    if (!dashboard?.qualityDistribution) return [];
    return Object.entries(dashboard.qualityDistribution).map(([score, count]) => ({
      score,
      count
    }));
  }, [dashboard]);

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error && !dashboard) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        <Button variant="outlined" onClick={() => loadDashboard()}>
          Retry
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Reviewer Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Study #{dashboard?.studyId} — {dashboard?.studyTitle || 'Untitled study'}
          </Typography>
        </Box>
        <Box sx={{ flexGrow: 1 }} />
        <IconButton onClick={() => loadDashboard()}>
          <RefreshIcon />
        </IconButton>
      </Stack>

      {error && (
        <Alert severity="warning" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3 }} elevation={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Filters
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Participant</InputLabel>
                  <Select
                    label="Participant"
                    value={filters.participantId}
                    onChange={(e) => handleFilterChange('participantId', e.target.value)}
                  >
                    <MenuItem value="">
                      <em>All</em>
                    </MenuItem>
                    {(dashboard?.filterOptions?.participants || []).map((option) => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Status</InputLabel>
                  <Select
                    label="Status"
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                  >
                    <MenuItem value="">
                      <em>All</em>
                    </MenuItem>
                    {(dashboard?.filterOptions?.statuses || []).map((status) => (
                      <MenuItem key={status} value={status}>
                        {status}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Task</InputLabel>
                  <Select
                    label="Task"
                    value={filters.taskId}
                    onChange={(e) => handleFilterChange('taskId', e.target.value)}
                  >
                    <MenuItem value="">
                      <em>All</em>
                    </MenuItem>
                    {(dashboard?.filterOptions?.tasks || []).map((option) => (
                      <MenuItem key={option.id} value={option.id}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth size="small">
                  <InputLabel>Task Type</InputLabel>
                  <Select
                    label="Task Type"
                    value={filters.taskType}
                    onChange={(e) => handleFilterChange('taskType', e.target.value)}
                  >
                    <MenuItem value="">
                      <em>All</em>
                    </MenuItem>
                    {(dashboard?.filterOptions?.taskTypes || []).map((type) => (
                      <MenuItem key={type} value={type}>
                        {type}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  label="Submitted From"
                  type="datetime-local"
                  size="small"
                  fullWidth
                  value={filters.submittedFrom}
                  onChange={(e) => handleFilterChange('submittedFrom', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  label="Submitted To"
                  type="datetime-local"
                  size="small"
                  fullWidth
                  value={filters.submittedTo}
                  onChange={(e) => handleFilterChange('submittedTo', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={4} md={2}>
                <TextField
                  label="Quality Score"
                  type="number"
                  size="small"
                  fullWidth
                  value={filters.qualityScore}
                  onChange={(e) => handleFilterChange('qualityScore', e.target.value)}
                  inputProps={{ min: 1, max: 5 }}
                />
              </Grid>
              <Grid item xs={12} sm={4} md={2}>
                <TextField
                  label="Min Quality"
                  type="number"
                  size="small"
                  fullWidth
                  value={filters.minQualityScore}
                  onChange={(e) => handleFilterChange('minQualityScore', e.target.value)}
                  inputProps={{ min: 1, max: 5 }}
                />
              </Grid>
              <Grid item xs={12} sm={4} md={2}>
                <TextField
                  label="Max Quality"
                  type="number"
                  size="small"
                  fullWidth
                  value={filters.maxQualityScore}
                  onChange={(e) => handleFilterChange('maxQualityScore', e.target.value)}
                  inputProps={{ min: 1, max: 5 }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  label="Min Time (sec)"
                  type="number"
                  size="small"
                  fullWidth
                  value={filters.minTimeSeconds}
                  onChange={(e) => handleFilterChange('minTimeSeconds', e.target.value)}
                  inputProps={{ min: 0 }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  label="Max Time (sec)"
                  type="number"
                  size="small"
                  fullWidth
                  value={filters.maxTimeSeconds}
                  onChange={(e) => handleFilterChange('maxTimeSeconds', e.target.value)}
                  inputProps={{ min: 0 }}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  label="Fast Threshold (sec)"
                  type="number"
                  size="small"
                  fullWidth
                  value={fastThreshold}
                  onChange={(e) => setFastThreshold(e.target.value)}
                  inputProps={{ min: 1 }}
                />
              </Grid>
            </Grid>
            <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
              <Button
                variant="contained"
                onClick={handleApplyFilters}
                disabled={applyingFilters}
              >
                {applyingFilters ? 'Applying...' : 'Apply Filters'}
              </Button>
              <Button variant="text" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            </Stack>
          </Paper>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Stack spacing={2}>
            <StatsCard
              title="Total Evaluations"
              value={dashboard?.stats?.totalEvaluations || 0}
            />
            <StatsCard
              title="Valid"
              value={dashboard?.stats?.validEvaluations || 0}
              color="success.main"
            />
            <StatsCard
              title="Suspicious"
              value={dashboard?.stats?.suspiciousEvaluations || 0}
              color="warning.main"
            />
            <StatsCard
              title="Incomplete"
              value={dashboard?.stats?.incompleteEvaluations || 0}
              color="error.main"
            />
            <StatsCard
              title="Fast Evaluations"
              value={dashboard?.stats?.fastEvaluations || 0}
            />
            <StatsCard
              title="Avg. Quality Score"
              value={
                dashboard?.stats?.averageQualityScore
                  ? dashboard.stats.averageQualityScore.toFixed(2)
                  : '—'
              }
            />
          </Stack>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }} elevation={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Suspicious Evaluations
            </Typography>
            <EvaluationList
              evaluations={dashboard?.suspiciousEvaluations || []}
              emptyMessage="No suspicious evaluations."
              onOpen={(assignmentId) => navigate(`/reviewer/studies/${studyId}/evaluations/${assignmentId}`)}
            />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }} elevation={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Incomplete Evaluations
            </Typography>
            <EvaluationList
              evaluations={dashboard?.incompleteEvaluations || []}
              emptyMessage="No incomplete evaluations."
              onOpen={(assignmentId) => navigate(`/reviewer/studies/${studyId}/evaluations/${assignmentId}`)}
            />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }} elevation={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Unusually Fast Evaluations
            </Typography>
            <EvaluationList
              evaluations={dashboard?.fastEvaluations || []}
              emptyMessage="No unusually fast evaluations."
              onOpen={(assignmentId) => navigate(`/reviewer/studies/${studyId}/evaluations/${assignmentId}`)}
            />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }} elevation={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Quality Score Distribution
            </Typography>
            {qualitySeries.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No reviewer quality scores recorded yet.
              </Typography>
            ) : (
              <BarChart
                height={250}
                series={[{ data: qualitySeries.map((item) => item.count), label: 'Evaluations' }]}
                xAxis={[
                  {
                    scaleType: 'band',
                    data: qualitySeries.map((item) => item.score),
                    label: 'Score'
                  }
                ]}
              />
            )}
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 1 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }} elevation={0}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
              <Typography variant="h6" fontWeight={600}>
                Evaluations
              </Typography>
              <Button
                size="small"
                onClick={() => navigate(`/reviewer/studies/${studyId}/comparison`)}
              >
                Compare by Task
              </Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Participant</TableCell>
                  <TableCell>Task</TableCell>
                  <TableCell>Submitted</TableCell>
                  <TableCell>Time Spent</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Quality</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(dashboard?.evaluations || []).map((item) => (
                  <TableRow key={item.assignmentId}>
                    <TableCell>{item.participantName}</TableCell>
                    <TableCell>{item.taskTitle}</TableCell>
                    <TableCell>
                      {formatDateTime(item.submittedAt)}
                      <Typography variant="caption" color="text.secondary" display="block">
                        {item.submittedAt ? dayjs(item.submittedAt).fromNow() : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>{formatDuration(item.timeSpentSeconds)}</TableCell>
                    <TableCell>
                      {item.reviewerStatus ? (
                        <Chip
                          label={item.reviewerStatus}
                          color={
                            item.reviewerStatus === 'VALID'
                              ? 'success'
                              : item.reviewerStatus === 'SUSPICIOUS'
                                ? 'warning'
                                : 'default'
                          }
                          size="small"
                        />
                      ) : (
                        <Chip label="UNREVIEWED" size="small" />
                      )}
                    </TableCell>
                    <TableCell>{item.reviewerQualityScore || '—'}</TableCell>
                    <TableCell align="right">
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() =>
                          navigate(`/reviewer/studies/${studyId}/evaluations/${item.assignmentId}`)
                        }
                      >
                        Open
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }} elevation={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Participant Summary
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Participant</TableCell>
                  <TableCell align="right">Evaluations</TableCell>
                  <TableCell align="right">Avg. Score</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(dashboard?.participantSummaries || []).map((summary) => (
                  <TableRow key={summary.participantId}>
                    <TableCell>
                      <Typography variant="subtitle2">{summary.participantName}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Suspicious {summary.suspiciousCount} · Incomplete {summary.incompleteCount}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">{summary.evaluationCount}</TableCell>
                    <TableCell align="right">
                      {summary.averageQualityScore ? summary.averageQualityScore.toFixed(2) : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

const StatsCard = ({ title, value, color }) => (
  <Card variant="outlined" sx={{ borderColor: color ? color : 'divider' }}>
    <CardContent>
      <Typography variant="subtitle2" color="text.secondary">
        {title}
      </Typography>
      <Typography variant="h4" fontWeight={700} color={color ? color : 'text.primary'}>
        {value}
      </Typography>
    </CardContent>
  </Card>
);

const EvaluationList = ({ evaluations, emptyMessage, onOpen }) => {
  if (!evaluations || evaluations.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        {emptyMessage}
      </Typography>
    );
  }

  return (
    <List dense>
      {evaluations.map((item) => (
        <ListItem
          key={item.assignmentId}
          divider
          secondaryAction={
            <Button variant="text" size="small" onClick={() => onOpen(item.assignmentId)}>
              View
            </Button>
          }
        >
          <ListItemText
            primary={`${item.participantName} • ${item.taskTitle}`}
            secondary={
              <>
                Submitted {formatDateTime(item.submittedAt)} • Time {formatDuration(item.timeSpentSeconds)}
              </>
            }
          />
        </ListItem>
      ))}
    </List>
  );
};

const formatDuration = (seconds) => {
  if (seconds === null || seconds === undefined) return '—';
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}m ${remaining.toString().padStart(2, '0')}s`;
};

export default ReviewerStudyDashboard;
