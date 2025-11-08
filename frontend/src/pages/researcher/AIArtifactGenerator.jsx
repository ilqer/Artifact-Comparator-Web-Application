import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CodeIcon from '@mui/icons-material/Code';
import DescriptionIcon from '@mui/icons-material/Description';
import SettingsIcon from '@mui/icons-material/Settings';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import SaveIcon from '@mui/icons-material/Save';
import RefreshIcon from '@mui/icons-material/Refresh';

const AIArtifactGenerator = ({ embedded = false }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [artifactType, setArtifactType] = useState('code');
  const [programmingLanguage, setProgrammingLanguage] = useState('java');
  const [complexity, setComplexity] = useState('medium');
  const [description, setDescription] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [includeComments, setIncludeComments] = useState(false);
  const [followBestPractices, setFollowBestPractices] = useState(false);
  const [addErrorHandling, setAddErrorHandling] = useState(false);

  const artifactTypes = [
    { value: 'code', label: 'Code Snippet', icon: <CodeIcon /> },
    { value: 'documentation', label: 'Documentation', icon: <DescriptionIcon /> },
    { value: 'algorithm', label: 'Algorithm', icon: <SettingsIcon /> },
  ];

  const languages = [
    'Java', 'Python', 'JavaScript', 'C++', 'C#', 'Go', 'Rust', 'TypeScript'
  ];

  const complexityLevels = [
    { value: 'beginner', label: 'Beginner', color: 'success' },
    { value: 'medium', label: 'Medium', color: 'warning' },
    { value: 'advanced', label: 'Advanced', color: 'error' },
  ];

  const handleGenerate = () => {
    setGenerating(true);
    // Simulate AI generation
    setTimeout(() => {
      setGeneratedContent(`// Generated ${artifactType} in ${programmingLanguage}
// Complexity: ${complexity}
// Description: ${description || 'Sample artifact'}

public class GeneratedArtifact {
    public static void main(String[] args) {
        // AI-generated code will appear here
        System.out.println("This is a sample generated artifact");
        // More sophisticated implementation based on user input
    }
}`);
      setGenerating(false);
    }, 2000);
  };

  const handleSave = () => {
    alert('Artifact saved successfully! (Demo)');
  };

  const handleReset = () => {
    setDescription('');
    setGeneratedContent('');
    setArtifactType('code');
    setProgrammingLanguage('java');
    setComplexity('medium');
    setIncludeComments(false);
    setFollowBestPractices(false);
    setAddErrorHandling(false);
  };

  const content = (
    <Container maxWidth="xl" sx={embedded ? { py: 3 } : undefined}>
            {/* Header Section */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                AI-Powered Artifact Generator
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Generate high-quality code artifacts, documentation, and algorithms using advanced AI technology
              </Typography>
            </Box>

            <Grid container spacing={3}>
              {/* Configuration Panel */}
              <Grid item xs={12} md={5}>
                <Card 
                  elevation={0}
                  sx={{ 
                    height: '100%',
                    border: 1,
                    borderColor: 'divider'
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                      Generation Settings
                    </Typography>

                    <Stack spacing={3}>
                      {/* Artifact Type */}
                      <TextField
                        select
                        label="Artifact Type"
                        value={artifactType}
                        onChange={(e) => setArtifactType(e.target.value)}
                        fullWidth
                        InputLabelProps={{ shrink: true }}
                      >
                        {artifactTypes.map((type) => (
                          <MenuItem key={type.value} value={type.value}>
                            <Stack direction="row" spacing={1} alignItems="center">
                              {type.icon}
                              <span>{type.label}</span>
                            </Stack>
                          </MenuItem>
                        ))}
                      </TextField>

                      {/* Programming Language */}
                      <TextField
                        select
                        label="Programming Language"
                        value={programmingLanguage}
                        onChange={(e) => setProgrammingLanguage(e.target.value)}
                        fullWidth
                        disabled={artifactType === 'documentation'}
                        InputLabelProps={{ shrink: true }}
                      >
                        {languages.map((lang) => (
                          <MenuItem key={lang} value={lang.toLowerCase()}>
                            {lang}
                          </MenuItem>
                        ))}
                      </TextField>

                      {/* Complexity Level */}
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
                              sx={{ fontWeight: 600 }}
                            />
                          ))}
                        </Stack>
                      </Box>

                      <Divider />

                      {/* Description */}
                      <TextField
                        label="Artifact Description"
                        placeholder="Describe what you want to generate..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        fullWidth
                        variant="outlined"
                        helperText="e.g., 'A binary search algorithm' or 'A REST API endpoint for user authentication'"
                        InputLabelProps={{ shrink: true }}
                      />

                      {/* Additional Parameters */}
                      <Card variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                        <CardContent sx={{ p: 2 }}>
                          <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 600 }}>
                            Additional Options
                          </Typography>
                          <Stack spacing={1}>
                            <Chip 
                              label="Include Comments" 
                              size="small" 
                              variant={includeComments ? 'filled' : 'outlined'}
                              color={includeComments ? 'primary' : 'default'}
                              onClick={() => setIncludeComments(!includeComments)}
                              sx={{ cursor: 'pointer' }}
                            />
                            <Chip 
                              label="Follow Best Practices" 
                              size="small" 
                              variant={followBestPractices ? 'filled' : 'outlined'}
                              color={followBestPractices ? 'primary' : 'default'}
                              onClick={() => setFollowBestPractices(!followBestPractices)}
                              sx={{ cursor: 'pointer' }}
                            />
                            <Chip 
                              label="Add Error Handling" 
                              size="small" 
                              variant={addErrorHandling ? 'filled' : 'outlined'}
                              color={addErrorHandling ? 'primary' : 'default'}
                              onClick={() => setAddErrorHandling(!addErrorHandling)}
                              sx={{ cursor: 'pointer' }}
                            />
                          </Stack>
                        </CardContent>
                      </Card>
                    </Stack>
                  </CardContent>
                  
                  <Divider />
                  
                  <CardActions sx={{ p: 2, justifyContent: 'space-between' }}>
                    <Button
                      variant="outlined"
                      startIcon={<RefreshIcon />}
                      onClick={handleReset}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      Reset
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<PlayArrowIcon />}
                      onClick={handleGenerate}
                      disabled={generating || !description}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                    >
                      {generating ? 'Generating...' : 'Generate'}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              {/* Output Panel */}
              <Grid item xs={12} md={7}>
                <Card 
                  elevation={0}
                  sx={{ 
                    border: 1,
                    borderColor: 'divider'
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Generated Artifact
                      </Typography>
                      {generatedContent && (
                        <Stack direction="row" spacing={1}>
                          <Chip 
                            label={programmingLanguage.toUpperCase()} 
                            size="small" 
                            color="primary" 
                            variant="outlined"
                          />
                          <Chip 
                            label={complexity.toUpperCase()} 
                            size="small" 
                            color="warning" 
                            variant="outlined"
                          />
                        </Stack>
                      )}
                    </Stack>

                    {generating && (
                      <Box sx={{ mb: 2 }}>
                        <LinearProgress />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                          AI is generating your artifact...
                        </Typography>
                      </Box>
                    )}

                    <Box 
                      sx={{ 
                        minHeight: 400,
                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'grey.900' : 'grey.50',
                        borderRadius: 1,
                        p: 2,
                        fontFamily: 'monospace',
                        fontSize: '0.875rem',
                        overflowX: 'auto',
                        border: 1,
                        borderColor: 'divider',
                        color: (theme) => theme.palette.mode === 'dark' ? 'grey.100' : 'grey.900',
                        '& pre': {
                          margin: 0,
                          whiteSpace: 'pre-wrap',
                          wordWrap: 'break-word'
                        }
                      }}
                    >
                      {generatedContent ? (
                        <pre>{generatedContent}</pre>
                      ) : (
                        <Box 
                          sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            height: 400,
                            flexDirection: 'column',
                            color: 'text.secondary'
                          }}
                        >
                          <AutoAwesomeIcon sx={{ fontSize: 48, mb: 2, opacity: 0.3 }} />
                          <Typography variant="body2">
                            Generated artifact will appear here
                          </Typography>
                          <Typography variant="caption">
                            Configure settings and click "Generate" to start
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {generatedContent && (
                      <Box sx={{ mt: 3 }}>
                        <Alert severity="success" sx={{ mb: 2 }}>
                          Artifact generated successfully! Review and save to your study.
                        </Alert>
                        
                        <Stack direction="row" spacing={2}>
                          <Button
                            variant="contained"
                            startIcon={<SaveIcon />}
                            onClick={handleSave}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                          >
                            Save to Study
                          </Button>
                          <Button
                            variant="outlined"
                            onClick={handleGenerate}
                            sx={{ textTransform: 'none', fontWeight: 600 }}
                          >
                            Regenerate
                          </Button>
                        </Stack>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Recent Generations - Full Width */}
            <Card 
              elevation={0}
              sx={{ 
                mt: 3,
                border: 1,
                borderColor: 'divider'
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Recent Generations
                </Typography>
                <Grid container spacing={2}>
                  {[
                    { name: 'Binary Search Algorithm', lang: 'Java', date: '2 hours ago' },
                    { name: 'REST API Endpoint', lang: 'Python', date: 'Yesterday' },
                    { name: 'Sorting Implementation', lang: 'C++', date: '2 days ago' },
                  ].map((item, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <Paper 
                        variant="outlined" 
                        sx={{ 
                          p: 2,
                          cursor: 'pointer',
                          height: '100%',
                          '&:hover': { bgcolor: 'action.hover' }
                        }}
                      >
                        <Stack spacing={1}>
                          <Typography variant="body2" fontWeight={600}>
                            {item.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {item.lang} • {item.date}
                          </Typography>
                          <Box sx={{ pt: 1 }}>
                            <Chip label="View" size="small" variant="outlined" />
                          </Box>
                        </Stack>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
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
