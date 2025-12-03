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
          <Alert severity="warning" sx={{ mb: 3 }}>
            Please add your Google Gemini API key in your profile settings to use this feature.
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert 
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
          <Card elevation={0} sx={{ mb: 3, border: 1, borderColor: 'primary.main', bgcolor: 'primary.50' }}>
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center">
                <CircularProgress size={24} />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body1" fontWeight={600} color="primary">
                    AI is generating your code...
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    This may take a few moments
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        )}

        <Grid container spacing={3}>
          {/* Configuration Panel */}
          <Grid item xs={12}>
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
                        <Stack direction="row" spacing={1}>
                          {complexityLevels.map((level) => (
                            <Chip
                              key={level.value}
                              label={level.label}
                              color={complexity === level.value ? level.color : 'default'}
                              onClick={() => setComplexity(level.value)}
                              variant={complexity === level.value ? 'filled' : 'outlined'}
                              sx={{ fontWeight: 600, cursor: 'pointer' }}
                            />
                          ))}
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
                        sx={{ cursor: 'pointer' }}
                      />
                      <Chip 
                        label="Follow Best Practices" 
                        size="medium"
                        variant={followBestPractices ? 'filled' : 'outlined'}
                        color={followBestPractices ? 'primary' : 'default'}
                        onClick={() => setFollowBestPractices(!followBestPractices)}
                        sx={{ cursor: 'pointer' }}
                      />
                      <Chip 
                        label="Add Error Handling" 
                        size="medium"
                        variant={addErrorHandling ? 'filled' : 'outlined'}
                        color={addErrorHandling ? 'primary' : 'default'}
                        onClick={() => setAddErrorHandling(!addErrorHandling)}
                        sx={{ cursor: 'pointer' }}
                      />
                    </Stack>
                  </Box>
                </Stack>
              </CardContent>
              
              <Divider />
              
              <CardActions sx={{ p: 2, justifyContent: 'space-between' }}>
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={handleReset}
                  disabled={generating}
                >
                  Reset
                </Button>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={generating ? <CircularProgress size={20} color="inherit" /> : <AutoAwesomeIcon />}
                  onClick={handleGenerate}
                  disabled={generating || !description || !user?.geminiApiKey}
                >
                  {generating ? 'Generating Code...' : 'Generate Code'}
                </Button>
              </CardActions>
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
          sx={{ 
            bgcolor: 'background.paper',
            borderBottom: 1,
            borderColor: 'divider'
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
