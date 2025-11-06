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
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AddIcon from '@mui/icons-material/Add';
import CodeIcon from '@mui/icons-material/Code';
import DescriptionIcon from '@mui/icons-material/Description';
import BugReportIcon from '@mui/icons-material/BugReport';

const AssignArtifacts = () => {
  const { studyId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedArtifacts, setSelectedArtifacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const artifacts = [
    { id: 1, name: 'LoginController.java', type: 'Code', source: 'Human', size: '3.2 KB', language: 'Java', icon: CodeIcon },
    { id: 2, name: 'LoginController_AI.java', type: 'Code', source: 'AI', size: '3.5 KB', language: 'Java', icon: CodeIcon },
    { id: 3, name: 'TestCases_Login.java', type: 'Test', source: 'Human', size: '5.1 KB', language: 'Java', icon: BugReportIcon },
    { id: 4, name: 'TestCases_AI.java', type: 'Test', source: 'AI', size: '4.8 KB', language: 'Java', icon: BugReportIcon },
    { id: 5, name: 'UserAuth_Requirements.md', type: 'Documentation', source: 'Human', size: '12 KB', language: 'Markdown', icon: DescriptionIcon },
    { id: 6, name: 'UserAuth_Req_AI.md', type: 'Documentation', source: 'AI', size: '15 KB', language: 'Markdown', icon: DescriptionIcon },
    { id: 7, name: 'DatabaseSchema.sql', type: 'Code', source: 'Human', size: '8 KB', language: 'SQL', icon: CodeIcon },
    { id: 8, name: 'UnitTests_UserService.java', type: 'Test', source: 'Human', size: '6.3 KB', language: 'Java', icon: BugReportIcon },
  ];

  const toggleArtifact = (id) => {
    setSelectedArtifacts(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const filteredArtifacts = artifacts.filter(artifact =>
    artifact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    artifact.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAssign = () => {
    alert(`Assigned ${selectedArtifacts.length} artifact(s) to study!`);
    navigate(-1);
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
              Assign Artifacts to Study
            </Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
          <Toolbar />
          <Container maxWidth="lg">
            {/* Action Bar */}
            <Paper sx={{ p: 2, mb: 3 }}>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <Button
                  variant="contained"
                  startIcon={<CloudUploadIcon />}
                  onClick={() => alert('Upload dialog would open')}
                >
                  Upload Artifacts
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/researcher/ai-generator')}
                >
                  Generate with AI
                </Button>
                <TextField
                  placeholder="Search artifacts..."
                  size="small"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  sx={{ flexGrow: 1, maxWidth: 400 }}
                />
                <Chip 
                  label={`${selectedArtifacts.length} selected`} 
                  color={selectedArtifacts.length > 0 ? 'primary' : 'default'}
                />
              </Box>
            </Paper>

            {/* Artifacts Grid */}
            <Typography variant="h6" gutterBottom>
              Available Artifacts ({filteredArtifacts.length})
            </Typography>

            {filteredArtifacts.length === 0 ? (
              <Paper sx={{ p: 3, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  No artifacts found matching your search.
                </Typography>
              </Paper>
            ) : (
              <Grid container spacing={2} sx={{ mb: 3 }}>
                {filteredArtifacts.map(artifact => {
                  const IconComponent = artifact.icon;
                  return (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={artifact.id}>
                      <Card 
                        variant="outlined"
                        sx={{
                          height: '100%',
                          borderColor: selectedArtifacts.includes(artifact.id) ? 'primary.main' : 'divider',
                          borderWidth: selectedArtifacts.includes(artifact.id) ? 2 : 1,
                        }}
                      >
                        <CardContent>
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                            <Checkbox 
                              checked={selectedArtifacts.includes(artifact.id)}
                              onChange={() => toggleArtifact(artifact.id)}
                            />
                            <Box sx={{ flexGrow: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <IconComponent fontSize="small" color="action" />
                                <Typography variant="subtitle2" noWrap>
                                  {artifact.name}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 1 }}>
                                <Chip label={artifact.type} size="small" variant="outlined" />
                                <Chip 
                                  label={artifact.source} 
                                  color={artifact.source === 'AI' ? 'secondary' : 'default'} 
                                  size="small" 
                                />
                              </Box>
                              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                {artifact.language} • {artifact.size}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                        <CardActions sx={{ justifyContent: 'flex-end', pt: 0 }}>
                          <Button size="small" onClick={() => alert('Preview: ' + artifact.name)}>
                            Preview
                          </Button>
                        </CardActions>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}

            {/* Submit Section */}
            <Paper sx={{ p: 2 }}>
              <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="body2">
                  {selectedArtifacts.length > 0
                    ? `${selectedArtifacts.length} artifact(s) selected for assignment`
                    : 'Select artifacts to assign to this study'}
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button 
                    variant="outlined"
                    onClick={() => navigate(-1)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="contained" 
                    disabled={selectedArtifacts.length === 0}
                    onClick={handleAssign}
                  >
                    Assign to Study
                  </Button>
                </Box>
              </Box>
            </Paper>
          </Container>
        </Box>
      </Box>
    </AppTheme>
  );
};

export default AssignArtifacts;
