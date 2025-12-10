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
  FormControlLabel,
  FormLabel,
  Grid,
  IconButton,
  Radio,
  RadioGroup,
  Slider,
  Snackbar,
  Stack,
  TextField,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import ArtifactCard from '../../components/evaluation/ArtifactCard';
import AnnotationPanel from '../../components/evaluation/AnnotationPanel';
import { reviewerEvaluationService } from '../../services/api';

const statusOptions = [
  { value: 'VALID', label: 'Valid Evaluation' },
  { value: 'SUSPICIOUS', label: 'Suspicious Evaluation' },
  { value: 'INCOMPLETE', label: 'Incomplete Evaluation' }
];

const formatDuration = (seconds) => {
  if (seconds === undefined || seconds === null) return '—';
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}m ${remaining.toString().padStart(2, '0')}s`;
};

const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString();
};

const ReviewerEvaluationView = () => {
  const { studyId, assignmentId } = useParams();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState('');
  const [form, setForm] = useState({
    status: '',
    notes: '',
    quality: 3
  });

  useEffect(() => {
    loadDetail();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studyId, assignmentId]);

  const loadDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await reviewerEvaluationService.getEvaluationDetail(studyId, assignmentId);
      const data = response.data;
      setDetail(data);
      setForm({
        status: data.reviewerStatus || '',
        notes: data.reviewerNotes || '',
        quality: data.reviewerQualityScore || 3
      });
    } catch (err) {
      console.error('Failed to load evaluation detail', err);
      setError(err.response?.data?.message || 'Unable to load evaluation.');
    } finally {
      setLoading(false);
    }
  };

  const criteriaMap = useMemo(() => {
    const map = new Map();
    (detail?.criteria || []).forEach((item) => {
      map.set(item.id, item);
    });
    return map;
  }, [detail]);

  const scoresWithCriteria = useMemo(() => {
    if (!detail) return [];
    return (detail.scores || []).map((score) => ({
      ...score,
      criteria: criteriaMap.get(score.criteriaItemId)
    }));
  }, [detail, criteriaMap]);

  const handleFormChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveDecision = async () => {
    if (!form.status) {
      setError('Please select a reviewer status.');
      return;
    }
    if (!form.quality) {
      setError('Please provide a quality score.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      await reviewerEvaluationService.submitReviewerDecision(studyId, assignmentId, {
        reviewerStatus: form.status,
        reviewerNotes: form.notes,
        reviewerQualityScore: Number(form.quality)
      });
      setSnackbar('Reviewer decision saved.');
      await loadDetail();
    } catch (err) {
      console.error('Failed to save reviewer decision', err);
      setError(err.response?.data?.message || 'Unable to save reviewer decision.');
    } finally {
      setSaving(false);
    }
  };

  const renderScoreValue = (value) => {
    if (value === null || value === undefined) {
      return '—';
    }
    if (typeof value === 'object') {
      if (Array.isArray(value)) {
        return value.join(', ');
      }
      if (value.value !== undefined) {
        return renderScoreValue(value.value);
      }
      return JSON.stringify(value);
    }
    return String(value);
  };

  const renderDynamicAnswer = (criterion) => {
    const value = answers[criterion.id];
    if (value === null || value === undefined) {
      return '—';
    }
    if (Array.isArray(value)) {
      return value.length ? value.join(', ') : '—';
    }
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    return String(value);
  };

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ py: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error && !detail) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        <Button variant="outlined" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </Container>
    );
  }

  const assignment = detail?.assignment;
  const submission = detail?.submission;
  const annotationSnapshot = detail?.submission?.annotationsSnapshot;
  const snapshotAnnotations = Array.isArray(annotationSnapshot)
    ? annotationSnapshot
    : annotationSnapshot?.annotations;
  const annotations = (snapshotAnnotations && snapshotAnnotations.length)
    ? snapshotAnnotations
    : (detail?.annotations || []);
  const layoutMode = assignment?.layoutMode || detail?.task?.layoutMode || detail?.taskType?.layoutMode || 'SINGLE';
  const isBlindedTask = Boolean(detail?.task?.blindedMode);
  const viewerArtifacts = detail?.viewerArtifacts || [];
  const dynamicCriteria = detail?.dynamicCriteria || [];
  const answers = submission?.answers || {};
  const annotationArtifacts = viewerArtifacts.map((artifact) => ({
    ...artifact,
    id: artifact.artifactId || artifact.id
  }));

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <IconButton onClick={() => navigate(-1)}>
          <ArrowBack />
        </IconButton>
        <Box>
          <Typography variant="h4" fontWeight={700}>
            Reviewer Evaluation View
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {detail?.task?.title} — {assignment?.participantName || `Participant #${assignment?.participantId}`}
          </Typography>
        </Box>
        <Chip
          label={assignment?.status}
          color="primary"
          variant="outlined"
          sx={{ ml: 'auto' }}
        />
      </Stack>

      {isBlindedTask && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Blinded Mode: Participant identity has been anonymized. Only aliases are shown to reviewers.
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Stack spacing={3}>
            <Paper sx={{ p: 2 }} elevation={0}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Artifacts
              </Typography>
              <Grid container spacing={2}>
                {viewerArtifacts.map((artifact) => (
                  <Grid
                    item
                    xs={12}
                    md={layoutMode === 'THREE_WAY' ? 4 : layoutMode === 'SIDE_BY_SIDE' ? 6 : 12}
                    key={(artifact.artifactId || '') + artifact.displayName}
                  >
                    <ArtifactCard
                      artifact={artifact}
                      annotations={annotations}
                      readOnly
                    />
                  </Grid>
                ))}
              </Grid>
            </Paper>

            <Paper sx={{ p: 2 }} elevation={0}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Participant Criteria Responses
              </Typography>
              {dynamicCriteria.length > 0 ? (
                <Stack spacing={2}>
                  {dynamicCriteria.map((criterion) => (
                    <Paper key={criterion.id} variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {criterion.name || 'Criterion'}
                      </Typography>
                      {criterion.description && (
                        <Typography variant="body2" color="text.secondary">
                          {criterion.description}
                        </Typography>
                      )}
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        <strong>Response:</strong> {renderDynamicAnswer(criterion)}
                      </Typography>
                      {criterion.required && (
                        <Chip label="Required" size="small" color="warning" sx={{ mt: 1 }} />
                      )}
                    </Paper>
                  ))}
                </Stack>
              ) : scoresWithCriteria.length > 0 ? (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Criterion</TableCell>
                      <TableCell>Response</TableCell>
                      <TableCell>Notes</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {scoresWithCriteria.map((score) => (
                      <TableRow key={score.id}>
                        <TableCell sx={{ maxWidth: 240 }}>
                          <Typography variant="subtitle2">{score.criteria?.name || 'Criterion'}</Typography>
                          {score.criteria?.isRequired && (
                            <Chip label="Required" size="small" color="warning" sx={{ mt: 0.5 }} />
                          )}
                        </TableCell>
                        <TableCell>{renderScoreValue(score.value)}</TableCell>
                        <TableCell>{score.notes || '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No criteria responses were recorded.
                </Typography>
              )}
            </Paper>

            <Paper sx={{ p: 2 }} elevation={0}>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Participant Notes & Metadata
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <InfoCard
                    title="Submitted At"
                    value={formatDateTime(submission?.submittedAt || assignment?.submittedAt)}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <InfoCard
                    title="Time Spent"
                    value={formatDuration(submission?.timeSpentSeconds)}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <InfoCard
                    title="Snapshot Decision"
                    value={submission?.snapshotDecision || '—'}
                    subtitle={submission?.snapshotExplanation}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <InfoCard
                    title="Bug Severity"
                    value={submission?.bugSeverity || '—'}
                    subtitle={submission?.bugNotes}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <InfoCard
                    title="Clone Relationship"
                    value={submission?.cloneRelationship || '—'}
                    subtitle={submission?.cloneNotes}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <InfoCard
                    title="SOLID Violation"
                    value={submission?.solidViolatedPrinciple || '—'}
                    subtitle={submission?.solidExplanation}
                  />
                </Grid>
              </Grid>
            </Paper>

            <Paper sx={{ p: 2 }} elevation={0}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="h6" fontWeight={600}>
                  Participant Annotations
                </Typography>
                <Chip label={`${annotations.length} annotations`} size="small" />
              </Stack>
              <AnnotationPanel
                annotations={annotations}
                artifacts={annotationArtifacts}
                readOnly
                allowTagging
              />
            </Paper>
          </Stack>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary">
                  Participant
                </Typography>
                <Typography variant="h6" fontWeight={700}>
                  {assignment?.participantName}
                  {assignment?.participantUsername ? ` (${assignment?.participantUsername})` : ''}
                </Typography>
                {isBlindedTask && (
                  <Typography variant="caption" color="text.secondary">
                    Identity hidden due to blinded mode
                  </Typography>
                )}
                <Typography variant="body2" color="text.secondary">
                  Participant ID #{assignment?.participantId}
                </Typography>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" color="text.secondary">
                  Task
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  {detail?.task?.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Task ID #{detail?.task?.id} · {detail?.taskType?.artifactType}
                </Typography>
              </CardContent>
            </Card>

            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Reviewer Controls
                </Typography>
                <FormControl component="fieldset" sx={{ mb: 2 }}>
                  <FormLabel component="legend">Evaluation Status</FormLabel>
                  <RadioGroup
                    value={form.status}
                    onChange={(e) => handleFormChange('status', e.target.value)}
                  >
                    {statusOptions.map((option) => (
                      <FormControlLabel
                        key={option.value}
                        value={option.value}
                        control={<Radio />}
                        label={option.label}
                      />
                    ))}
                  </RadioGroup>
                </FormControl>

                <Box sx={{ mb: 2 }}>
                  <Typography gutterBottom>
                    Evaluation Quality Score: <strong>{form.quality}</strong>
                  </Typography>
                  <Slider
                    value={form.quality}
                    onChange={(_, value) =>
                      handleFormChange('quality', Array.isArray(value) ? value[0] : value)
                    }
                    min={1}
                    max={5}
                    step={1}
                    valueLabelDisplay="auto"
                    marks
                  />
                  <Typography variant="caption" color="text.secondary">
                    1 = Very Low Quality, 5 = Excellent Quality
                  </Typography>
                </Box>

                <TextField
                  label="Reviewer Notes (optional)"
                  multiline
                  minRows={3}
                  fullWidth
                  value={form.notes}
                  onChange={(e) => handleFormChange('notes', e.target.value)}
                />

                <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={handleSaveDecision}
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save Review'}
                  </Button>
                  <Button variant="outlined" fullWidth onClick={loadDetail}>
                    Refresh
                  </Button>
                </Stack>

                {detail?.reviewedAt && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                    Last reviewed at {formatDateTime(detail.reviewedAt)}
                    {detail.reviewedByName && ` by ${detail.reviewedByName}`}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      <Snackbar
        open={!!snackbar}
        autoHideDuration={3000}
        onClose={() => setSnackbar('')}
        message={snackbar}
      />
    </Container>
  );
};

const InfoCard = ({ title, value, subtitle }) => (
  <Card variant="outlined">
    <CardContent>
      <Typography variant="caption" color="text.secondary">
        {title}
      </Typography>
      <Typography variant="h6" fontWeight={600}>
        {value || '—'}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

export default ReviewerEvaluationView;
