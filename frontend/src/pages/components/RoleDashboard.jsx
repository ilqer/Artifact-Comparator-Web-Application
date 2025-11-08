import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Container, Grid, Card, CardContent, CardActions, Button, Chip, Stack, Divider, LinearProgress, Paper, Tabs, Tab } from '@mui/material';
import { Add as AddIcon, Assessment as AssessmentIcon, People as PeopleIcon, Folder as FolderIcon, TrendingUp as TrendingUpIcon, Edit as EditIcon, Visibility as VisibilityIcon, BarChart as BarChartIcon, Dashboard, Settings, People, Assessment, Folder, Assignment, Description, History } from '@mui/icons-material';
import AdminOverview from '../admin/dashboard/AdminOverview';
import UserManagement from '../admin/dashboard/UserManagement';
import ArtifactManagement from '../admin/dashboard/ArtifactManagement';
import SystemSettings from '../admin/dashboard/SystemSettings';
import MonitorStudies from '../admin/MonitorStudies';
import ViewReports from '../admin/ViewReports';
import ReviewerOverview from '../reviewer/dashboard/ReviewerOverview';
import AssignedReviews from '../reviewer/AssignedReviews';
import ReviewHistory from '../reviewer/ReviewHistory';

const ResearcherContent = ({ user }) => {
  const navigate = useNavigate();
  const activeStudies = [
    { id: 1, name: 'Code Quality Comparison Study', participants: 15, artifacts: 32, status: 'Active', completion: 65 },
    { id: 2, name: 'AI vs Human Documentation', participants: 8, artifacts: 24, status: 'Active', completion: 42 },
    { id: 3, name: 'Test Case Evaluation', participants: 20, artifacts: 48, status: 'Active', completion: 88 },
  ];
  const stats = { totalStudies: 5, activeStudies: 3, totalParticipants: 43, totalArtifacts: 156 };

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Welcome back, {user?.fullName || 'Researcher'}</Typography>
        <Typography variant="body1" color="text.secondary">Here's what's happening with your research studies today</Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Total Studies', value: stats.totalStudies, icon: FolderIcon, color: 'primary', badge: '+2 this week' },
          { label: 'Active Studies', value: stats.activeStudies, icon: AssessmentIcon, color: 'success', badge: <TrendingUpIcon sx={{ fontSize: 20 }} /> },
          { label: 'Total Participants', value: stats.totalParticipants, icon: PeopleIcon, color: 'info', badge: '+12 this month' },
          { label: 'Total Artifacts', value: stats.totalArtifacts, icon: FolderIcon, color: 'warning', badge: <BarChartIcon sx={{ fontSize: 20 }} /> }
        ].map((stat, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${stat.color}.50`, display: 'flex' }}>
                    <stat.icon sx={{ fontSize: 28, color: `${stat.color}.main` }} />
                  </Box>
                  {typeof stat.badge === 'string' ? <Chip label={stat.badge} size="small" color={stat.color} variant="outlined" /> : stat.badge}
                </Stack>
                <Typography variant="h3" fontWeight={700} mb={0.5}>{stat.value}</Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>{stat.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card elevation={0} sx={{ mb: 4, border: 1, borderColor: 'divider' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Quick Actions</Typography>
          <Divider sx={{ mb: 2 }} />
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
            <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={() => navigate('/researcher/create-study')} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, px: 3 }}>Create New Study</Button>
            <Button variant="outlined" size="large" onClick={() => navigate('/researcher/ai-generator')} sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}>AI Artifact Generator</Button>
          </Stack>
        </CardContent>
      </Card>

      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>Active Studies</Typography>
      <Grid container spacing={3}>
        {activeStudies.map((study) => (
          <Grid item xs={12} md={6} lg={4} key={study.id}>
            <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom fontWeight={600}>{study.name}</Typography>
                <Stack direction="row" spacing={1} sx={{ my: 2 }}>
                  <Chip label={study.status} color="success" size="small" sx={{ fontWeight: 600 }} />
                  <Chip label={`${study.completion}%`} variant="outlined" size="small" />
                </Stack>
                <Box sx={{ mb: 2 }}>
                  <Stack direction="row" justifyContent="space-between" mb={0.5}>
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>Progress</Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>{study.completion}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={study.completion} sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover' }} />
                </Box>
                <Divider sx={{ my: 2 }} />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <PeopleIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                      <Box>
                        <Typography variant="caption" display="block" color="text.secondary">Participants</Typography>
                        <Typography variant="body2" fontWeight={600}>{study.participants}</Typography>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={6}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <FolderIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                      <Box>
                        <Typography variant="caption" display="block" color="text.secondary">Artifacts</Typography>
                        <Typography variant="body2" fontWeight={600}>{study.artifacts}</Typography>
                      </Box>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
              <Divider />
              <CardActions sx={{ p: 2, justifyContent: 'space-between' }}>
                <Button size="small" startIcon={<VisibilityIcon />} onClick={() => navigate(`/researcher/study/${study.id}`)} sx={{ textTransform: 'none', fontWeight: 600 }}>View</Button>
                <Button size="small" startIcon={<EditIcon />} onClick={() => navigate(`/researcher/study/${study.id}/edit`)} sx={{ textTransform: 'none', fontWeight: 600 }}>Edit</Button>
                <Button size="small" startIcon={<BarChartIcon />} onClick={() => navigate(`/researcher/study/${study.id}/results`)} sx={{ textTransform: 'none', fontWeight: 600 }}>Results</Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

const AdminContent = ({ user }) => {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Container maxWidth="xl">
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
            <Tab icon={<Dashboard />} label="Overview" iconPosition="start" />
            <Tab icon={<People />} label="Users" iconPosition="start" />
            <Tab icon={<Assessment />} label="Studies" iconPosition="start" />
            <Tab icon={<Folder />} label="Artifacts" iconPosition="start" />
            <Tab icon={<Description />} label="Reports" iconPosition="start" />
            <Tab icon={<Settings />} label="Settings" iconPosition="start" />
          </Tabs>
        </Container>
      </Box>
      <Box sx={{ py: 3 }}>
        {activeTab === 0 && <AdminOverview user={user} />}
        {activeTab === 1 && <UserManagement />}
        {activeTab === 2 && <MonitorStudies embedded />}
        {activeTab === 3 && <ArtifactManagement />}
        {activeTab === 4 && <ViewReports embedded />}
        {activeTab === 5 && <SystemSettings />}
      </Box>
    </Box>
  );
};

const ParticipantContent = ({ user }) => {
  const navigate = useNavigate();
  return (
    <Container maxWidth="lg">
      <Paper sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom>My Studies</Typography>
        <Typography variant="body1" paragraph>View your assigned studies and tasks.</Typography>
        <Box sx={{ mt: 3 }}>
          <Button variant="outlined" onClick={() => navigate('/participant/results')}>View Results</Button>
        </Box>
      </Paper>
    </Container>
  );
};

const ReviewerContent = ({ user }) => {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Container maxWidth="xl">
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
            <Tab icon={<Dashboard />} label="Overview" iconPosition="start" />
            <Tab icon={<Assignment />} label="Assigned Reviews" iconPosition="start" />
            <Tab icon={<History />} label="Review History" iconPosition="start" />
          </Tabs>
        </Container>
      </Box>
      <Box sx={{ py: 3 }}>
        {activeTab === 0 && <ReviewerOverview user={user} />}
        {activeTab === 1 && <AssignedReviews embedded />}
        {activeTab === 2 && <ReviewHistory embedded />}
      </Box>
    </Box>
  );
};

const RoleDashboard = ({ user }) => {
  switch (user?.role) {
    case 'RESEARCHER': return <ResearcherContent user={user} />;
    case 'ADMIN': return <AdminContent user={user} />;
    case 'PARTICIPANT': return <ParticipantContent user={user} />;
    case 'REVIEWER': return <ReviewerContent user={user} />;
    default: return <ParticipantContent user={user} />;
  }
};

export default RoleDashboard;
