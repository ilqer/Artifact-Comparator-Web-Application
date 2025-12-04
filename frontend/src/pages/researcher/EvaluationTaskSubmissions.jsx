import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
  Stack,
  TextField,
  InputAdornment,
  ToggleButtonGroup,
  ToggleButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Menu,
  Grid
} from '@mui/material';
import {
  ArrowBack,
  Refresh,
  FileDownload,
  Visibility,
  Search as SearchIcon,
  FilterList
} from '@mui/icons-material';
import { researcherEvaluationService } from '../../services/api';

const formatDuration = (seconds) => {
  if (seconds === undefined || seconds === null) return '—';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) {
    return `${secs}s`;
  }
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
};

const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString();
};

const statusColor = (status) => {
  switch (status) {
    case 'SUBMITTED':
      return 'success';
    case 'IN_PROGRESS':
      return 'info';
    case 'PENDING':
      return 'default';
    case 'REVIEWED':
      return 'primary';
    default:
      return 'default';
  }
};

const decisionConfig = {
  BUG: { label: 'Bug', color: 'error' },
  EXPECTED_CHANGE: { label: 'Expected Change', color: 'warning' }
};

const EvaluationTaskSubmissions = () => {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [decisionFilter, setDecisionFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState('participant');
  const [sortDirection, setSortDirection] = useState('asc');
  const [anchorEl, setAnchorEl] = useState(null);

  const taskTitle = submissions[0]?.taskTitle || 'Evaluation Task';
  const studyTitle = submissions[0]?.studyTitle || 'Study';

  useEffect(() => {
    loadSubmissions();
  }, [taskId]);

  const loadSubmissions = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await researcherEvaluationService.getTaskSubmissions(taskId);
      setSubmissions(response.data || []);
    } catch (err) {
      console.error('Failed to load submissions', err);
      setError('Unable to load submissions for this task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleExportClose = () => {
    setAnchorEl(null);
  };

  const handleExport = async (format) => {
    handleExportClose();
    try {
      const response = await researcherEvaluationService.exportTaskSubmissions(taskId, format);
      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || (format === 'json' ? 'application/json' : 'text/csv')
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const contentDisposition = response.headers['content-disposition'];
      let filename = `task-${taskId}-submissions.${format}`;
      if (contentDisposition) {
        const match = contentDisposition.match(/filename=(.*)/);
        if (match && match[1]) {
          filename = match[1].replace(/"/g, '');
        }
      }
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export submissions', err);
      setError('Unable to export submissions right now. Please try again.');
    }
  };

  const filteredSubmissions = useMemo(() => {
    let data = submissions.slice();

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      data = data.filter((item) =>
        (item.participantName || '').toLowerCase().includes(term) ||
        (item.participantEmail || '').toLowerCase().includes(term)
      );
    }

    if (statusFilter === 'SUBMITTED') {
      data = data.filter((item) => item.submitted);
    } else if (statusFilter === 'PENDING') {
      data = data.filter((item) => item.status === 'PENDING');
    } else if (statusFilter === 'IN_PROGRESS') {
      data = data.filter((item) => item.status === 'IN_PROGRESS');
    }

    if (decisionFilter === 'BUG') {
      data = data.filter((item) => item.snapshotDecision === 'BUG');
    } else if (decisionFilter === 'EXPECTED_CHANGE') {
      data = data.filter((item) => item.snapshotDecision === 'EXPECTED_CHANGE');
    } else if (decisionFilter === 'UNSET') {
      data = data.filter((item) => !item.snapshotDecision);
    }

    data.sort((a, b) => {
      let aValue;
      let bValue;

      switch (sortKey) {
        case 'time':
          aValue = a.timeSpentSeconds || 0;
          bValue = b.timeSpentSeconds || 0;
          break;
        case 'submittedAt':
          aValue = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
          bValue = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
          break;
        default:
          aValue = (a.participantName || '').toLowerCase();
          bValue = (b.participantName || '').toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return data;
  }, [submissions, searchTerm, statusFilter, decisionFilter, sortKey, sortDirection]);

  const stats = useMemo(() => {
    const total = submissions.length;
    const submittedCount = submissions.filter((item) => item.submitted).length;
    const bugCount = submissions.filter((item) => item.snapshotDecision === 'BUG').length;
    const expectedCount = submissions.filter((item) => item.snapshotDecision === 'EXPECTED_CHANGE').length;
    const annotationTotal = submissions.reduce((acc, item) => acc + (item.annotationCount || 0), 0);
    return {
      total,
      submittedCount,
      pendingCount: total - submittedCount,
      bugCount,
      expectedCount,
      annotationTotal
    };
  }, [submissions]);

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate(`/researcher/evaluation-tasks/${taskId}`)}>
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Task Submissions
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {taskTitle} • {studyTitle}
            </Typography>
          </Box>
        </Box>
        <Stack direction="row" spacing={1}>
          <IconButton onClick={loadSubmissions}>
            <Refresh />
          </IconButton>
          <Button
            variant="outlined"
            startIcon={<FileDownload />}
            onClick={handleExportClick}
          >
            Export
          </Button>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleExportClose}
          >
            <MenuItem onClick={() => handleExport('csv')}>Download CSV</MenuItem>
            <MenuItem onClick={() => handleExport('json')}>Download JSON</MenuItem>
          </Menu>
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="caption" color="text.secondary">Assignments</Typography>
            <Typography variant="h5" fontWeight={700}>{stats.submittedCount}/{stats.total}</Typography>
            <Typography variant="body2" color="text.secondary">Submitted</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="caption" color="text.secondary">Pending</Typography>
            <Typography variant="h5" fontWeight={700}>{stats.pendingCount}</Typography>
            <Typography variant="body2" color="text.secondary">Not yet submitted</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="caption" color="text.secondary">Bug Decisions</Typography>
            <Typography variant="h5" fontWeight={700}>{stats.bugCount}</Typography>
            <Typography variant="body2" color="text.secondary">Reported regressions</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="caption" color="text.secondary">Expected Changes</Typography>
            <Typography variant="h5" fontWeight={700}>{stats.expectedCount}</Typography>
            <Typography variant="body2" color="text.secondary">Benign differences</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="caption" color="text.secondary">Annotations</Typography>
            <Typography variant="h5" fontWeight={700}>{stats.annotationTotal}</Typography>
            <Typography variant="body2" color="text.secondary">Total notes & highlights</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2, mb: 3 }} elevation={0}>
        <Stack spacing={2}>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <TextField
              placeholder="Search participant"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
              fullWidth
            />
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel id="decision-filter-label">Decision</InputLabel>
              <Select
                labelId="decision-filter-label"
                label="Decision"
                value={decisionFilter}
                onChange={(e) => setDecisionFilter(e.target.value)}
              >
                <MenuItem value="ALL">All</MenuItem>
                <MenuItem value="BUG">Bug</MenuItem>
                <MenuItem value="EXPECTED_CHANGE">Expected change</MenuItem>
                <MenuItem value="UNSET">No decision</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel id="sort-key-label">Sort by</InputLabel>
              <Select
                labelId="sort-key-label"
                label="Sort by"
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value)}
              >
                <MenuItem value="participant">Participant</MenuItem>
                <MenuItem value="time">Time spent</MenuItem>
                <MenuItem value="submittedAt">Submission date</MenuItem>
              </Select>
            </FormControl>
            <ToggleButtonGroup
              value={sortDirection}
              exclusive
              onChange={(_, value) => value && setSortDirection(value)}
              size="small"
              color="primary"
            >
              <ToggleButton value="asc">Asc</ToggleButton>
              <ToggleButton value="desc">Desc</ToggleButton>
            </ToggleButtonGroup>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <FilterList fontSize="small" color="action" />
            <ToggleButtonGroup
              value={statusFilter}
              exclusive
              onChange={(_, value) => value && setStatusFilter(value)}
              size="small"
              color="primary"
            >
              <ToggleButton value="ALL">All</ToggleButton>
              <ToggleButton value="SUBMITTED">Submitted</ToggleButton>
              <ToggleButton value="IN_PROGRESS">In Progress</ToggleButton>
              <ToggleButton value="PENDING">Pending</ToggleButton>
            </ToggleButtonGroup>
            <Button onClick={() => {
              setStatusFilter('ALL');
              setDecisionFilter('ALL');
              setSearchTerm('');
              setSortKey('participant');
              setSortDirection('asc');
            }}>
              Reset
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {filteredSubmissions.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No submissions found
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Adjust your filters or wait for participants to submit their evaluations.
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell><strong>Participant</strong></TableCell>
                <TableCell align="center"><strong>Status</strong></TableCell>
                <TableCell align="center"><strong>Decision</strong></TableCell>
                <TableCell align="center"><strong>Confidence</strong></TableCell>
                <TableCell align="center"><strong>Time Spent</strong></TableCell>
                <TableCell align="center"><strong>Submitted At</strong></TableCell>
                <TableCell align="center"><strong>Annotations</strong></TableCell>
                <TableCell align="center"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredSubmissions.map((submission) => {
                const decision = submission.snapshotDecision;
                const decisionInfo = decisionConfig[decision] || null;
                return (
                  <TableRow key={submission.assignmentId} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {submission.participantName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {submission.participantEmail}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={submission.status}
                        color={statusColor(submission.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      {decisionInfo ? (
                        <Chip label={decisionInfo.label} color={decisionInfo.color} size="small" />
                      ) : (
                        <Typography variant="body2" color="text.secondary">—</Typography>
                      )}
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        {submission.snapshotConfidence || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        {formatDuration(submission.timeSpentSeconds)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2">
                        {formatDateTime(submission.submittedAt)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip label={submission.annotationCount || 0} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<Visibility />}
                        disabled={!submission.submitted}
                        onClick={() => navigate(`/researcher/evaluation-tasks/${taskId}/submissions/${submission.assignmentId}`)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Container>
  );
};

export default EvaluationTaskSubmissions;
