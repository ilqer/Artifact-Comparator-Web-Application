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
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import AddIcon from '@mui/icons-material/Add';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PeopleIcon from '@mui/icons-material/People';
import FolderIcon from '@mui/icons-material/Folder';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import BarChartIcon from '@mui/icons-material/BarChart';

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
            <Typography variant="h6" noWrap sx={{ flexGrow: 1, fontWeight: 600 }}>
              Researcher Dashboard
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
          <Container maxWidth="xl">
            {/* Welcome Section */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                Welcome back, {user?.name || 'Researcher'}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Here's what's happening with your research studies today
              </Typography>
            </Box>

            {/* Statistics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card 
                  elevation={0}
                  sx={{ 
                    height: '100%',
                    border: 1,
                    borderColor: 'divider',
                    transition: 'all 0.3s',
                    '&:hover': {
                      boxShadow: 4,
                      transform: 'translateY(-4px)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box 
                        sx={{ 
                          p: 1.5, 
                          borderRadius: 2, 
                          bgcolor: 'primary.50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <FolderIcon sx={{ fontSize: 28, color: 'primary.main' }} />
                      </Box>
                      <Chip 
                        label="+2 this week" 
                        size="small" 
                        color="primary" 
                        variant="outlined"
                      />
                    </Stack>
                    <Typography variant="h3" fontWeight={700} mb={0.5}>
                      {stats.totalStudies}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      Total Studies
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <Card 
                  elevation={0}
                  sx={{ 
                    height: '100%',
                    border: 1,
                    borderColor: 'divider',
                    transition: 'all 0.3s',
                    '&:hover': {
                      boxShadow: 4,
                      transform: 'translateY(-4px)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box 
                        sx={{ 
                          p: 1.5, 
                          borderRadius: 2, 
                          bgcolor: 'success.50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <AssessmentIcon sx={{ fontSize: 28, color: 'success.main' }} />
                      </Box>
                      <TrendingUpIcon sx={{ color: 'success.main', fontSize: 20 }} />
                    </Stack>
                    <Typography variant="h3" fontWeight={700} mb={0.5}>
                      {stats.activeStudies}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      Active Studies
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <Card 
                  elevation={0}
                  sx={{ 
                    height: '100%',
                    border: 1,
                    borderColor: 'divider',
                    transition: 'all 0.3s',
                    '&:hover': {
                      boxShadow: 4,
                      transform: 'translateY(-4px)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box 
                        sx={{ 
                          p: 1.5, 
                          borderRadius: 2, 
                          bgcolor: 'info.50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <PeopleIcon sx={{ fontSize: 28, color: 'info.main' }} />
                      </Box>
                      <Chip 
                        label="+12 this month" 
                        size="small" 
                        color="info" 
                        variant="outlined"
                      />
                    </Stack>
                    <Typography variant="h3" fontWeight={700} mb={0.5}>
                      {stats.totalParticipants}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      Total Participants
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <Card 
                  elevation={0}
                  sx={{ 
                    height: '100%',
                    border: 1,
                    borderColor: 'divider',
                    transition: 'all 0.3s',
                    '&:hover': {
                      boxShadow: 4,
                      transform: 'translateY(-4px)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box 
                        sx={{ 
                          p: 1.5, 
                          borderRadius: 2, 
                          bgcolor: 'warning.50',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <FolderIcon sx={{ fontSize: 28, color: 'warning.main' }} />
                      </Box>
                      <BarChartIcon sx={{ color: 'warning.main', fontSize: 20 }} />
                    </Stack>
                    <Typography variant="h3" fontWeight={700} mb={0.5}>
                      {stats.totalArtifacts}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      Total Artifacts
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Quick Actions */}
            <Card 
              elevation={0}
              sx={{ 
                mb: 4,
                border: 1,
                borderColor: 'divider'
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Quick Actions
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                  <Button 
                    variant="contained" 
                    size="large"
                    startIcon={<AddIcon />} 
                    onClick={() => navigate('/researcher/create-study')}
                    sx={{ 
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 3
                    }}
                  >
                    Create New Study
                  </Button>
                  <Button 
                    variant="outlined" 
                    size="large"
                    onClick={() => navigate('/researcher/artifacts')}
                    sx={{ 
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600
                    }}
                  >
                    Manage Artifacts
                  </Button>
                  <Button 
                    variant="outlined" 
                    size="large"
                    onClick={() => navigate('/researcher/participants')}
                    sx={{ 
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600
                    }}
                  >
                    Manage Participants
                  </Button>
                  <Button 
                    variant="outlined" 
                    size="large"
                    onClick={() => navigate('/researcher/ai-generator')}
                    sx={{ 
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 600
                    }}
                  >
                    AI Artifact Generator
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Active Studies */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                Active Studies
              </Typography>
            </Box>
            <Grid container spacing={3}>
              {activeStudies.map((study) => (
                <Grid item xs={12} md={6} lg={4} key={study.id}>
                  <Card 
                    elevation={0}
                    sx={{ 
                      height: '100%',
                      border: 1,
                      borderColor: 'divider',
                      transition: 'all 0.3s',
                      '&:hover': {
                        boxShadow: 4,
                        transform: 'translateY(-4px)'
                      }
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Typography variant="h6" gutterBottom fontWeight={600}>
                        {study.name}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ my: 2 }}>
                        <Chip 
                          label={study.status} 
                          color="success" 
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />
                        <Chip 
                          label={`${study.completion}%`} 
                          variant="outlined" 
                          size="small"
                        />
                      </Stack>
                      
                      {/* Progress Bar */}
                      <Box sx={{ mb: 2 }}>
                        <Stack direction="row" justifyContent="space-between" mb={0.5}>
                          <Typography variant="caption" color="text.secondary" fontWeight={500}>
                            Progress
                          </Typography>
                          <Typography variant="caption" color="text.secondary" fontWeight={600}>
                            {study.completion}%
                          </Typography>
                        </Stack>
                        <LinearProgress 
                          variant="determinate" 
                          value={study.completion} 
                          sx={{ 
                            height: 6, 
                            borderRadius: 3,
                            bgcolor: 'action.hover'
                          }}
                        />
                      </Box>

                      <Divider sx={{ my: 2 }} />
                      
                      <Grid container spacing={2}>
                        <Grid item xs={6}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <PeopleIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Box>
                              <Typography variant="caption" display="block" color="text.secondary">
                                Participants
                              </Typography>
                              <Typography variant="body2" fontWeight={600}>
                                {study.participants}
                              </Typography>
                            </Box>
                          </Stack>
                        </Grid>
                        <Grid item xs={6}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <FolderIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Box>
                              <Typography variant="caption" display="block" color="text.secondary">
                                Artifacts
                              </Typography>
                              <Typography variant="body2" fontWeight={600}>
                                {study.artifacts}
                              </Typography>
                            </Box>
                          </Stack>
                        </Grid>
                      </Grid>
                    </CardContent>
                    <Divider />
                    <CardActions sx={{ p: 2, justifyContent: 'space-between' }}>
                      <Button 
                        size="small" 
                        startIcon={<VisibilityIcon />}
                        onClick={() => navigate(`/researcher/study/${study.id}`)}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        View
                      </Button>
                      <Button 
                        size="small"
                        startIcon={<EditIcon />}
                        onClick={() => navigate(`/researcher/study/${study.id}/edit`)}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Edit
                      </Button>
                      <Button 
                        size="small"
                        startIcon={<BarChartIcon />}
                        onClick={() => navigate(`/researcher/study/${study.id}/results`)}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Results
                      </Button>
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
