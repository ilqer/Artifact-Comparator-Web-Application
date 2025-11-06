import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AppTheme from '../../shared-theme/AppTheme';
import ColorModeSelect from '../../shared-theme/ColorModeSelect';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import PreviewIcon from '@mui/icons-material/Visibility';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';

const CreateEditStudy = () => {
  const { studyId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = !!studyId;

  const [formData, setFormData] = useState({
    studyName: isEdit ? 'Code Quality Comparison Study' : '',
    description: isEdit ? 'Comparing AI-generated vs human-written code quality' : '',
    comparisonType: isEdit ? 'side-by-side' : '',
    evaluationCriteria: isEdit ? ['readability', 'correctness'] : [],
    blindedMode: isEdit ? true : false,
    maxParticipants: isEdit ? 20 : '',
    deadline: isEdit ? '2025-12-31' : '',
  });

  const criteriaOptions = ['readability', 'correctness', 'completeness', 'maintainability', 'efficiency'];
  const comparisonTypes = ['side-by-side', '3-way', 'sequential', 'semantic'];

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'blindedMode' ? checked : value
    }));
  };

  const handleCriteriaToggle = (criterion) => {
    setFormData(prev => ({
      ...prev,
      evaluationCriteria: prev.evaluationCriteria.includes(criterion)
        ? prev.evaluationCriteria.filter(c => c !== criterion)
        : [...prev.evaluationCriteria, criterion]
    }));
  };

  const handleSave = () => {
    alert(isEdit ? 'Study updated successfully!' : 'Study created successfully!');
    navigate('/researcher/dashboard');
  };

  return (
    <AppTheme>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="fixed" color="default" elevation={0}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={() => navigate(-1)} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
              {isEdit ? 'Edit Study' : 'Create New Study'}
            </Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
          <Toolbar />
          <Container maxWidth="md">
            <Paper sx={{ p: 3 }}>
              <Stack spacing={3}>
                <TextField
                  label="Study Name"
                  name="studyName"
                  value={formData.studyName}
                  onChange={handleChange}
                  fullWidth
                  required
                />

                <TextField
                  label="Description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  fullWidth
                  multiline
                  rows={4}
                  required
                />

                <FormControl fullWidth>
                  <InputLabel>Comparison Type</InputLabel>
                  <Select
                    name="comparisonType"
                    value={formData.comparisonType}
                    label="Comparison Type"
                    onChange={handleChange}
                  >
                    {comparisonTypes.map(type => (
                      <MenuItem key={type} value={type}>
                        {type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Evaluation Criteria
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {criteriaOptions.map(criterion => (
                      <Chip
                        key={criterion}
                        label={criterion.charAt(0).toUpperCase() + criterion.slice(1)}
                        onClick={() => handleCriteriaToggle(criterion)}
                        color={formData.evaluationCriteria.includes(criterion) ? 'primary' : 'default'}
                        variant={formData.evaluationCriteria.includes(criterion) ? 'filled' : 'outlined'}
                      />
                    ))}
                  </Box>
                </Box>

                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.blindedMode}
                      onChange={handleChange}
                      name="blindedMode"
                    />
                  }
                  label="Blinded Evaluation Mode (hide artifact authorship)"
                />

                <TextField
                  label="Maximum Participants"
                  name="maxParticipants"
                  type="number"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  fullWidth
                />

                <TextField
                  label="Deadline"
                  name="deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={handleChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />

                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    fullWidth
                  >
                    {isEdit ? 'Update Study' : 'Create Study'}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<PreviewIcon />}
                    onClick={() => navigate(`/researcher/study/${studyId || 'preview'}`)}
                    fullWidth
                  >
                    Preview
                  </Button>
                </Stack>

                <Button
                  variant="text"
                  onClick={() => navigate(-1)}
                  fullWidth
                >
                  Cancel
                </Button>
              </Stack>
            </Paper>
          </Container>
        </Box>
      </Box>
    </AppTheme>
  );
};

export default CreateEditStudy;
