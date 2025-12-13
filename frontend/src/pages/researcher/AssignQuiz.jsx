import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Container, Paper, Typography, Button, Card, CardContent,
  Chip, Stack, Divider, CircularProgress, Alert,
  TextField, List, ListItem, ListItemText, ListItemIcon,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar,
  Checkbox
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon, Send as SendIcon,
  Person as PersonIcon, CheckCircle as CheckCircleIcon
} from '@mui/icons-material';
import { questionnaireService } from '../../services/questionnaireService';
import { studyService } from '../../services/api';

const AssignQuiz = () => {
  const navigate = useNavigate();
  const { questionnaireId, studyId: routeStudyId, studyQuizId } = useParams();
  const isRouteStudyScoped = Boolean(routeStudyId && studyQuizId);

  const [questionnaire, setQuestionnaire] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Form state
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');

  // Result dialog
  const [resultDialog, setResultDialog] = useState({ open: false, result: null });
  const [studyContext, setStudyContext] = useState(null);

  useEffect(() => {
    if (isRouteStudyScoped) {
      loadStudyScopedData();
    } else if (questionnaireId) {
      loadQuestionnaireAndStudy();
    } else {
      setError('Quiz not found');
    }
  }, [questionnaireId, isRouteStudyScoped, routeStudyId, studyQuizId]);

  const loadQuestionnaireAndStudy = async () => {
    try {
      setLoading(true);
      setError('');
      const questionnaireRes = await questionnaireService.getQuestionnaireById(questionnaireId);
      const questionnaireData = questionnaireRes.data;
      setQuestionnaire(questionnaireData);

      const linkedStudy = questionnaireData.linkedStudies?.[0];
      if (!linkedStudy) {
        setError('This quiz is not linked to any study. Attach it to a study before assigning participants.');
        setParticipants([]);
        setStudyContext(null);
        return;
      }

      await loadStudyParticipants(linkedStudy.studyId);
      setStudyContext({
        studyId: linkedStudy.studyId,
        studyTitle: linkedStudy.studyTitle,
        studyQuizId: linkedStudy.studyQuizId
      });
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
      const quizzes = studyData?.quizzes || [];
      const attachedQuiz = quizzes.find(
        (quiz) => String(quiz.id) === String(studyQuizId)
      );

      if (!attachedQuiz) {
        setError('Quiz is not attached to this study');
        return;
      }

      const questionnaireRes = await questionnaireService.getQuestionnaireById(
        attachedQuiz.questionnaireId
      );
      setQuestionnaire(questionnaireRes.data);

      const eligibleStatuses = new Set([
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
      setSelectedParticipants([]);
      setStudyContext({
        studyId: routeStudyId,
        studyTitle: studyData.title,
        studyQuizId,
      });
    } catch (err) {
      console.error('Error loading study quiz data:', err);
      setError(err.response?.data?.message || 'Failed to load study quiz data');
    } finally {
      setLoading(false);
    }
  };

  const loadStudyParticipants = async (studyId) => {
    const enrollmentsRes = await studyService.getStudyEnrollments(studyId);
    const eligibleStatuses = new Set([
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
    setSelectedParticipants([]);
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
    if (!studyContext) {
      setError('This quiz must be linked to a study before assigning participants.');
      return;
    }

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
        maxAttempts: 1,
        allowRetake: false,
        notes: notes.trim() || null
      };

      const response = await studyService.assignStudyQuiz(
        studyContext.studyId,
        studyContext.studyQuizId,
        payload
      );

      setResultDialog({ open: true, result: response.data });

      setSelectedParticipants([]);
      setDueDate('');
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
    if (studyContext) {
      navigate(`/researcher/study/${studyContext.studyId}?tab=quizzes`);
    } else if (questionnaire?.id || questionnaireId) {
      navigate(`/researcher/questionnaires/${questionnaire?.id || questionnaireId}`);
    } else {
      navigate('/dashboard');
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
            {studyContext ? 'Back to Study' : 'Back to Questionnaire'}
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
        {studyContext && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Assigning quiz within study "{studyContext.studyTitle}"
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
                <TextField
                  label="Study"
                  value={studyContext?.studyTitle || 'Not linked to a study'}
                  fullWidth
                  InputProps={{ readOnly: true }}
                  helperText="Quizzes can only be assigned within their study."
                  error={!studyContext}
                />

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
              <Alert severity="info" sx={{ mb: 2 }}>
                Participants must accept the study invitation before they can be assigned quizzes.
              </Alert>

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
              disabled={submitting || !studyContext || selectedParticipants.length === 0}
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
