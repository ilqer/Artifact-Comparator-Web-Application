import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Paper, TextField, Button, FormControl, InputLabel,
  Select, MenuItem, Stepper, Step, StepLabel, IconButton, Divider, Alert, CircularProgress
} from '@mui/material';
import { ArrowBack, Add, Delete } from '@mui/icons-material';
import { researcherEvaluationService, userService } from '../../services/api';

const CreateEvaluationTask = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [participants, setParticipants] = useState([]);

  // Task Type Data
  const [taskType, setTaskType] = useState({
    name: '',
    description: '',
    artifactType: 'BUG_REPORT',
    layoutMode: 'SINGLE_PANEL',
    comparisonMode: 'TEXTUAL',
    criteriaItems: []
  });

  // Evaluation Task Data
  const [task, setTask] = useState({
    title: '',
    description: '',
    instructions: '',
    artifacts: [],
    participantIds: [],
    dueDate: ''
  });

  const steps = ['Task Type', 'Artifacts', 'Assign Participants'];

  useEffect(() => {
    loadParticipants();
  }, []);

  const loadParticipants = async () => {
    try {
      const response = await userService.getAllUsers();
      const participantUsers = response.data.filter(u => u.role === 'PARTICIPANT');
      setParticipants(participantUsers);
    } catch (err) {
      console.error('Error loading participants:', err);
    }
  };

  const handleNext = () => {
    if (activeStep < steps.length - 1) {
      setActiveStep(activeStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    setActiveStep(activeStep - 1);
  };

  const addCriteriaItem = () => {
    setTaskType({
      ...taskType,
      criteriaItems: [
        ...taskType.criteriaItems,
        {
          name: '',
          description: '',
          criterionType: 'TEXT_INPUT',
          isRequired: true,
          displayOrder: taskType.criteriaItems.length
        }
      ]
    });
  };

  const updateCriteriaItem = (index, field, value) => {
    const newCriteria = [...taskType.criteriaItems];
    newCriteria[index][field] = value;
    setTaskType({ ...taskType, criteriaItems: newCriteria });
  };

  const removeCriteriaItem = (index) => {
    const newCriteria = taskType.criteriaItems.filter((_, i) => i !== index);
    setTaskType({ ...taskType, criteriaItems: newCriteria });
  };

  const addArtifact = () => {
    setTask({
      ...task,
      artifacts: [
        ...task.artifacts,
        {
          artifactType: taskType.artifactType,
          data: getDefaultArtifactData(taskType.artifactType)
        }
      ]
    });
  };

  const getDefaultArtifactData = (type) => {
    switch (type) {
      case 'BUG_REPORT':
        return { title: '', description: '', severity: 'HIGH', priority: 'HIGH', status: 'OPEN' };
      case 'CODE_CLONE':
        return { codeSnippet1: '', codeSnippet2: '', programmingLanguage: 'Java' };
      case 'SOLID_VIOLATION':
        return { codeSnippet: '', programmingLanguage: 'Java', violationType: 'SRP' };
      case 'SNAPSHOT':
        return { testName: '', testFramework: 'Jest' };
      default:
        return {};
    }
  };

  const updateArtifact = (index, field, value) => {
    const newArtifacts = [...task.artifacts];
    newArtifacts[index].data[field] = value;
    setTask({ ...task, artifacts: newArtifacts });
  };

  const removeArtifact = (index) => {
    const newArtifacts = task.artifacts.filter((_, i) => i !== index);
    setTask({ ...task, artifacts: newArtifacts });
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      // Create task type first
      const taskTypeResponse = await researcherEvaluationService.createTaskType(taskType);

      // Create evaluation task with artifacts
      const taskData = {
        taskTypeId: taskTypeResponse.data.id,
        title: task.title,
        description: task.description,
        instructions: task.instructions,
        artifacts: task.artifacts,
        participantIds: task.participantIds,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString() : null
      };

      await researcherEvaluationService.createTask(taskData);

      navigate('/researcher/evaluation-tasks');
    } catch (err) {
      console.error('Error creating task:', err);
      setError(err.response?.data?.message || 'Failed to create evaluation task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderTaskTypeForm = () => (
    <Box>
      <Typography variant="h6" gutterBottom>Task Type Configuration</Typography>
      <TextField
        fullWidth
        label="Task Type Name"
        value={taskType.name}
        onChange={(e) => setTaskType({ ...taskType, name: e.target.value })}
        margin="normal"
        required
      />
      <TextField
        fullWidth
        label="Description"
        value={taskType.description}
        onChange={(e) => setTaskType({ ...taskType, description: e.target.value })}
        margin="normal"
        multiline
        rows={2}
      />
      <FormControl fullWidth margin="normal">
        <InputLabel>Artifact Type</InputLabel>
        <Select
          value={taskType.artifactType}
          onChange={(e) => setTaskType({ ...taskType, artifactType: e.target.value })}
        >
          <MenuItem value="BUG_REPORT">Bug Report</MenuItem>
          <MenuItem value="CODE_CLONE">Code Clone</MenuItem>
          <MenuItem value="SOLID_VIOLATION">SOLID Violation</MenuItem>
          <MenuItem value="SNAPSHOT">Snapshot</MenuItem>
        </Select>
      </FormControl>
      <FormControl fullWidth margin="normal">
        <InputLabel>Layout Mode</InputLabel>
        <Select
          value={taskType.layoutMode}
          onChange={(e) => setTaskType({ ...taskType, layoutMode: e.target.value })}
        >
          <MenuItem value="SINGLE_PANEL">Single Panel</MenuItem>
          <MenuItem value="TWO_PANEL">Two Panel</MenuItem>
          <MenuItem value="THREE_PANEL">Three Panel</MenuItem>
        </Select>
      </FormControl>

      <Box sx={{ mt: 3 }}>
        <Typography variant="subtitle1" gutterBottom>Evaluation Criteria</Typography>
        {taskType.criteriaItems.map((criteria, index) => (
          <Paper key={index} sx={{ p: 2, mb: 2, bgcolor: 'action.hover' }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
              <TextField
                label="Criterion Name"
                value={criteria.name}
                onChange={(e) => updateCriteriaItem(index, 'name', e.target.value)}
                size="small"
                sx={{ flex: 1 }}
              />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Type</InputLabel>
                <Select
                  value={criteria.criterionType}
                  onChange={(e) => updateCriteriaItem(index, 'criterionType', e.target.value)}
                >
                  <MenuItem value="TEXT_INPUT">Text Input</MenuItem>
                  <MenuItem value="RATING">Rating</MenuItem>
                  <MenuItem value="SELECTION">Selection</MenuItem>
                  <MenuItem value="MULTIPLE_CHOICE">Multiple Choice</MenuItem>
                  <MenuItem value="BOOLEAN">Yes/No</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Required</InputLabel>
                <Select
                  value={criteria.isRequired}
                  onChange={(e) => updateCriteriaItem(index, 'isRequired', e.target.value)}
                >
                  <MenuItem value={true}>Yes</MenuItem>
                  <MenuItem value={false}>No</MenuItem>
                </Select>
              </FormControl>
              <IconButton onClick={() => removeCriteriaItem(index)} color="error">
                <Delete />
              </IconButton>
            </Box>
          </Paper>
        ))}
        <Button startIcon={<Add />} onClick={addCriteriaItem} variant="outlined">
          Add Criterion
        </Button>
      </Box>
    </Box>
  );

  const renderArtifactsForm = () => (
    <Box>
      <TextField
        fullWidth
        label="Task Title"
        value={task.title}
        onChange={(e) => setTask({ ...task, title: e.target.value })}
        margin="normal"
        required
      />
      <TextField
        fullWidth
        label="Description"
        value={task.description}
        onChange={(e) => setTask({ ...task, description: e.target.value })}
        margin="normal"
        multiline
        rows={2}
      />
      <TextField
        fullWidth
        label="Instructions"
        value={task.instructions}
        onChange={(e) => setTask({ ...task, instructions: e.target.value })}
        margin="normal"
        multiline
        rows={3}
      />

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" gutterBottom>Artifacts</Typography>
      {task.artifacts.map((artifact, index) => (
        <Paper key={index} sx={{ p: 2, mb: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="subtitle1">Artifact {index + 1} - {taskType.artifactType}</Typography>
            <IconButton onClick={() => removeArtifact(index)} color="error" size="small">
              <Delete />
            </IconButton>
          </Box>

          {taskType.artifactType === 'BUG_REPORT' && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField label="Title" value={artifact.data.title || ''} onChange={(e) => updateArtifact(index, 'title', e.target.value)} size="small" />
              <TextField label="Description" value={artifact.data.description || ''} onChange={(e) => updateArtifact(index, 'description', e.target.value)} multiline rows={3} size="small" />
              <TextField label="Steps to Reproduce" value={artifact.data.stepsToReproduce || ''} onChange={(e) => updateArtifact(index, 'stepsToReproduce', e.target.value)} multiline rows={2} size="small" />
            </Box>
          )}

          {taskType.artifactType === 'CODE_CLONE' && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField label="Code Snippet 1" value={artifact.data.codeSnippet1 || ''} onChange={(e) => updateArtifact(index, 'codeSnippet1', e.target.value)} multiline rows={5} size="small" />
              <TextField label="Code Snippet 2" value={artifact.data.codeSnippet2 || ''} onChange={(e) => updateArtifact(index, 'codeSnippet2', e.target.value)} multiline rows={5} size="small" />
            </Box>
          )}

          {taskType.artifactType === 'SOLID_VIOLATION' && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField label="Code Snippet" value={artifact.data.codeSnippet || ''} onChange={(e) => updateArtifact(index, 'codeSnippet', e.target.value)} multiline rows={8} size="small" />
              <TextField label="Violation Type" value={artifact.data.violationType || ''} onChange={(e) => updateArtifact(index, 'violationType', e.target.value)} size="small" />
            </Box>
          )}
        </Paper>
      ))}
      <Button startIcon={<Add />} onClick={addArtifact} variant="outlined">
        Add Artifact
      </Button>
    </Box>
  );

  const renderAssignmentForm = () => (
    <Box>
      <FormControl fullWidth margin="normal">
        <InputLabel>Select Participants</InputLabel>
        <Select
          multiple
          value={task.participantIds}
          onChange={(e) => setTask({ ...task, participantIds: e.target.value })}
        >
          {participants.map(p => (
            <MenuItem key={p.id} value={p.id}>{p.fullName} ({p.email})</MenuItem>
          ))}
        </Select>
      </FormControl>

      <TextField
        fullWidth
        type="datetime-local"
        label="Due Date"
        value={task.dueDate}
        onChange={(e) => setTask({ ...task, dueDate: e.target.value })}
        margin="normal"
        InputLabelProps={{ shrink: true }}
      />
    </Box>
  );

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <IconButton onClick={() => navigate('/dashboard')}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" fontWeight={700}>Create Evaluation Task</Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {activeStep === 0 && renderTaskTypeForm()}
        {activeStep === 1 && renderArtifactsForm()}
        {activeStep === 2 && renderAssignmentForm()}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
          >
            Back
          </Button>
          <Button
            variant="contained"
            onClick={handleNext}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : activeStep === steps.length - 1 ? 'Create Task' : 'Next'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default CreateEvaluationTask;
