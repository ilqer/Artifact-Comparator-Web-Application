import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Container, Paper, Typography, Button, Card, CardContent,
  Chip, Stack, Divider, CircularProgress, Alert, FormControl,
  TextField, Checkbox, FormControlLabel, MenuItem,
  Select, InputLabel, List, ListItem, ListItemText, ListItemIcon,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon, Send as SendIcon,
  Person as PersonIcon, CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { questionnaireService } from '../../services/questionnaireService';
import { quizAssignmentService, userService, studyService } from '../../services/api';

const AssignQuiz = () => {
  const navigate = useNavigate();
  const { questionnaireId, studyId: routeStudyId, studyQuizId } = useParams();
  const isStudyScoped = Boolean(routeStudyId && studyQuizId);

  const [questionnaire, setQuestionnaire] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [studies, setStudies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Form state
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [selectedStudyId, setSelectedStudyId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [maxAttempts, setMaxAttempts] = useState(1);
  const [allowRetake, setAllowRetake] = useState(false);
  const [notes, setNotes] = useState('');

  // Result dialog
  const [resultDialog, setResultDialog] = useState({ open: false, result: null });
  const [studyContext, setStudyContext] = useState(null);
  const [studyQuizDetails, setStudyQuizDetails] = useState(null);

  useEffect(() => {
    if (isStudyScoped) {
      loadStudyScopedData();
    } else if (questionnaireId) {
      loadStandaloneData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionnaireId, isStudyScoped, routeStudyId, studyQuizId]);

  const loadStandaloneData = async () => {
    try {
      setLoading(true);
      setError('');
      const [questionnaireRes, usersRes, studiesRes] = await Promise.all([
        questionnaireService.getQuestionnaireById(questionnaireId),
        userService.getAllUsers(),
        studyService.getMyStudies()
      ]);

      setQuestionnaire(questionnaireRes.data);
      const participantsList = usersRes.data.filter(
        (u) => u.role === 'PARTICIPANT' && u.active
      );
      setParticipants(participantsList);
      setStudies(studiesRes.data);
      setStudyContext(null);
    } catch (err) {
      setError('Failed to load data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadStudyScopedData = async () => {
    try {
      setLoading(true);
      setError('');
      const [studyRes, enrollmentsRes] = await Promise.all([
        studyService.getStudyById(routeStudyId),
        studyService.getStudyEnrollments(routeStudyId)
      ]);

      const studyData = studyRes.data;
      setStudyContext(studyData);
      const quizzes = studyData?.quizzes || [];
      const attachedQuiz = quizzes.find(
        (quiz) => String(quiz.id) === String(studyQuizId)
      );

      if (!attachedQuiz) {
        setError('Quiz is not attached to this study');
        return;
      }

      setStudyQuizDetails(attachedQuiz);
      const questionnaireRes = await questionnaireService.getQuestionnaireById(
        attachedQuiz.questionnaireId
      );
      setQuestionnaire(questionnaireRes.data);

      const eligibleStatuses = new Set([
        'INVITED',
        'ENROLLED',
        'IN_PROGRESS',
        'COMPLETED'
      ]);

      const enrolledParticipants = (enrollmentsRes.data || [])
        .filter((enrollment) => eligibleStatuses.has(enrollment.status))
        .map((enrollment) => ({
          id: enrollment.participantId,
          fullName: enrollment.participantName,
          email: enrollment.participantEmail,
          status: enrollment.status
        }));

      setParticipants(enrolledParticipants);
      setStudies([]);
      setSelectedParticipants([]);
      setSelectedStudyId(routeStudyId);
    } catch (err) {
      console.error('Error loading study quiz data:', err);
      setError(err.response?.data?.message || 'Failed to load study quiz data');
    } finally {
      setLoading(false);
    }
  };

  const handleParticipantToggle = (participantId) => {
    setSelectedParticipants(prev => {
      if (prev.includes(participantId)) {
        return prev.filter(id => id !== participantId);
      } else {
        return [...prev, participantId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedParticipants.length === participants.length) {
      setSelectedParticipants([]);
    } else {
      setSelectedParticipants(participants.map(p => p.id));
    }
  };

  const handleSubmit = async () => {
    if (selectedParticipants.length === 0) {
      setError('Please select at least one participant');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        participantIds: selectedParticipants,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        maxAttempts,
        allowRetake,
        notes: notes.trim() || null
      };

      let response;
      if (isStudyScoped) {
        response = await studyService.assignStudyQuiz(routeStudyId, studyQuizId, payload);
      } else {
        const assignmentData = {
          questionnaireId: questionnaire ? questionnaire.id : parseInt(questionnaireId, 10),
          participantIds: selectedParticipants,
          studyId: selectedStudyId || null,
          dueDate: payload.dueDate,
          maxAttempts: payload.maxAttempts,
          allowRetake: payload.allowRetake,
          notes: payload.notes
        };
        response = await quizAssignmentService.assignQuiz(assignmentData);
      }
      setResultDialog({ open: true, result: response.data });

      // Reset form
      setSelectedParticipants([]);
      if (!isStudyScoped) {
        setSelectedStudyId('');
      }
      setDueDate(null);
      setMaxAttempts(1);
      setAllowRetake(false);
      setNotes('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign quiz');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const navigateBack = () => {
    if (isStudyScoped) {
      navigate(`/researcher/study/${routeStudyId}?tab=quizzes`);
    } else {
      navigate(`/researcher/questionnaires/${questionnaireId}`);
    }
  };

  const handleCloseResultDialog = () => {
    setResultDialog({ open: false, result: null });
    navigateBack();
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (!questionnaire) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Questionnaire not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={navigateBack}
            sx={{ mb: 2 }}
          >
            {isStudyScoped ? 'Back to Study' : 'Back to Questionnaire'}
          </Button>

          <Typography variant="h4" fontWeight={700} gutterBottom>
            Assign Quiz to Participants
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Select participants and configure assignment settings for "{questionnaire.title}"
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}
        {isStudyScoped && studyContext && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Assigning quiz within study "{studyContext.title}"
          </Alert>
        )}

        <Stack spacing={3}>
          {/* Questionnaire Info */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Questionnaire Details
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Stack spacing={1}>
                <Typography variant="body2">
                  <strong>Title:</strong> {questionnaire.title}
                </Typography>
                <Typography variant="body2">
                  <strong>Type:</strong>{' '}
                  <Chip
                    label={questionnaire.type === 'COMPETENCY' ? 'Competency' : 'Background'}
                    size="small"
                    color={questionnaire.type === 'COMPETENCY' ? 'primary' : 'secondary'}
                  />
                </Typography>
                <Typography variant="body2">
                  <strong>Questions:</strong> {questionnaire.questionCount}
                </Typography>
                {questionnaire.timeLimitMinutes && (
                  <Typography variant="body2">
                    <strong>Time Limit:</strong> {questionnaire.timeLimitMinutes} minutes
                  </Typography>
                )}
                {questionnaire.totalPoints && (
                  <Typography variant="body2">
                    <strong>Total Points:</strong> {questionnaire.totalPoints}
                  </Typography>
                )}
                {questionnaire.passingThreshold && (
                  <Typography variant="body2">
                    <strong>Passing Threshold:</strong> {questionnaire.passingThreshold}%
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>

          {/* Assignment Settings */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Assignment Settings
              </Typography>
              <Divider sx={{ mb: 3 }} />

              <Stack spacing={3}>
                {isStudyScoped ? (
                  <TextField
                    label="Study"
                    value={studyContext?.title || 'Study'}
                    fullWidth
                    InputProps={{ readOnly: true }}
                    helperText="This quiz belongs to the selected study."
                  />
                ) : (
                  <FormControl fullWidth>
                    <InputLabel>Study (Optional)</InputLabel>
                    <Select
                      value={selectedStudyId}
                      onChange={(e) => setSelectedStudyId(e.target.value)}
                      label="Study (Optional)"
                    >
                      <MenuItem value="">
                        <em>None - Standalone Quiz</em>
                      </MenuItem>
                      {studies.map((study) => (
                        <MenuItem key={study.id} value={study.id}>
                          {study.title}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}

                <TextField
                  type="datetime-local"
                  label="Due Date (Optional)"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  fullWidth
                  InputLabelProps={{
                    shrink: true,
                  }}
                  inputProps={{
                    min: new Date().toISOString().slice(0, 16)
                  }}
                  helperText="Set a deadline for completing the quiz"
                />

                <TextField
                  type="number"
                  label="Maximum Attempts"
                  value={maxAttempts}
                  onChange={(e) => setMaxAttempts(Math.max(1, parseInt(e.target.value) || 1))}
                  fullWidth
                  inputProps={{ min: 1 }}
                  helperText="Number of times participants can take the quiz"
                />

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={allowRetake}
                      onChange={(e) => setAllowRetake(e.target.checked)}
                    />
                  }
                  label="Allow retakes if failed"
                />

                <TextField
                  label="Notes for Participants (Optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  multiline
                  rows={3}
                  fullWidth
                  helperText="Additional instructions or information for participants"
                />
              </Stack>
            </CardContent>
          </Card>

          {/* Participant Selection */}
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6">
                  Select Participants ({selectedParticipants.length} selected)
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={handleSelectAll}
                >
                  {selectedParticipants.length === participants.length ? 'Deselect All' : 'Select All'}
                </Button>
              </Stack>
              <Divider sx={{ mb: 2 }} />

              {participants.length === 0 ? (
                <Alert severity="info">No active participants available</Alert>
              ) : (
                <Paper variant="outlined" sx={{ maxHeight: 400, overflow: 'auto' }}>
                  <List>
                    {participants.map((participant) => (
                      <ListItem
                        key={participant.id}
                        button
                        onClick={() => handleParticipantToggle(participant.id)}
                        selected={selectedParticipants.includes(participant.id)}
                      >
                        <ListItemIcon>
                          <Checkbox
                            edge="start"
                            checked={selectedParticipants.includes(participant.id)}
                            tabIndex={-1}
                            disableRipple
                          />
                        </ListItemIcon>
                        <ListItemIcon>
                          <PersonIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary={participant.fullName}
                          secondary={participant.email}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              )}
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Stack direction="row" spacing={2} justifyContent="flex-end">
            <Button
              variant="outlined"
              onClick={navigateBack}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              startIcon={submitting ? <CircularProgress size={20} /> : <SendIcon />}
              onClick={handleSubmit}
              disabled={submitting || selectedParticipants.length === 0}
            >
              {submitting ? 'Assigning...' : 'Assign Quiz'}
            </Button>
          </Stack>
        </Stack>

        {/* Result Dialog */}
        <Dialog
          open={resultDialog.open}
          onClose={handleCloseResultDialog}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            <Stack direction="row" alignItems="center" spacing={1}>
              <CheckCircleIcon color="success" />
              <span>Quiz Assignment Result</span>
            </Stack>
          </DialogTitle>
          <DialogContent>
            {resultDialog.result && (
              <Box>
                <Alert severity="success" sx={{ mb: 2 }}>
                  {resultDialog.result.message}
                </Alert>
                <Stack spacing={1}>
                  <Typography variant="body2">
                    <strong>Total Participants:</strong> {resultDialog.result.totalAssigned}
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    <strong>Successfully Assigned:</strong> {resultDialog.result.successCount}
                  </Typography>
                  {resultDialog.result.failureCount > 0 && (
                    <Typography variant="body2" color="error.main">
                      <strong>Failed:</strong> {resultDialog.result.failureCount}
                    </Typography>
                  )}
                </Stack>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseResultDialog} variant="contained">
              Done
            </Button>
          </DialogActions>
        </Dialog>

        {/* Snackbar */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
  );
};

export default AssignQuiz;
