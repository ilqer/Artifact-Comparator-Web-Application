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
      setDetail(response.data);
    } catch (err) {
      console.error('Failed to load submission detail', err);
      setError('Unable to load this submission. It may not exist or you may not have access.');
    } finally {
      setLoading(false);
    }
  };

  const criteriaMap = useMemo(() => {
    if (!detail?.criteria) return new Map();
    const map = new Map();
    detail.criteria.forEach((criteria) => {
      map.set(criteria.id, criteria);
    });
    return map;
  }, [detail?.criteria]);

  const formatScoreValue = (value) => {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'object') {
      if (Array.isArray(value)) {
        return value.join(', ');
      }
      if (value.value !== undefined) {
        return formatScoreValue(value.value);
      }
      return JSON.stringify(value);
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
                Participant Answer
              </Typography>
              {isSnapshotTask ? (
                <Stack spacing={1}>
                  <Typography variant="h6" fontWeight={600}>
                    {decisionLabels[detail.snapshotDecision] || 'No decision'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Confidence: {detail.snapshotConfidence || '—'}
                  </Typography>
                  <Typography variant="body2">
                    {detail.snapshotExplanation || 'No explanation provided.'}
                  </Typography>
                </Stack>
              ) : isCloneTask ? (
                <Stack spacing={1}>
                  <Typography variant="h6" fontWeight={600}>
                    {cloneRelationshipLabels[detail.cloneRelationship] || detail.cloneRelationship || 'No relationship selected'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Similarity: {detail.cloneSimilarity !== undefined && detail.cloneSimilarity !== null
                      ? `${detail.cloneSimilarity}%`
                      : '—'}
                  </Typography>
                  <Typography variant="body2">
                    {detail.cloneNotes || 'No additional notes were provided.'}
                  </Typography>
                </Stack>
              ) : isBugTask ? (
                <Stack spacing={1}>
                  <Typography variant="h6" fontWeight={600}>
                    {detail.bugSeverity || 'No severity selected'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Reproducible: {detail.bugReproducible ? bugReproLabels[detail.bugReproducible] || detail.bugReproducible : '—'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Category: {detail.bugCategory || '—'}
                  </Typography>
                  <Typography variant="body2">
                    {detail.bugNotes || 'No notes were provided.'}
                  </Typography>
                </Stack>
              ) : isSolidTask ? (
                <Stack spacing={1}>
                  <Typography variant="h6" fontWeight={600}>
                    {detail.solidViolatedPrinciple || 'No principle selected'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Severity: {detail.solidViolationSeverity || '—'}
                  </Typography>
                  <Typography variant="body2">
                    {detail.solidExplanation || 'No explanation was provided.'}
                  </Typography>
                  <Typography variant="body2">
                    Suggested Fix: {detail.solidSuggestedFix || '—'}
                  </Typography>
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  This task does not have snapshot-specific answers.
                </Typography>
              )}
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
              Evaluation Criteria
            </Typography>
            {detail.scores && detail.scores.length > 0 ? (
              <Stack spacing={2}>
                {detail.scores.map((score) => {
                  const criteria = criteriaMap.get(score.criteriaItemId);
                  return (
                    <Box key={score.id} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 2 }}>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {criteria?.name || `Criteria ${score.criteriaItemId}`}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatScoreValue(score.value)}
                      </Typography>
                      {score.notes && (
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          Notes: {score.notes}
                        </Typography>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No structured criteria responses were recorded for this submission.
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
