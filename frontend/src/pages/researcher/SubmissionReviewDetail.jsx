import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  IconButton,
  Paper,
  Grid,
  Chip,
  CircularProgress,
  Alert,
  Stack,
  Divider,
  Button,
  AppBar,
  Toolbar,
  CssBaseline
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { researcherEvaluationService } from '../../services/api';
import ArtifactViewer from '../../components/evaluation/ArtifactViewer';
import AnnotationPanel from '../../components/evaluation/AnnotationPanel';
import AppTheme from '../../shared-theme/AppTheme';
import ColorModeSelect from '../../shared-theme/ColorModeSelect';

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

const decisionLabels = {
  BUG: 'Yes — Real bug',
  EXPECTED_CHANGE: 'No — Expected change'
};

const cloneRelationshipLabels = {
  EXACT_COPY: 'Exact Copy',
  RENAMED_COPY: 'Renamed Copy',
  RESTRUCTURED_COPY: 'Restructured Copy',
  DIFFERENT_IMPLEMENTATION: 'Different Implementation',
  NO_RELATION: 'No Relation'
};

const bugReproLabels = {
  YES: 'Yes',
  NO: 'No',
  UNCLEAR: 'Unclear'
};

const SubmissionReviewDetail = () => {
  const { taskId, assignmentId } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDetail();
  }, [taskId, assignmentId]);

  const loadDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await researcherEvaluationService.getSubmissionDetail(taskId, assignmentId);
      console.log('Submission Detail Response:', response.data);
      console.log('Criteria:', response.data?.criteria);
      console.log('Scores:', response.data?.scores);
      console.log('Dynamic Criteria:', response.data?.dynamicCriteria);
      console.log('Participant Answers:', {
        snapshotDecision: response.data?.snapshotDecision,
        cloneRelationship: response.data?.cloneRelationship,
        bugSeverity: response.data?.bugSeverity,
        solidViolatedPrinciple: response.data?.solidViolatedPrinciple
      });
      setDetail(response.data);
    } catch (err) {
      console.error('Failed to load submission detail', err);
      setError('Unable to load this submission. It may not exist or you may not have access.');
    } finally {
      setLoading(false);
    }
  };

  // Map for dynamic criteria (task creation step 2 questions)
  const dynamicCriteriaMap = useMemo(() => {
    if (!detail?.dynamicCriteria) return new Map();
    const map = new Map();
    detail.dynamicCriteria.forEach((criteria) => {
      map.set(criteria.id, criteria);
    });
    return map;
  }, [detail?.dynamicCriteria]);

  // Map for scores by criteria ID
  const scoresMap = useMemo(() => {
    if (!detail?.scores) return new Map();
    const map = new Map();
    detail.scores.forEach((score) => {
      map.set(score.criteriaItemId, score);
    });
    return map;
  }, [detail?.scores]);

  const formatScoreValue = (value, criterion) => {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'object') {
      if (Array.isArray(value)) {
        return value.join(', ');
      }
      if (value.value !== undefined) {
        return formatScoreValue(value.value, criterion);
      }
      return JSON.stringify(value);
    }
    
    // Format based on criterion type if available
    if (criterion) {
      if (criterion.type === 'FIVE_STAR' || criterion.type === 'TEN_POINT') {
        const num = Number(value);
        if (!isNaN(num)) {
          if (criterion.type === 'FIVE_STAR') {
            return `${value} / 5 ⭐`;
          } else if (criterion.type === 'TEN_POINT') {
            return `${value} / 10`;
          }
        }
      } else if (criterion.type === 'BINARY') {
        return value === true || value === 'true' || value === 'YES' ? 'Yes' : 'No';
      } else if (criterion.type === 'MULTIPLE_CHOICE' && criterion.options) {
        // Return as-is for multiple choice
        return String(value);
      }
    }
    
    return String(value);
  };

  if (loading) {
    return (
      <AppTheme>
        <Box sx={{ display: 'flex' }}>
          <CssBaseline />
          <AppBar position="fixed" color="default" elevation={0}>
            <Toolbar>
              <IconButton edge="start" color="inherit" onClick={() => navigate(`/researcher/evaluation-tasks/${taskId}/submissions`)} sx={{ mr: 1 }}>
                <ArrowBack />
              </IconButton>
              <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
                Submission Review
              </Typography>
              <ColorModeSelect />
            </Toolbar>
          </AppBar>
          <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
            <Toolbar />
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          </Box>
        </Box>
      </AppTheme>
    );
  }

  if (error || !detail) {
    return (
      <AppTheme>
        <Box sx={{ display: 'flex' }}>
          <CssBaseline />
          <AppBar position="fixed" color="default" elevation={0}>
            <Toolbar>
              <IconButton edge="start" color="inherit" onClick={() => navigate(`/researcher/evaluation-tasks/${taskId}/submissions`)} sx={{ mr: 1 }}>
                <ArrowBack />
              </IconButton>
              <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
                Submission Review
              </Typography>
              <ColorModeSelect />
            </Toolbar>
          </AppBar>
          <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
            <Toolbar />
            <Container maxWidth="xl">
              <Alert severity="error" sx={{ mb: 3 }}>
                {error || 'Submission not found.'}
              </Alert>
              <Button variant="outlined" onClick={() => navigate(`/researcher/evaluation-tasks/${taskId}/submissions`)}>
                Back to submissions
              </Button>
            </Container>
          </Box>
        </Box>
      </AppTheme>
    );
  }

  const isSnapshotTask = detail.taskType?.artifactType === 'SNAPSHOT';
  const isCloneTask = detail.taskType?.artifactType === 'CODE_CLONE';
  const isBugTask = detail.taskType?.artifactType === 'BUG_REPORT';
  const isSolidTask = detail.taskType?.artifactType === 'SOLID_VIOLATION';
  const layoutMode = detail.assignment?.layoutMode || detail.taskType?.layoutMode || 'SINGLE_PANEL';

  console.log('Task Type Debug:', {
    artifactType: detail.taskType?.artifactType,
    isSnapshotTask,
    isCloneTask,
    isBugTask,
    isSolidTask,
    hasSubmission: !!detail.submission,
    snapshotDecision: detail.snapshotDecision,
    cloneRelationship: detail.cloneRelationship,
    bugSeverity: detail.bugSeverity,
    solidViolatedPrinciple: detail.solidViolatedPrinciple
  });

  const { assignment, submission } = detail;
  const annotationSnapshot = submission?.annotationsSnapshot;
  const snapshotAnnotations = Array.isArray(annotationSnapshot)
    ? annotationSnapshot
    : annotationSnapshot?.annotations;
  const combinedAnnotations = (snapshotAnnotations && snapshotAnnotations.length)
    ? snapshotAnnotations
    : (detail.annotations || []);

  return (
    <AppTheme>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="fixed" color="default" elevation={0}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={() => navigate(`/researcher/evaluation-tasks/${taskId}/submissions`)} sx={{ mr: 1 }}>
              <ArrowBack />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
              Submission Review
            </Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
          <Toolbar />
          <Container maxWidth="xl">
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
              <Box>
                <Typography variant="h4" fontWeight={700}>
                  Submission Review
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {detail.task?.title} — {assignment?.participantName}
                </Typography>
              </Box>
              <Chip
                label={assignment?.status}
                color={statusColor(assignment?.status)}
                size="medium"
              />
            </Box>

            <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 2, height: '100%' }} elevation={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Artifacts
            </Typography>
            <ArtifactViewer
              artifacts={detail.artifacts || []}
              layoutMode={layoutMode}
              annotations={detail.annotations || []}
              readOnly
              imageLoader={(imageId) => researcherEvaluationService.getImage(imageId)}
            />
          </Paper>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Stack spacing={2}>
            <Paper sx={{ p: 2 }} elevation={0}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Submission Summary
              </Typography>
              <Stack spacing={1}>
                <Typography variant="h5" fontWeight={700}>
                  {formatDuration(submission?.timeSpentSeconds)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Time spent
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="body2">
                  Submitted: {formatDateTime(submission?.submittedAt || assignment?.submittedAt)}
                </Typography>
                <Typography variant="body2">
                  Started: {formatDateTime(assignment?.startedAt)}
                </Typography>
                <Typography variant="body2">
                  Due: {formatDateTime(assignment?.dueDate)}
                </Typography>
                <Typography variant="body2">
                  Annotations: {detail.annotations?.length || 0}
                </Typography>
              </Stack>
            </Paper>

            <Paper sx={{ p: 2 }} elevation={0}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Submission Metadata
              </Typography>
              <Stack spacing={1}>
                <Typography variant="body2">
                  Study: <strong>{detail.studyTitle || '—'}</strong>
                </Typography>
                <Typography variant="body2">
                  Task ID: {detail.task?.id}
                </Typography>
                <Typography variant="body2">
                  Assignment ID: {assignment?.id}
                </Typography>
                <Typography variant="body2">
                  Participant ID: {assignment?.participantId}
                </Typography>
                <Typography variant="body2">
                  Participant Email: {detail.participantEmail}
                </Typography>
              </Stack>
            </Paper>

            {detail.task?.instructions && (
              <Paper sx={{ p: 2 }} elevation={0}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Task Instructions
                </Typography>
                <Typography variant="body2">
                  {detail.task.instructions}
                </Typography>
              </Paper>
            )}
          </Stack>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }} elevation={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Participant Answers
            </Typography>
            {!submission ? (
              <Typography variant="body2" color="text.secondary">
                This assignment has not been submitted yet.
              </Typography>
            ) : detail.dynamicCriteria && detail.dynamicCriteria.length > 0 ? (
              <Stack spacing={2}>
                {detail.dynamicCriteria.map((criterion) => {
                  const score = scoresMap.get(criterion.id);
                  return (
                    <Box key={criterion.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2 }}>
                      <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                        {criterion.name || `Criteria ${criterion.id}`}
                        {criterion.required && (
                          <Chip label="Required" size="small" color="primary" sx={{ ml: 1 }} />
                        )}
                      </Typography>
                      {criterion.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {criterion.description}
                        </Typography>
                      )}
                      {score ? (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="body1" sx={{ mb: 1 }}>
                            {formatScoreValue(score.value, criterion)}
                          </Typography>
                          {score.notes && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
                              Notes: {score.notes}
                            </Typography>
                          )}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
                          No answer provided
                        </Typography>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No evaluation criteria were defined for this task.
              </Typography>
            )}
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }} elevation={0}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Annotations
            </Typography>
            {combinedAnnotations && combinedAnnotations.length > 0 ? (
              <AnnotationPanel
                annotations={combinedAnnotations}
                artifacts={detail.artifacts || []}
                readOnly
                allowTagging
              />
            ) : (
              <Typography variant="body2" color="text.secondary">
                No annotations were attached to this submission.
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
          </Container>
        </Box>
      </Box>
    </AppTheme>
  );
};

export default SubmissionReviewDetail;
