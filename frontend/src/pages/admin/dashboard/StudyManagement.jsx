import React, { useState } from 'react';
import { Container, Box, Typography, Card, CardContent, Button, Chip, TextField, MenuItem, Grid, Stack, LinearProgress, Divider } from '@mui/material';
import { Search, Add, Visibility, Edit, Download, PlayArrow, Pause, CheckCircle } from '@mui/icons-material';

const StudyManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const studies = [
    { id: 1, title: 'Code Quality Assessment: LLM vs Human', description: 'Comparing code quality between LLM-generated and human-written code', status: 'ACTIVE', blindedEvaluation: true, researcher: 'Dr. Emily Brown', startDate: '2025-01-01', endDate: '2025-03-01', participants: 45, totalParticipants: 50, completedTasks: 320, totalTasks: 500, artifacts: 100, completionRate: 64, flaggedEvaluations: 3 },
    { id: 2, title: 'UML Diagram Readability Study', description: 'Evaluating the readability and clarity of UML diagrams', status: 'ACTIVE', blindedEvaluation: false, researcher: 'Dr. John Doe', startDate: '2024-12-15', endDate: '2025-02-15', participants: 32, totalParticipants: 40, completedTasks: 280, totalTasks: 400, artifacts: 80, completionRate: 70, flaggedEvaluations: 1 },
    { id: 3, title: 'Test Case Effectiveness Analysis', description: 'Comparing AI-generated test cases with manually written ones', status: 'DRAFT', blindedEvaluation: true, researcher: 'Dr. Sarah Johnson', startDate: '2025-02-01', endDate: '2025-04-01', participants: 0, totalParticipants: 60, completedTasks: 0, totalTasks: 600, artifacts: 120, completionRate: 0, flaggedEvaluations: 0 },
    { id: 4, title: 'Bug Report Analysis Study', description: 'Evaluating bug report quality and fixing approaches', status: 'COMPLETED', blindedEvaluation: true, researcher: 'Dr. John Doe', startDate: '2024-09-01', endDate: '2024-12-01', participants: 55, totalParticipants: 55, completedTasks: 550, totalTasks: 550, artifacts: 110, completionRate: 100, flaggedEvaluations: 2 },
  ];

  const getStatusBadgeColor = (status) => {
    const colors = { ACTIVE: 'success', DRAFT: 'default', PAUSED: 'warning', COMPLETED: 'primary', ARCHIVED: 'secondary' };
    return colors[status] || 'default';
  };

  const studiesByStatus = {
    active: studies.filter(s => s.status === 'ACTIVE').length,
    draft: studies.filter(s => s.status === 'DRAFT').length,
    paused: studies.filter(s => s.status === 'PAUSED').length,
    completed: studies.filter(s => s.status === 'COMPLETED').length,
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Study Management</Typography>
            <Typography variant="body1" color="text.secondary">Oversee and manage all research studies</Typography>
          </Box>
          <Button variant="contained" startIcon={<Add />}>Create New Study</Button>
        </Stack>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Active Studies', value: studiesByStatus.active, icon: PlayArrow, color: 'success' },
          { label: 'Draft Studies', value: studiesByStatus.draft, icon: Edit, color: 'default' },
          { label: 'Paused Studies', value: studiesByStatus.paused, icon: Pause, color: 'warning' },
          { label: 'Completed Studies', value: studiesByStatus.completed, icon: CheckCircle, color: 'primary' },
        ].map((stat, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${stat.color}.50` }}>
                    <stat.icon sx={{ fontSize: 24, color: `${stat.color}.main` }} />
                  </Box>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>{stat.value}</Typography>
                    <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card elevation={0} sx={{ mb: 3, border: 1, borderColor: 'divider' }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" spacing={2}>
            <TextField
              placeholder="Search studies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} /> }}
              sx={{ flex: 1 }}
            />
            <TextField select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} sx={{ minWidth: 150 }}>
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="ACTIVE">Active</MenuItem>
              <MenuItem value="DRAFT">Draft</MenuItem>
              <MenuItem value="PAUSED">Paused</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
            </TextField>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {studies.map((study) => (
          <Grid item xs={12} md={6} lg={4} key={study.id}>
            <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom fontWeight={600}>{study.title}</Typography>
                <Stack direction="row" spacing={1} sx={{ my: 2 }}>
                  <Chip label={study.status} color={getStatusBadgeColor(study.status)} size="small" sx={{ fontWeight: 600 }} />
                  <Chip label={`${study.completionRate}%`} variant="outlined" size="small" />
                </Stack>
                <Box sx={{ mb: 2 }}>
                  <Stack direction="row" justifyContent="space-between" mb={0.5}>
                    <Typography variant="caption" color="text.secondary" fontWeight={500}>Progress</Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>{study.completionRate}%</Typography>
                  </Stack>
                  <LinearProgress variant="determinate" value={study.completionRate} sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover' }} />
                </Box>
                <Divider sx={{ my: 2 }} />
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box>
                        <Typography variant="caption" display="block" color="text.secondary">Participants</Typography>
                        <Typography variant="body2" fontWeight={600}>{study.participants}/{study.totalParticipants}</Typography>
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item xs={6}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box>
                        <Typography variant="caption" display="block" color="text.secondary">Artifacts</Typography>
                        <Typography variant="body2" fontWeight={600}>{study.artifacts}</Typography>
                      </Box>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
              <Divider />
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between' }}>
                <Button size="small" startIcon={<Visibility />} sx={{ textTransform: 'none', fontWeight: 600 }}>View</Button>
                <Button size="small" startIcon={<Edit />} sx={{ textTransform: 'none', fontWeight: 600 }}>Edit</Button>
                <Button size="small" startIcon={<Download />} sx={{ textTransform: 'none', fontWeight: 600 }}>Export</Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default StudyManagement;
