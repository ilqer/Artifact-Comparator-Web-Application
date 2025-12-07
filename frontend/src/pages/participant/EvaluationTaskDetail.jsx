import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Paper, Button, IconButton, Alert, CircularProgress,
  Tabs, Tab, Divider, Chip, Stack, Dialog, DialogTitle, DialogContent, DialogActions,
  Grid, List, ListItem, ListItemIcon, ListItemText, TextField, FormControl,
  FormLabel, RadioGroup, Radio, FormControlLabel, MenuItem, FormHelperText, Slider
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
  const [snapshotDecision, setSnapshotDecision] = useState('');
  const [snapshotExplanation, setSnapshotExplanation] = useState('');
  const [snapshotConfidence, setSnapshotConfidence] = useState('');
  const [snapshotError, setSnapshotError] = useState('');
  const [cloneRelationship, setCloneRelationship] = useState('');
  const [cloneSimilarity, setCloneSimilarity] = useState(null);
  const [cloneNotes, setCloneNotes] = useState('');
  const [cloneError, setCloneError] = useState('');
  const [bugSeverity, setBugSeverity] = useState('');
  const [bugReproducible, setBugReproducible] = useState('');
  const [bugCategory, setBugCategory] = useState('');
  const [bugNotes, setBugNotes] = useState('');
  const [bugSeverityError, setBugSeverityError] = useState('');
  const [bugReproError, setBugReproError] = useState('');
  const [solidPrinciple, setSolidPrinciple] = useState('');
  const [solidSeverity, setSolidSeverity] = useState('');
  const [solidExplanation, setSolidExplanation] = useState('');
  const [solidSuggestedFix, setSolidSuggestedFix] = useState('');
  const [solidPrincipleError, setSolidPrincipleError] = useState('');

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

  const isSnapshotTask = taskData?.artifacts?.some(
    (artifact) => artifact.artifactType === 'SNAPSHOT'
  );
  const isCloneTask = taskData?.taskType?.artifactType === 'CODE_CLONE';
  const isBugTask = taskData?.taskType?.artifactType === 'BUG_REPORT';
  const isSolidTask = taskData?.taskType?.artifactType === 'SOLID_VIOLATION';
  const isBugTask = taskData?.taskType?.artifactType === 'BUG_REPORT';

  const snapshotImageCount = isSnapshotTask
    ? (() => {
        const artifact = taskData?.artifacts?.[0];
        if (!artifact) return 0;
        const ids = [artifact.referenceImageId, artifact.failureImageId, artifact.diffImageId];
        return ids.filter(Boolean).length || 3;
      })()
    : 0;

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

  useEffect(() => {
    if (!isSnapshotTask) {
      setSnapshotDecision('');
      setSnapshotExplanation('');
      setSnapshotConfidence('');
      setSnapshotError('');
    }
  }, [isSnapshotTask]);

  useEffect(() => {
    if (!isCloneTask) {
      setCloneRelationship('');
      setCloneSimilarity(null);
      setCloneNotes('');
      setCloneError('');
    }
  }, [isCloneTask]);

  useEffect(() => {
    if (!isBugTask) {
      setBugSeverity('');
      setBugReproducible('');
      setBugCategory('');
      setBugNotes('');
      setBugSeverityError('');
      setBugReproError('');
    }
  }, [isBugTask]);

  useEffect(() => {
    if (!isSolidTask) {
      setSolidPrinciple('');
      setSolidSeverity('');
      setSolidExplanation('');
      setSolidSuggestedFix('');
      setSolidPrincipleError('');
    }
  }, [isSolidTask]);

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
      await loadSubmissionData();

    } catch (err) {
      console.error('Error loading task data:', err);
      setError('Failed to load task data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadSubmissionData = async () => {
    try {
      const submissionResponse = await evaluationService.getSubmission(assignmentId);
      if (submissionResponse.data) {
        const submission = submissionResponse.data;
        if (submission.snapshotDecision) setSnapshotDecision(submission.snapshotDecision);
        if (submission.snapshotExplanation) setSnapshotExplanation(submission.snapshotExplanation);
        if (submission.snapshotConfidence) setSnapshotConfidence(submission.snapshotConfidence);
        if (submission.cloneRelationship) setCloneRelationship(submission.cloneRelationship);
        if (submission.cloneSimilarity !== null && submission.cloneSimilarity !== undefined) {
          setCloneSimilarity(submission.cloneSimilarity);
        }
        if (submission.cloneNotes) setCloneNotes(submission.cloneNotes);
        if (submission.bugSeverity) setBugSeverity(submission.bugSeverity);
        if (submission.bugReproducible) setBugReproducible(submission.bugReproducible);
        if (submission.bugCategory) setBugCategory(submission.bugCategory);
        if (submission.bugNotes) setBugNotes(submission.bugNotes);
        if (submission.solidViolatedPrinciple) setSolidPrinciple(submission.solidViolatedPrinciple);
        if (submission.solidViolationSeverity) setSolidSeverity(submission.solidViolationSeverity);
        if (submission.solidExplanation) setSolidExplanation(submission.solidExplanation);
        if (submission.solidSuggestedFix) setSolidSuggestedFix(submission.solidSuggestedFix);
      }
    } catch (err) {
      // No submission yet; ignore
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

      if (isSnapshotTask && !snapshotDecision) {
        setSnapshotError('Please select whether this is a real bug or an expected change.');
        setSubmitting(false);
        return;
      }

      setSnapshotError('');
      if (isCloneTask && !cloneRelationship) {
        setCloneError('Select a relationship between the two code fragments.');
        setSubmitting(false);
        return;
      }
      setCloneError('');

      if (isBugTask && !bugSeverity) {
        setBugSeverityError('Select a severity option.');
        setSubmitting(false);
        return;
      }
      setBugSeverityError('');

      if (isBugTask && !bugReproducible) {
        setBugReproError('Select whether the bug is reproducible.');
        setSubmitting(false);
        return;
      }
      setBugReproError('');

      if (isSolidTask && !solidPrinciple) {
        setSolidPrincipleError('Select a SOLID principle.');
        setSubmitting(false);
        return;
      }
      setSolidPrincipleError('');

      const submissionData = {
        timeSpentSeconds: timeSpent,
        snapshotDecision: isSnapshotTask ? snapshotDecision : null,
        snapshotExplanation: isSnapshotTask ? snapshotExplanation : null,
        snapshotConfidence: isSnapshotTask ? snapshotConfidence : null,
        cloneRelationship: isCloneTask ? cloneRelationship : null,
        cloneSimilarity: isCloneTask && typeof cloneSimilarity === 'number' ? cloneSimilarity : null,
        cloneNotes: isCloneTask ? cloneNotes : null,
        bugSeverity: isBugTask ? bugSeverity : null,
        bugReproducible: isBugTask ? bugReproducible : null,
        bugCategory: isBugTask ? bugCategory : null,
        bugNotes: isBugTask ? bugNotes : null,
        solidViolatedPrinciple: isSolidTask ? solidPrinciple : null,
        solidViolationSeverity: isSolidTask ? solidSeverity : null,
        solidExplanation: isSolidTask ? solidExplanation : null,
        solidSuggestedFix: isSolidTask ? solidSuggestedFix : null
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
  const actualArtifactsCount = taskData?.artifacts?.length || 0;
  const totalCriteriaCount = isSnapshotTask
    ? 3
    : isCloneTask
      ? 3
      : isBugTask
        ? 4
        : (taskData?.criteriaItems?.length || 0);
  const requiredCriteriaCount = isSnapshotTask
    ? 1
    : isCloneTask
      ? 1
      : isBugTask
        ? 2
        : (taskData?.criteriaItems?.filter(c => c.isRequired).length || 0);
  const optionalCriteriaCount = isSnapshotTask
    ? 2
    : isCloneTask
      ? 2
      : isBugTask
        ? 2
        : Math.max(totalCriteriaCount - requiredCriteriaCount, 0);
  const descriptionText = taskData?.taskDescription || taskData?.task?.description || '';
  const defaultInstructions = taskData?.task?.instructions || 'Review the artifacts, capture the key differences, and then complete the scoring criteria before submitting.';
  const snapshotGuideContent = [
    'Snapshot Evaluation Task',
    'Compare the Reference, Failure, and Diff images.',
    'Your goal is to decide whether the Failure image shows a real UI regression (bug) or an expected UI change.',
    'Use zoom/fullscreen to examine details, and use annotations if needed. After reviewing the images, fill in the required evaluation criteria.'
  ];
  const cloneGuideContent = [
    'Clone Type Evaluation Task',
    'Use the two code panels to compare syntax, structure, and behavior.',
    'Determine the relationship between the pair, then optionally score similarity and leave notes.'
  ];
  const bugGuideContent = [
    'Bug Report Evaluation Task',
    'Review the provided bug report JSON, focusing on severity, steps, environment, and reproducibility clues.',
    'Assess the severity and determine if the bug is reproducible, then add optional category and notes.'
  ];
  const solidGuideContent = [
    'SOLID Code Evaluation Task',
    'Review the code snippet and accompanying metadata describing its context.',
    'Identify which SOLID principle is violated, rate the severity, and optionally explain your reasoning and fix.'
  ];
const cloneRelationshipOptions = [
  { value: 'EXACT_COPY', label: 'Exact Copy' },
  { value: 'RENAMED_COPY', label: 'Renamed Copy' },
  { value: 'RESTRUCTURED_COPY', label: 'Restructured Copy' },
  { value: 'DIFFERENT_IMPLEMENTATION', label: 'Different Implementation' },
  { value: 'NO_RELATION', label: 'No Relation' }
];
const bugSeverityOptions = ['Critical', 'Major', 'Moderate', 'Minor', 'Trivial'];
const bugReproducibleOptions = [
  { value: 'YES', label: 'Yes' },
  { value: 'NO', label: 'No' },
  { value: 'UNCLEAR', label: 'Unclear' }
];
const bugCategoryOptions = [
  'UI Bug',
  'Functional Bug',
  'Performance Issue',
  'Security Issue',
  'Compatibility Issue',
  'Other'
];
const solidPrincipleOptions = [
  'Single Responsibility Principle (SRP)',
  'Open/Closed Principle (OCP)',
  'Liskov Substitution Principle (LSP)',
  'Interface Segregation Principle (ISP)',
  'Dependency Inversion Principle (DIP)',
  'None / No Violation'
];
const solidSeverityOptions = ['Critical', 'Major', 'Moderate', 'Minor', 'Very Minor'];
  const instructionsText = isSnapshotTask
    ? snapshotGuideContent
    : isCloneTask
      ? cloneGuideContent
      : isBugTask
        ? bugGuideContent
        : isSolidTask
          ? solidGuideContent
          : [defaultInstructions];
  const artifactSummaryText = isSnapshotTask
    ? `Snapshot Set (${snapshotImageCount || 3} images)`
    : isCloneTask
      ? 'Clone Pair (Original vs Clone)'
      : isBugTask
        ? 'Bug Report JSON'
        : isSolidTask
          ? 'SOLID Code Artifact'
          : `Artifacts: ${actualArtifactsCount}`;
  const criteriaSummaryText = isSnapshotTask || isCloneTask
    ? 'Criteria: 1 required, 2 optional'
    : isBugTask
      ? 'Criteria: 2 required, 2 optional'
      : isSolidTask
        ? 'Criteria: 1 required, 3 optional'
        : `Criteria: ${requiredCriteriaCount} required${optionalCriteriaCount > 0 ? `, ${optionalCriteriaCount} optional` : ''}`;
  const confidenceOptions = ['Very Low', 'Low', 'Medium', 'High', 'Very High'];
  const criteriaTabLabel = isSnapshotTask
    ? 'Evaluation Criteria (1 required, 2 optional)'
    : isCloneTask
      ? 'Clone Evaluation (1 required, 2 optional)'
      : isBugTask
        ? 'Bug Report Evaluation (2 required, 2 optional)'
        : isSolidTask
          ? 'SOLID Evaluation (1 required, 3 optional)'
          : `Evaluation Criteria (${Object.keys(scores).length}/${requiredCriteriaCount || 0})`;
  const bugRequiredAnswered = (bugSeverity ? 1 : 0) + (bugReproducible ? 1 : 0);
  const solidRequiredAnswered = solidPrinciple ? 1 : 0;
  const dialogCriteriaSummary = isSnapshotTask
    ? `${snapshotDecision ? 1 : 0} / 1 required answered`
    : isCloneTask
      ? `${cloneRelationship ? 1 : 0} / 1 required answered`
      : isBugTask
        ? `${bugRequiredAnswered} / 2 required answered`
        : isSolidTask
          ? `${solidRequiredAnswered} / 1 required answered`
          : `${Object.keys(scores).length} / ${(taskData?.criteriaItems?.length || 0)}`;

const renderSnapshotCriteria = () => (
  <Stack spacing={3}>
    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <FormControl component="fieldset" error={Boolean(snapshotError)} disabled={isSubmitted}>
        <FormLabel required>Is this a real bug?</FormLabel>
        <RadioGroup
          value={snapshotDecision}
          onChange={(e) => setSnapshotDecision(e.target.value)}
        >
          <FormControlLabel
            value="BUG"
            control={<Radio disabled={isSubmitted} />}
            label="Yes — This is a real bug"
          />
          <FormControlLabel
            value="EXPECTED_CHANGE"
            control={<Radio disabled={isSubmitted} />}
            label="No — This is an expected UI change"
          />
        </RadioGroup>
        <FormHelperText>
          {snapshotError || 'Select one option before submitting'}
        </FormHelperText>
      </FormControl>
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <TextField
        fullWidth
        label="Explanation (optional): Why did you choose this answer?"
        multiline
        minRows={4}
        value={snapshotExplanation}
        onChange={(e) => setSnapshotExplanation(e.target.value)}
        disabled={isSubmitted}
      />
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <TextField
        fullWidth
        select
        label="Confidence Level (optional)"
        value={snapshotConfidence}
        onChange={(e) => setSnapshotConfidence(e.target.value)}
        disabled={isSubmitted}
      >
        <MenuItem value="">
          <em>Select confidence</em>
        </MenuItem>
        {confidenceOptions.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
    </Paper>
  </Stack>
);

const renderBugCriteria = () => (
  <Stack spacing={3}>
    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <FormControl component="fieldset" error={Boolean(bugSeverityError)} disabled={isSubmitted}>
        <FormLabel required>How severe is this bug?</FormLabel>
        <RadioGroup
          value={bugSeverity}
          onChange={(e) => setBugSeverity(e.target.value)}
        >
          {bugSeverityOptions.map((option) => (
            <FormControlLabel
              key={option}
              value={option}
              control={<Radio disabled={isSubmitted} />}
              label={option}
            />
          ))}
        </RadioGroup>
        <FormHelperText>{bugSeverityError || 'Select one option'}</FormHelperText>
      </FormControl>
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <FormControl component="fieldset" error={Boolean(bugReproError)} disabled={isSubmitted}>
        <FormLabel required>Is this bug reproducible based on the report?</FormLabel>
        <RadioGroup
          value={bugReproducible}
          onChange={(e) => setBugReproducible(e.target.value)}
        >
          {bugReproducibleOptions.map((option) => (
            <FormControlLabel
              key={option.value}
              value={option.value}
              control={<Radio disabled={isSubmitted} />}
              label={option.label}
            />
          ))}
        </RadioGroup>
        <FormHelperText>{bugReproError || 'Select one option'}</FormHelperText>
      </FormControl>
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <TextField
        fullWidth
        select
        label="Bug Category (optional)"
        value={bugCategory}
        onChange={(e) => setBugCategory(e.target.value)}
        disabled={isSubmitted}
      >
        <MenuItem value="">
          <em>Not specified</em>
        </MenuItem>
        {bugCategoryOptions.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <TextField
        fullWidth
        multiline
        minRows={4}
        label="Notes / additional analysis (optional)"
        value={bugNotes}
        onChange={(e) => setBugNotes(e.target.value)}
        disabled={isSubmitted}
      />
    </Paper>
  </Stack>
);
const renderCloneCriteria = () => (
  <Stack spacing={3}>
    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <FormControl component="fieldset" error={Boolean(cloneError)} disabled={isSubmitted}>
        <FormLabel required>What kind of relationship do these two code fragments have?</FormLabel>
        <RadioGroup
          value={cloneRelationship}
          onChange={(e) => setCloneRelationship(e.target.value)}
        >
          {cloneRelationshipOptions.map((option) => (
            <FormControlLabel
              key={option.value}
              value={option.value}
              control={<Radio disabled={isSubmitted} />}
              label={option.label}
            />
          ))}
        </RadioGroup>
        <FormHelperText>
          {cloneError || 'Select one option before submitting'}
        </FormHelperText>
      </FormControl>
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <Stack spacing={2}>
        <Typography variant="subtitle2" fontWeight={600}>
          How similar are the two code fragments? (optional)
        </Typography>
        <Slider
          value={typeof cloneSimilarity === 'number' ? cloneSimilarity : 0}
          min={0}
          max={100}
          step={1}
          valueLabelDisplay="auto"
          color="primary"
          onChange={(_, value) => {
            const nextValue = Array.isArray(value) ? value[0] : value;
            setCloneSimilarity(nextValue);
          }}
          disabled={isSubmitted}
        />
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="body2" color="text.secondary">
            {cloneSimilarity === null ? 'Not provided' : `${cloneSimilarity}% similarity`}
          </Typography>
          {cloneSimilarity !== null && (
            <Button size="small" onClick={() => setCloneSimilarity(null)} disabled={isSubmitted}>
              Clear
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <TextField
        fullWidth
        label="Additional notes (optional)"
        multiline
        minRows={4}
        value={cloneNotes}
        onChange={(e) => setCloneNotes(e.target.value)}
        disabled={isSubmitted}
      />
    </Paper>
  </Stack>
);

const renderSolidCriteria = () => (
  <Stack spacing={3}>
    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <FormControl component="fieldset" error={Boolean(solidPrincipleError)} disabled={isSubmitted}>
        <FormLabel required>Which SOLID principle does this code violate?</FormLabel>
        <RadioGroup
          value={solidPrinciple}
          onChange={(e) => setSolidPrinciple(e.target.value)}
        >
          {solidPrincipleOptions.map((option) => (
            <FormControlLabel
              key={option}
              value={option}
              control={<Radio disabled={isSubmitted} />}
              label={option}
            />
          ))}
        </RadioGroup>
        <FormHelperText>{solidPrincipleError || 'Select one option'}</FormHelperText>
      </FormControl>
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <TextField
        fullWidth
        select
        label="How severe is the violation? (optional)"
        value={solidSeverity}
        onChange={(e) => setSolidSeverity(e.target.value)}
        disabled={isSubmitted}
      >
        <MenuItem value="">
          <em>Not specified</em>
        </MenuItem>
        {solidSeverityOptions.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <TextField
        fullWidth
        multiline
        minRows={4}
        label="Explain your reasoning (optional)"
        value={solidExplanation}
        onChange={(e) => setSolidExplanation(e.target.value)}
        disabled={isSubmitted}
      />
    </Paper>

    <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
      <TextField
        fullWidth
        multiline
        minRows={3}
        label="How would you fix this issue? (optional)"
        value={solidSuggestedFix}
        onChange={(e) => setSolidSuggestedFix(e.target.value)}
        disabled={isSubmitted}
      />
    </Paper>
  </Stack>
);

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
            {instructionsText.map((text, idx) => (
              <Typography
                key={idx}
                variant={isSnapshotTask && idx === 0 ? 'subtitle1' : 'body1'}
                fontWeight={isSnapshotTask && idx === 0 ? 700 : undefined}
                sx={{ mb: idx === instructionsText.length - 1 ? 2 : 1 }}
              >
                {text}
              </Typography>
            ))}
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
                    {artifactSummaryText}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" textTransform="uppercase">
                    Criteria
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {criteriaSummaryText}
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

      {isSubmitted && (
        <Alert severity="info" sx={{ mb: 3 }}>
          This evaluation has been submitted and is locked. You may review your answers but cannot edit them.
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
          <Tab label={criteriaTabLabel} />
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
            isSnapshotTask
              ? renderSnapshotCriteria()
              : isCloneTask
                ? renderCloneCriteria()
                : isBugTask
                  ? renderBugCriteria()
                  : isSolidTask
                    ? renderSolidCriteria()
                    : (
                      <ScoringPanel
                        criteriaItems={taskData.criteriaItems || []}
                        scores={scores}
                        onScoreChange={handleScoreChange}
                        readOnly={isSubmitted}
                      />
                    )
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
              <strong>Criteria filled:</strong> {dialogCriteriaSummary}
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
