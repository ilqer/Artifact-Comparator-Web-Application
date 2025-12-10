import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { ArrowBack, Visibility } from '@mui/icons-material';
import { researcherEvaluationService, studyService } from '../../services/api';

const EvaluationTaskParticipants = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [availableParticipants, setAvailableParticipants] = useState([]);
  const [participantDialogOpen, setParticipantDialogOpen] = useState(false);
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [assignDueDate, setAssignDueDate] = useState('');
  const [dialogError, setDialogError] = useState('');
  const [addingParticipants, setAddingParticipants] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load task details and participants in parallel
      const [taskResponse, participantsResponse] = await Promise.all([
        researcherEvaluationService.getTask(id),
        researcherEvaluationService.getTaskParticipants(id)
      ]);

      const taskData = taskResponse.data;
      setTask(taskData);
      const assignmentData = participantsResponse.data || [];
      setAssignments(assignmentData);

      if (taskData?.studyId) {
        const availableResp = await studyService.getAvailableParticipants(taskData.studyId);
        const participantUsers = (availableResp.data || []).map((participant) => ({
          id: participant.participantId || participant.id,
          fullName: participant.participantName || participant.fullName,
          email: participant.participantEmail || participant.email
        }));
        const assignedIds = new Set(assignmentData.map((assignment) => assignment.participantId));
        const available = participantUsers.filter((participant) => !assignedIds.has(participant.id));
        setAvailableParticipants(available);
      } else {
        setAvailableParticipants([]);
      }

    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load participant data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = () => {
    setDialogError('');
    setSelectedParticipants([]);
    setAssignDueDate('');
    setParticipantDialogOpen(true);
  };

  const handleAddParticipants = async () => {
    if (selectedParticipants.length === 0) {
      setDialogError('Select at least one participant.');
      return;
    }
    try {
      setAddingParticipants(true);
      await researcherEvaluationService.addTaskParticipants(id, {
        participantIds: selectedParticipants,
        dueDate: assignDueDate ? new Date(assignDueDate).toISOString() : null
      });
      setParticipantDialogOpen(false);
      setSelectedParticipants([]);
      setAssignDueDate('');
      await loadData();
    } catch (err) {
      console.error('Failed to add participants', err);
      setDialogError(err.response?.data?.message || 'Unable to add participants.');
    } finally {
      setAddingParticipants(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING':
        return 'warning';
      case 'IN_PROGRESS':
        return 'info';
      case 'COMPLETED':
        return 'success';
      case 'OVERDUE':
        return 'error';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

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
          <IconButton onClick={() => navigate(`/researcher/evaluation-tasks/${id}`)}>
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography variant="h4" fontWeight={700}>
              Task Participants
            </Typography>
            {task && (
              <Typography variant="body2" color="text.secondary">
                {task.title}
              </Typography>
            )}
          </Box>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant="contained"
            onClick={handleOpenDialog}
            disabled={availableParticipants.length === 0}
          >
            Add Participants
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate('/researcher/evaluation-tasks')}
          >
            Back to All Tasks
          </Button>
        </Stack>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {assignments.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No Participants Assigned
          </Typography>
          <Typography variant="body2" color="text.secondary">
            This task has no participants assigned yet.
          </Typography>
        </Paper>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'action.hover' }}>
                <TableCell><strong>Participant</strong></TableCell>
                <TableCell><strong>Email</strong></TableCell>
                <TableCell align="center"><strong>Status</strong></TableCell>
              <TableCell align="center"><strong>Assigned Date</strong></TableCell>
              <TableCell align="center"><strong>Due Date</strong></TableCell>
              <TableCell align="center"><strong>Completed Date</strong></TableCell>
              <TableCell align="center"><strong>Progress</strong></TableCell>
              <TableCell align="center"><strong>Actions</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {assignments.map((assignment) => (
              <TableRow key={assignment.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {assignment.participantName}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {assignment.participantEmail}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={assignment.status}
                      color={getStatusColor(assignment.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2">
                      {formatDate(assignment.assignedAt)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2">
                      {formatDate(assignment.dueDate)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Typography variant="body2">
                      {formatDate(assignment.completedAt)}
                    </Typography>
                  </TableCell>
                <TableCell align="center">
                  <Typography variant="body2">
                    {assignment.completedCount || 0} / {assignment.totalCount || 0}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Visibility />}
                    disabled={assignment.status !== 'COMPLETED' && assignment.status !== 'SUBMITTED'}
                    onClick={() => navigate(`/researcher/evaluation-tasks/${id}/submissions/${assignment.id}`)}
                  >
                    Review
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
          </Table>
        </TableContainer>
      )}

      {assignments.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Showing {assignments.length} participant{assignments.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
      )}

      <Dialog open={participantDialogOpen} onClose={() => setParticipantDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Participants</DialogTitle>
        <DialogContent dividers>
          {availableParticipants.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No available participants to add.
            </Typography>
          ) : (
            <Stack spacing={2}>
              <FormControl fullWidth>
                <InputLabel>Select Participants</InputLabel>
                <Select
                  multiple
                  label="Select Participants"
                  value={selectedParticipants}
                  onChange={(event) => {
                    setDialogError('');
                    setSelectedParticipants(event.target.value);
                  }}
                  renderValue={(selected) =>
                    selected
                      .map((value) => {
                        const participant = availableParticipants.find((p) => p.id === value);
                        return participant ? participant.fullName || participant.email : value;
                      })
                      .join(', ')
                  }
                >
                  {availableParticipants.map((participant) => (
                    <MenuItem key={participant.id} value={participant.id}>
                      {participant.fullName || participant.email} ({participant.email})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Due Date"
                type="datetime-local"
                value={assignDueDate}
                onChange={(event) => setAssignDueDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              {dialogError && (
                <Alert severity="error" onClose={() => setDialogError('')}>
                  {dialogError}
                </Alert>
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setParticipantDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleAddParticipants}
            disabled={availableParticipants.length === 0 || addingParticipants}
          >
            {addingParticipants ? 'Adding...' : 'Add Participants'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default EvaluationTaskParticipants;
