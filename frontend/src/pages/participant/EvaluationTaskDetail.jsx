import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Paper, Button, IconButton, Alert, CircularProgress,
  Tabs, Tab, Divider, Chip, Stack, Dialog, DialogTitle, DialogContent, DialogActions,
  Grid, List, ListItem, ListItemIcon, ListItemText
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon, Save as SaveIcon, Send as SendIcon,
  CheckCircle as CheckCircleIcon, Info as InfoIcon,
  Collections as CollectionsIcon, Checklist as ChecklistIcon,
  RateReview as RateReviewIcon, AccessTime as AccessTimeIcon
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
  const [lastSavedAt, setLastSavedAt] = useState(null);
  const [startTime] = useState(Date.now());

  const formatDuration = (seconds) => {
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
      setLastSavedAt(new Date());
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
  const dueDate = taskData?.assignment?.dueDate || taskData?.task?.dueDate || taskData?.dueDate || null;
  const layoutMode = taskData?.assignment?.layoutMode || taskData?.layoutMode || 'SINGLE_PANEL';
  const comparisonMode = taskData?.assignment?.comparisonMode || taskData?.comparisonMode || 'TEXTUAL';
  const artifactsCount = taskData?.artifacts?.length || 0;
  const totalCriteriaCount = taskData?.criteriaItems?.length || 0;
  const requiredCriteriaCount = taskData?.criteriaItems?.filter(c => c.isRequired).length || 0;
  const descriptionText = taskData?.taskDescription || taskData?.task?.description || '';
  const instructionsText = taskData?.task?.instructions || 'Review the artifacts, capture the key differences, and then complete the scoring criteria before submitting.';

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

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3, height: '100%' }}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
              <InfoIcon color="primary" />
              <Typography variant="h6" fontWeight={700}>
                Task Guide
              </Typography>
            </Stack>
            {descriptionText && (
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                {descriptionText}
              </Typography>
            )}
            <Typography variant="body1" sx={{ mb: 2 }}>
              {instructionsText}
            </Typography>
            <List dense>
              <ListItem>
                <ListItemIcon>
                  <CollectionsIcon color="info" />
                </ListItemIcon>
                <ListItemText
                  primary="Inspect each artifact panel carefully"
                  secondary="Use the zoom controls and fullscreen buttons when needed."
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <RateReviewIcon color="secondary" />
                </ListItemIcon>
                <ListItemText
                  primary="Capture annotations as you go"
                  secondary="Highlight differences or issues so you can reference them later."
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <ChecklistIcon color="success" />
                </ListItemIcon>
                <ListItemText
                  primary="Complete the scoring criteria"
                  secondary="Each required criterion must be filled before submitting."
                />
              </ListItem>
            </List>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 2 }}>
              <Button variant="outlined" onClick={() => setActiveTab(0)}>
                Go to Artifacts
              </Button>
              <Button variant="outlined" onClick={() => setActiveTab(1)}>
                Go to Criteria
              </Button>
              <Button variant="outlined" onClick={() => setActiveTab(2)}>
                Review Annotations
              </Button>
            </Stack>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3, height: '100%' }}>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
              Progress & Context
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Stack spacing={1.5}>
              <Box>
                <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                  Due Date
                </Typography>
                <Typography variant="body1">{formatDateTime(dueDate)}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                  Layout / Comparison
                </Typography>
                <Typography variant="body1">
                  {layoutMode.replace('_', ' ')} &bull; {comparisonMode.replace('_', ' ')}
                </Typography>
              </Box>
              <Stack direction="row" spacing={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                    Artifacts
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {artifactsCount}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                    Criteria
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {Object.keys(scores).length}/{requiredCriteriaCount || totalCriteriaCount}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                    Annotations
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {annotations.length}
                  </Typography>
                </Box>
              </Stack>
              <Box>
                <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                  Time in Task
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <AccessTimeIcon fontSize="small" color="action" />
                  <Typography variant="body1">{formatDuration(timeSpent)}</Typography>
                </Stack>
              </Box>
              {lastSavedAt && (
                <Box>
                  <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                    Last Draft Save
                  </Typography>
                  <Typography variant="body2">{formatDateTime(lastSavedAt)}</Typography>
                </Box>
              )}
            </Stack>
          </Paper>
        </Grid>
      </Grid>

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
          <Tab label={`Evaluation Criteria (${Object.keys(scores).length}/${requiredCriteriaCount})`} />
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
