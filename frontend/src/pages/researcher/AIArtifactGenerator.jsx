import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { aiArtifactService } from '../../services/aiArtifactService';
import AppTheme from '../../shared-theme/AppTheme';
import ColorModeSelect from '../../shared-theme/ColorModeSelect';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import MenuItem from '@mui/material/MenuItem';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RefreshIcon from '@mui/icons-material/Refresh';
import CodeIcon from '@mui/icons-material/Code';
import DescriptionIcon from '@mui/icons-material/Description';
import SettingsIcon from '@mui/icons-material/Settings';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SaveIcon from '@mui/icons-material/Save';

const AIArtifactGenerator = ({ embedded = false }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [programmingLanguage, setProgrammingLanguage] = useState('java');
  const [complexity, setComplexity] = useState('medium');
  const [description, setDescription] = useState('');
  const [generating, setGenerating] = useState(false);
  const [includeComments, setIncludeComments] = useState(false);
  const [followBestPractices, setFollowBestPractices] = useState(false);
  const [addErrorHandling, setAddErrorHandling] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const hasDescription = description.trim().length > 0;
  const hasApiKey = Boolean(user?.geminiApiKey);
  const isGenerateDisabled = generating || !hasDescription || !hasApiKey;
  const generateDisabledReason = generating
    ? 'Code generation is currently running.'
    : !hasDescription
      ? 'Add a short description so the AI knows what to build.'
      : !hasApiKey
        ? 'Save your Gemini API key in Profile Settings to enable code generation.'
        : '';

  const languages = [
    'Java', 'Python', 'JavaScript', 'C++', 'C#', 'Go', 'Rust', 'TypeScript'
  ];

  const complexityLevels = [
    { value: 'beginner', label: 'Beginner', color: 'success' },
    { value: 'medium', label: 'Medium', color: 'warning' },
    { value: 'advanced', label: 'Advanced', color: 'error' },
  ];

  const handleGenerate = async () => {
    if (!user?.geminiApiKey) {
      setError('Please add your Google Gemini API key in your profile settings first.');
      return;
    }

    if (!description.trim()) {
      setError('Please enter an artifact description.');
      return;
    }

    setGenerating(true);
    setError('');
    setSuccess('');

    try {
      const response = await aiArtifactService.generateArtifact({
        description,
        programmingLanguage,
        complexity,
        includeComments,
        followBestPractices,
        addErrorHandling,
      });

      const job = response.data;
      
      // Poll for completion
      const checkStatus = async () => {
        try {
          const jobResponse = await aiArtifactService.getJobById(job.id);
          const jobData = jobResponse.data;
          
          if (jobData.status === 'COMPLETED') {
            setSuccess('✓ Code generated successfully! Check the "AI Artifact Approval" tab to review and approve it.');
            setGenerating(false);
          } else if (jobData.status === 'FAILED') {
            setError(`Generation failed: ${jobData.errorMessage || 'Unknown error'}`);
            setGenerating(false);
          } else {
            setTimeout(checkStatus, 2000);
          }
        } catch (err) {
          setError('Failed to check generation status');
          setGenerating(false);
        }
      };

      setTimeout(checkStatus, 2000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to generate artifact');
      setGenerating(false);
    }
  };

  const handleSave = () => {
    alert('Artifact saved successfully! (Demo)');
  };

  const handleReset = () => {
    setDescription('');
    setProgrammingLanguage('java');
    setComplexity('medium');
    setIncludeComments(false);
    setFollowBestPractices(false);
    setAddErrorHandling(false);
    setError('');
    setSuccess('');
  };

  const content = (
    <Container maxWidth="xl" sx={embedded ? { py: 3 } : undefined}>
      <Box>
        {/* Header Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            AI Code Generator
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Generate high-quality code using AI - describe what you want and let AI create it
          </Typography>
        </Box>

        {!user?.geminiApiKey && (
          <Alert 
            severity="warning" 
            role="alert"
            sx={{ mb: 3 }}
            action={
              <Button 
                color="warning" 
                size="small" 
                variant="text"
                onClick={() => navigate('/dashboard/profile')}
              >
                Go to Profile Settings
              </Button>
            }
          >
            Please add your Google Gemini API key in your profile settings to use this feature.
          </Alert>
        )}

        {error && (
          <Alert severity="error" role="alert" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert 
            role="alert"
            severity="success" 
            icon={<CheckCircleIcon />}
            sx={{ 
              mb: 3,
              fontSize: '1.1rem',
              fontWeight: 600,
              '& .MuiAlert-icon': {
                fontSize: '2rem'
              }
            }} 
            onClose={() => setSuccess('')}
          >
            {success}
          </Alert>
        )}

        {generating && (
          <Card 
            elevation={0} 
            sx={{ mb: 3, border: 1, borderColor: 'primary.main', bgcolor: 'primary.50' }}
            aria-live="polite"
          >
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center">
                <CircularProgress size={24} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body1" fontWeight={600} color="primary">
                    AI is generating your code...
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    This may take up to a minute depending on complexity and selected options.
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        )}

        <Grid container spacing={3} alignItems="stretch">
          {/* Configuration Panel */}
          <Grid item xs={12} lg={7}>
            <Card 
              elevation={0}
              sx={{ 
                border: 1,
                borderColor: 'divider'
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                  Code Generation Settings
                </Typography>

                <Stack spacing={3}>
                  {/* Description */}
                  <TextField
                    label="What do you want to create?"
                    placeholder="e.g., 'A binary search algorithm' or 'A REST API endpoint for user authentication'"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    fullWidth
                    variant="outlined"
                    required
                    multiline
                    minRows={4}
                    helperText="Describe the algorithm, feature, or service you want the AI to implement. Include inputs, outputs, constraints, or edge cases."
                    FormHelperTextProps={{
                      sx: { color: 'text.secondary', mt: 1 }
                    }}
                  />

                  <Grid container spacing={2}>
                    {/* Programming Language */}
                    <Grid item xs={12} md={6}>
                      <TextField
                        select
                        label="Programming Language"
                        value={programmingLanguage}
                        onChange={(e) => setProgrammingLanguage(e.target.value)}
                        fullWidth
                      >
                        {languages.map((lang) => (
                          <MenuItem key={lang} value={lang.toLowerCase()}>
                            {lang}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>

                    {/* Complexity Level */}
                    <Grid item xs={12} md={6}>
                      <Box>
                        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                          Complexity Level
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {complexityLevels.map((level) => {
                            const isSelected = complexity === level.value;
                            return (
                              <Tooltip 
                                key={level.value}
                                title={
                                  level.value === 'beginner'
                                    ? 'Great for simple scripts and students getting started.'
                                    : level.value === 'medium'
                                      ? 'Balanced difficulty with moderate abstractions and best practices.'
                                      : 'Enterprise-grade solutions with optimizations and custom patterns.'
                                }
                                enterTouchDelay={0}
                              >
                                <Chip
                                  component="button"
                                  type="button"
                                  label={level.label}
                                  onClick={() => setComplexity(level.value)}
                                  role="button"
                                  aria-pressed={isSelected}
                                  variant={isSelected ? 'filled' : 'outlined'}
                                  sx={(theme) => {
                                    const paletteColor = theme.palette[level.color] || theme.palette.primary;
                                    const selectedBg = alpha(
                                      paletteColor.main,
                                      theme.palette.mode === 'dark' ? 0.55 : 0.25
                                    );
                                    const hoverBg = alpha(
                                      paletteColor.main,
                                      theme.palette.mode === 'dark' ? 0.75 : 0.4
                                    );
                                    return {
                                      fontWeight: 600,
                                      cursor: 'pointer',
                                      borderWidth: 2,
                                      borderColor: isSelected ? paletteColor.main : theme.palette.divider,
                                      bgcolor: isSelected ? selectedBg : theme.palette.background.paper,
                                      color: isSelected
                                        ? theme.palette.getContrastText(paletteColor.main)
                                        : theme.palette.text.primary,
                                      transition: 'background-color 0.2s, color 0.2s, border-color 0.2s',
                                      '&:hover': {
                                        bgcolor: isSelected ? hoverBg : theme.palette.action.hover,
                                        borderColor: paletteColor.main
                                      },
                                      '&:focus-visible': {
                                        outline: `2px solid ${paletteColor.main}`
                                      }
                                    };
                                  }}
                                />
                              </Tooltip>
                            );
                          })}
                        </Stack>
                      </Box>
                    </Grid>
                  </Grid>

                  {/* Additional Options */}
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
                      Additional Options
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                      <Chip 
                        label="Include Comments" 
                        size="medium"
                        variant={includeComments ? 'filled' : 'outlined'}
                        color={includeComments ? 'primary' : 'default'}
                        onClick={() => setIncludeComments(!includeComments)}
                        component="button"
                        type="button"
                        role="button"
                        aria-pressed={includeComments}
                        sx={(theme) => ({
                          cursor: 'pointer',
                          transition: 'background-color 0.2s, color 0.2s, border-color 0.2s',
                          borderColor: includeComments ? theme.palette.primary.main : theme.palette.divider,
                          bgcolor: includeComments
                            ? theme.palette.mode === 'dark'
                              ? theme.palette.primary.dark
                              : theme.palette.primary.light
                            : 'transparent',
                          color: includeComments
                            ? theme.palette.primary.contrastText
                            : theme.palette.text.primary,
                          '&:hover': {
                            bgcolor: includeComments ? theme.palette.primary.main : theme.palette.action.hover
                          },
                          '&:focus-visible': {
                            outline: `2px solid ${theme.palette.primary.main}`
                          }
                        })}
                      />
                      <Chip 
                        label="Follow Best Practices" 
                        size="medium"
                        variant={followBestPractices ? 'filled' : 'outlined'}
                        color={followBestPractices ? 'primary' : 'default'}
                        onClick={() => setFollowBestPractices(!followBestPractices)}
                        component="button"
                        type="button"
                        role="button"
                        aria-pressed={followBestPractices}
                        sx={(theme) => ({
                          cursor: 'pointer',
                          transition: 'background-color 0.2s, color 0.2s, border-color 0.2s',
                          borderColor: followBestPractices ? theme.palette.primary.main : theme.palette.divider,
                          bgcolor: followBestPractices
                            ? theme.palette.mode === 'dark'
                              ? theme.palette.primary.dark
                              : theme.palette.primary.light
                            : 'transparent',
                          color: followBestPractices
                            ? theme.palette.primary.contrastText
                            : theme.palette.text.primary,
                          '&:hover': {
                            bgcolor: followBestPractices ? theme.palette.primary.main : theme.palette.action.hover
                          },
                          '&:focus-visible': {
                            outline: `2px solid ${theme.palette.primary.main}`
                          }
                        })}
                      />
                      <Chip 
                        label="Add Error Handling" 
                        size="medium"
                        variant={addErrorHandling ? 'filled' : 'outlined'}
                        color={addErrorHandling ? 'primary' : 'default'}
                        onClick={() => setAddErrorHandling(!addErrorHandling)}
                        component="button"
                        type="button"
                        role="button"
                        aria-pressed={addErrorHandling}
                        sx={(theme) => ({
                          cursor: 'pointer',
                          transition: 'background-color 0.2s, color 0.2s, border-color 0.2s',
                          borderColor: addErrorHandling ? theme.palette.primary.main : theme.palette.divider,
                          bgcolor: addErrorHandling
                            ? theme.palette.mode === 'dark'
                              ? theme.palette.primary.dark
                              : theme.palette.primary.light
                            : 'transparent',
                          color: addErrorHandling
                            ? theme.palette.primary.contrastText
                            : theme.palette.text.primary,
                          '&:hover': {
                            bgcolor: addErrorHandling ? theme.palette.primary.main : theme.palette.action.hover
                          },
                          '&:focus-visible': {
                            outline: `2px solid ${theme.palette.primary.main}`
                          }
                        })}
                      />
                    </Stack>
                  </Box>
                </Stack>
              </CardContent>
              
              <Divider />

              <CardActions 
                sx={{ 
                  p: 2, 
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 2
                }}
              >
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={handleReset}
                  disabled={generating}
                >
                  Reset
                </Button>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: { xs: 'flex-start', sm: 'flex-end' }, flex: 1 }}>
                  <Tooltip 
                    title={isGenerateDisabled ? generateDisabledReason : ''}
                    placement="top"
                    disableHoverListener={!isGenerateDisabled}
                  >
                    <Box component="span" sx={{ width: '100%', display: 'inline-flex', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}>
                      <Button
                        variant="contained"
                        size="large"
                        startIcon={generating ? <CircularProgress size={20} color="inherit" /> : <AutoAwesomeIcon />}
                        onClick={handleGenerate}
                        disabled={isGenerateDisabled}
                        aria-disabled={isGenerateDisabled}
                        sx={(theme) => ({
                          minWidth: 200,
                          bgcolor: theme.palette.primary.main,
                          color: theme.palette.primary.contrastText,
                          boxShadow: 'none',
                          '&:hover': {
                            bgcolor: theme.palette.primary.dark
                          },
                          '&.Mui-disabled': {
                            color: theme.palette.text.primary,
                            bgcolor: alpha(theme.palette.text.primary, 0.08),
                            border: `1px solid ${theme.palette.divider}`,
                            opacity: 1
                          }
                        })}
                      >
                        {generating ? 'Generating Code...' : 'Generate Code'}
                      </Button>
                    </Box>
                  </Tooltip>
                  {isGenerateDisabled && generateDisabledReason && (
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, textAlign: { xs: 'left', sm: 'right' } }}>
                      {generateDisabledReason}
                    </Typography>
                  )}
                </Box>
              </CardActions>
            </Card>
          </Grid>
          <Grid item xs={12} lg={5}>
            <Card
              elevation={0}
              sx={(theme) => ({
                border: 1,
                borderColor: 'divider',
                height: '100%',
                bgcolor: theme.palette.mode === 'dark' ? 'background.paper' : 'grey.50'
              })}
            >
              <CardContent sx={{ height: '100%' }}>
                <Stack height="100%" alignItems="center" justifyContent="center" spacing={2} textAlign="center">
                  <CodeIcon color="primary" sx={{ fontSize: 56 }} />
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      Output Preview
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Generated code will appear here after you run the AI generator.
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      This panel stays empty until code is ready.
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );

  if (embedded) {
    return content;
  }

  return (
    <AppTheme>
      <Box sx={{ display: 'flex', minHeight: '100vh' }}>
        <CssBaseline />
        <AppBar 
          position="fixed" 
          color="default"
          sx={{ 
            bgcolor: 'background.paper',
            borderBottom: 1,
            borderColor: 'divider',
            color: 'text.primary'
          }}
          elevation={0}
        >
          <Toolbar>
            <IconButton 
              edge="start" 
              color="inherit" 
              onClick={() => navigate('/dashboard')}
              sx={{ mr: 2 }}
            >
              <ArrowBackIcon />
            </IconButton>
            <AutoAwesomeIcon sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6" noWrap sx={{ flexGrow: 1, fontWeight: 600 }}>
              AI Artifact Generator
            </Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>
        
        <Box 
          component="main" 
          sx={{ 
            flexGrow: 1, 
            bgcolor: 'background.default',
            minHeight: '100vh',
            pt: 3,
            pb: 6,
            px: 3
          }}
        >
          <Toolbar />
          {content}
        </Box>
      </Box>
    </AppTheme>
  );
};

export default AIArtifactGenerator;
