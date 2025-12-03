import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Paper, Button, IconButton, Alert, CircularProgress,
  Tabs, Tab, Divider, Chip, Stack, Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon, Save as SaveIcon, Send as SendIcon,
  CheckCircle as CheckCircleIcon, Info as InfoIcon
} from '@mui/icons-material';
import { evaluationService } from '../../services/api';
import ArtifactViewer from '../../components/evaluation/ArtifactViewer';
import AnnotationPanel from '../../components/evaluation/AnnotationPanel';
import ScoringPanel from '../../components/evaluation/ScoringPanel';

const EvaluationTaskDetail = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();

  // State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [taskData, setTaskData] = useState(null);
  const [annotations, setAnnotations] = useState([]);
  const [scores, setScores] = useState({});
  const [activeTab, setActiveTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false);
  const [timeSpent, setTimeSpent] = useState(0);
  const [startTime] = useState(Date.now());

  // Load task details
  useEffect(() => {
    loadTaskData();
  }, [assignmentId]);

  // Track time spent
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  // Auto-save draft every 10 seconds
  useEffect(() => {
    if (!taskData || taskData.status === 'SUBMITTED') return;

    const autoSaveInterval = setInterval(() => {
      saveDraft();
    }, 10000);

    return () => clearInterval(autoSaveInterval);
  }, [annotations, scores, taskData]);

  const loadTaskData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load task details
      const taskResponse = await evaluationService.getTaskDetails(assignmentId);
      setTaskData(taskResponse.data);

      // Load annotations
      const annotationsResponse = await evaluationService.getAnnotations(assignmentId);
      setAnnotations(annotationsResponse.data || []);

      // Load scores
      const scoresResponse = await evaluationService.getScores(assignmentId);
      const scoresMap = {};
      (scoresResponse.data || []).forEach(score => {
        scoresMap[score.criteriaItemId] = score;
      });
      setScores(scoresMap);

      // Load draft if exists
      try {
        const draftResponse = await evaluationService.getDraft(assignmentId);
        if (draftResponse.data && draftResponse.data.draftData) {
          const draft = draftResponse.data.draftData;
          if (draft.scores) {
            setScores(draft.scores);
          }
          if (draft.annotations) {
            setAnnotations(draft.annotations);
          }
        }
      } catch (err) {
        // Draft might not exist yet, that's okay
        console.log('No draft found, starting fresh');
      }

    } catch (err) {
      console.error('Error loading task data:', err);
      setError('Failed to load task data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const saveDraft = useCallback(async () => {
    if (!taskData || taskData.status === 'SUBMITTED') return;

    try {
      setSaving(true);
      const draftData = {
        scores,
        annotations,
        lastSavedAt: new Date().toISOString()
      };
      await evaluationService.saveDraft(assignmentId, draftData);
    } catch (err) {
      console.error('Error saving draft:', err);
      // Don't show error to user for auto-save failures
    } finally {
      setSaving(false);
    }
  }, [assignmentId, scores, annotations, taskData]);

  const handleAnnotationCreate = async (annotationData) => {
    try {
      const response = await evaluationService.createAnnotation(assignmentId, annotationData);
      setAnnotations([...annotations, response.data]);
    } catch (err) {
      console.error('Error creating annotation:', err);
      setError('Failed to create annotation. Please try again.');
    }
  };

  const handleAnnotationDelete = async (annotationId) => {
    try {
      await evaluationService.deleteAnnotation(annotationId);
      setAnnotations(annotations.filter(a => a.id !== annotationId));
    } catch (err) {
      console.error('Error deleting annotation:', err);
      setError('Failed to delete annotation. Please try again.');
    }
  };

  const handleScoreChange = async (criteriaItemId, value, notes) => {
    try {
      const scoreData = {
        criteriaItemId,
        value,
        notes
      };
      const response = await evaluationService.saveScore(assignmentId, scoreData);
      setScores({
        ...scores,
        [criteriaItemId]: response.data
      });
    } catch (err) {
      console.error('Error saving score:', err);
      setError('Failed to save score. Please try again.');
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError('');

      const submissionData = {
        timeSpentSeconds: timeSpent
      };

      await evaluationService.submitEvaluation(assignmentId, submissionData);

      setSubmitDialogOpen(false);
      navigate('/participant/evaluation-tasks');
    } catch (err) {
      console.error('Error submitting evaluation:', err);
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to submit evaluation. Please check that all required fields are filled.');
      }
      setSubmitDialogOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const isSubmitted = taskData?.status === 'SUBMITTED' || taskData?.status === 'REVIEWED';

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!taskData) {
    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Alert severity="error">Task not found</Alert>
        <Button onClick={() => navigate('/participant/evaluation-tasks')} sx={{ mt: 2 }}>
          Back to Tasks
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton
            onClick={() => navigate('/participant/evaluation-tasks')}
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
            <Typography variant="h5" fontWeight={700}>
              {taskData.taskTitle}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip label={taskData.taskTypeName} color="primary" size="small" />
              <Chip
                label={taskData.status === 'SUBMITTED' ? 'Submitted' : 'In Progress'}
                color={taskData.status === 'SUBMITTED' ? 'success' : 'warning'}
                size="small"
              />
              {saving && <Chip label="Saving..." size="small" variant="outlined" />}
            </Stack>
          </Box>
        </Box>

        {!isSubmitted && (
          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              startIcon={<SaveIcon />}
              onClick={saveDraft}
              disabled={saving}
            >
              Save Draft
            </Button>
            <Button
              variant="contained"
              color="success"
              startIcon={<SendIcon />}
              onClick={() => setSubmitDialogOpen(true)}
              disabled={submitting}
            >
              Submit Evaluation
            </Button>
          </Stack>
        )}

        {isSubmitted && (
          <Chip
            icon={<CheckCircleIcon />}
            label="Evaluation Submitted"
            color="success"
            sx={{ fontSize: '1rem', p: 2 }}
          />
        )}
      </Box>

      {/* Task Description */}
      {taskData.taskDescription && (
        <Alert severity="info" icon={<InfoIcon />} sx={{ mb: 3 }}>
          {taskData.taskDescription}
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Main Content */}
      <Paper elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
        <Tabs
          value={activeTab}
          onChange={(e, newValue) => setActiveTab(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
        >
          <Tab label="Artifacts" />
          <Tab label={`Evaluation Criteria (${Object.keys(scores).length}/${taskData.criteriaItems?.filter(c => c.isRequired).length || 0})`} />
          <Tab label={`Annotations (${annotations.length})`} />
        </Tabs>

        <Box sx={{ p: 3 }}>
          {/* Artifacts Tab */}
          {activeTab === 0 && (
            <ArtifactViewer
              artifacts={taskData.artifacts || []}
              layoutMode={taskData.taskType?.layoutMode || 'TWO_PANEL'}
              onAnnotationCreate={handleAnnotationCreate}
              annotations={annotations}
              readOnly={isSubmitted}
            />
          )}

          {/* Evaluation Criteria Tab */}
          {activeTab === 1 && (
            <ScoringPanel
              criteriaItems={taskData.criteriaItems || []}
              scores={scores}
              onScoreChange={handleScoreChange}
              readOnly={isSubmitted}
            />
          )}

          {/* Annotations Tab */}
          {activeTab === 2 && (
            <AnnotationPanel
              annotations={annotations}
              artifacts={taskData.artifacts || []}
              onDelete={handleAnnotationDelete}
              readOnly={isSubmitted}
            />
          )}
        </Box>
      </Paper>

      {/* Submit Confirmation Dialog */}
      <Dialog open={submitDialogOpen} onClose={() => setSubmitDialogOpen(false)}>
        <DialogTitle>Submit Evaluation?</DialogTitle>
        <DialogContent>
          <Typography variant="body1" gutterBottom>
            Are you sure you want to submit your evaluation? Once submitted, you cannot make any changes.
          </Typography>
          <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
            <Typography variant="body2" color="text.secondary">
              <strong>Time spent:</strong> {Math.floor(timeSpent / 60)} minutes {timeSpent % 60} seconds
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>Annotations:</strong> {annotations.length}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>Criteria filled:</strong> {Object.keys(scores).length} / {taskData.criteriaItems?.length || 0}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSubmitDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="success"
            disabled={submitting}
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default EvaluationTaskDetail;
