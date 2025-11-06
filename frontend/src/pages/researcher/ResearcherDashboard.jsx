import React from 'react';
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
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import AddIcon from '@mui/icons-material/Add';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PeopleIcon from '@mui/icons-material/People';
import FolderIcon from '@mui/icons-material/Folder';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const ResearcherDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Dummy data for active studies
  const activeStudies = [
    { id: 1, name: 'Code Quality Comparison Study', participants: 15, artifacts: 32, status: 'Active', completion: 65 },
    { id: 2, name: 'AI vs Human Documentation', participants: 8, artifacts: 24, status: 'Active', completion: 42 },
    { id: 3, name: 'Test Case Evaluation', participants: 20, artifacts: 48, status: 'Active', completion: 88 },
  ];

  const stats = {
    totalStudies: 5,
    activeStudies: 3,
    totalParticipants: 43,
    totalArtifacts: 156,
  };

  return (
    <AppTheme>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="fixed" color="default" elevation={0}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={() => navigate('/dashboard')} sx={{ mr: 1 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
              Researcher Dashboard
            </Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
          <Toolbar />
          <Container maxWidth="lg">
            {/* Statistics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <FolderIcon color="primary" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.totalStudies}</Typography>
                  <Typography variant="body2" color="text.secondary">Total Studies</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <AssessmentIcon color="success" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.activeStudies}</Typography>
                  <Typography variant="body2" color="text.secondary">Active Studies</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <PeopleIcon color="info" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.totalParticipants}</Typography>
                  <Typography variant="body2" color="text.secondary">Total Participants</Typography>
                </Paper>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <FolderIcon color="warning" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">{stats.totalArtifacts}</Typography>
                  <Typography variant="body2" color="text.secondary">Total Artifacts</Typography>
                </Paper>
              </Grid>
            </Grid>

            {/* Quick Actions */}
            <Paper sx={{ p: 2, mb: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>Quick Actions</Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/researcher/create-study')}>
                  Create New Study
                </Button>
                <Button variant="outlined" onClick={() => navigate('/researcher/artifacts')}>
                  Manage Artifacts
                </Button>
                <Button variant="outlined" onClick={() => navigate('/researcher/participants')}>
                  Manage Participants
                </Button>
                <Button variant="outlined" onClick={() => navigate('/researcher/ai-generator')}>
                  AI Artifact Generator
                </Button>
              </Box>
            </Paper>

            {/* Active Studies */}
            <Typography variant="h5" sx={{ mb: 2 }}>Active Studies</Typography>
            <Grid container spacing={3}>
              {activeStudies.map((study) => (
                <Grid item xs={12} md={6} lg={4} key={study.id}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>{study.name}</Typography>
                      <Box sx={{ my: 2 }}>
                        <Chip label={study.status} color="success" size="small" sx={{ mr: 1 }} />
                        <Chip label={`${study.completion}% Complete`} variant="outlined" size="small" />
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        Participants: {study.participants}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Artifacts: {study.artifacts}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button size="small" onClick={() => navigate(`/researcher/study/${study.id}`)}>View Details</Button>
                      <Button size="small" onClick={() => navigate(`/researcher/study/${study.id}/edit`)}>Edit</Button>
                      <Button size="small" onClick={() => navigate(`/researcher/study/${study.id}/results`)}>Results</Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>
      </Box>
    </AppTheme>
  );
};

export default ResearcherDashboard;
