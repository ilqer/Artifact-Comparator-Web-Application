import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppTheme from '../../shared-theme/AppTheme';
import ColorModeSelect from '../../shared-theme/ColorModeSelect';
import { AppBar, Toolbar, CssBaseline, Box, Typography, Container, Paper, Button, Stack, Chip, Divider, List, ListItem, ListItemText, IconButton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LaunchIcon from '@mui/icons-material/Launch';

const StudyPreview = () => {
  const { studyId } = useParams();
  const navigate = useNavigate();

  const studyData = {
    name: 'Code Quality Comparison Study',
    description: 'Comparing AI-generated vs human-written code quality metrics',
    comparisonType: 'Side-by-Side',
    blindedMode: true,
    artifacts: 32,
    participants: 15,
    criteria: ['Readability', 'Correctness', 'Maintainability'],
    deadline: '2025-12-31',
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
            <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>Study Preview</Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
          <Toolbar />
          <Container maxWidth="md">
            <Paper sx={{ p: 3 }}>
              <Typography variant="h4" gutterBottom>{studyData.name}</Typography>
              <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                <Chip label="Draft" color="warning" size="small" />
                {studyData.blindedMode && <Chip label="Blinded" color="info" size="small" />}
              </Stack>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="body1" paragraph>{studyData.description}</Typography>
              
              <List>
                <ListItem><ListItemText primary="Comparison Type" secondary={studyData.comparisonType} /></ListItem>
                <ListItem><ListItemText primary="Total Artifacts" secondary={studyData.artifacts} /></ListItem>
                <ListItem><ListItemText primary="Expected Participants" secondary={studyData.participants} /></ListItem>
                <ListItem><ListItemText primary="Deadline" secondary={studyData.deadline} /></ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Evaluation Criteria" 
                    secondary={studyData.criteria.join(', ')} 
                  />
                </ListItem>
              </List>
              
              <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
                <Button variant="contained" startIcon={<LaunchIcon />} onClick={() => alert('Study launched!')}>
                  Launch Study
                </Button>
                <Button variant="outlined" onClick={() => navigate(`/researcher/study/${studyId}/edit`)}>
                  Edit Study
                </Button>
                <Button variant="text" onClick={() => navigate(-1)}>Cancel</Button>
              </Stack>
            </Paper>
          </Container>
        </Box>
      </Box>
    </AppTheme>
  );
};

export default StudyPreview;