import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Paper, IconButton, Alert, CircularProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, Button, Stack
} from '@mui/material';
import { ArrowBack, Visibility, PictureAsPdf, TableChart } from '@mui/icons-material';
import { researcherEvaluationService } from '../../services/api';

const EvaluationTaskParticipants = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exportingPDF, setExportingPDF] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);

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

      setTask(taskResponse.data);
      setAssignments(participantsResponse.data || []);

    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load participant data. Please try again.');
    } finally {
      setLoading(false);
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

  const handleExportPDF = async () => {
    try {
      setExportingPDF(true);
      const response = await researcherEvaluationService.exportTaskParticipantsAsPDF(id);
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `task_participants_${id}_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting PDF:', err);
      alert('Failed to export PDF: ' + (err.response?.data?.message || err.message));
    } finally {
      setExportingPDF(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      setExportingExcel(true);
      const response = await researcherEvaluationService.exportTaskParticipantsAsExcel(id);
      
      const blob = new Blob([response.data], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `task_participants_${id}_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error exporting Excel:', err);
      alert('Failed to export Excel: ' + (err.response?.data?.message || err.message));
    } finally {
      setExportingExcel(false);
    }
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
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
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
        <Stack direction="row" spacing={2}>
          {assignments.length > 0 && (
            <>
              <Button
                variant="outlined"
                startIcon={exportingPDF ? <CircularProgress size={20} /> : <PictureAsPdf />}
                onClick={handleExportPDF}
                disabled={exportingPDF || exportingExcel}
                color="error"
              >
                {exportingPDF ? 'Exporting...' : 'Export PDF'}
              </Button>
              <Button
                variant="outlined"
                startIcon={exportingExcel ? <CircularProgress size={20} /> : <TableChart />}
                onClick={handleExportExcel}
                disabled={exportingPDF || exportingExcel}
                color="success"
              >
                {exportingExcel ? 'Exporting...' : 'Export Excel'}
              </Button>
            </>
          )}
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
    </Container>
  );
};

export default EvaluationTaskParticipants;
