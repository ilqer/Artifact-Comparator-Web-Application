import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Container, Grid, Card, CardContent, Button, Chip, Stack, Divider, Paper } from '@mui/material';
import { 
  TrendingUp as TrendingUpIcon, Dashboard as DashboardIcon, 
  People as PeopleIcon, MonitorHeart as MonitorHeartIcon,
  Settings as SettingsIcon, Folder as FolderIcon
} from '@mui/icons-material';
import UserManagement from './UserManagement';
import MonitorStudies from '../MonitorStudies';
import SystemSettings from './SystemSettings';

const AdminOverview = ({ user, initialTab = 0 }) => {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState(initialTab);
  
  // Update tab when initialTab changes
  React.useEffect(() => {
    setCurrentTab(initialTab);
  }, [initialTab]);
  
  const stats = [
    { title: 'Total Users', value: '1,284', change: '+12%', color: 'primary' },
    { title: 'Active Studies', value: '45', change: '+5%', color: 'success' },
    { title: 'Total Artifacts', value: '3,892', change: '+23%', color: 'warning' },
    { title: 'Completed Tasks', value: '8,456', change: '+18%', color: 'info' },
  ];

  const pendingActions = [
    { id: 1, type: 'Researcher Requests', count: 8, priority: 'high' },
    { id: 2, type: 'Reactivation Requests', count: 3, priority: 'medium' },
    { id: 3, type: 'Flagged Evaluations', count: 12, priority: 'high' },
    { id: 4, type: 'System Alerts', count: 2, priority: 'low' },
  ];

  const recentActivity = [
    { id: 1, user: 'John Doe', action: 'completed comparison task', study: 'Code Quality Study', time: '5 mins ago', type: 'success' },
    { id: 2, user: 'Jane Smith', action: 'requested researcher access', study: null, time: '12 mins ago', type: 'info' },
    { id: 3, user: 'Admin', action: 'created new study', study: 'LLM vs Human Test Cases', time: '1 hour ago', type: 'success' },
    { id: 4, user: 'Sarah Johnson', action: 'flagged evaluation as invalid', study: 'UML Diagram Comparison', time: '2 hours ago', type: 'warning' },
    { id: 5, user: 'Mike Wilson', action: 'uploaded new artifacts', study: 'Bug Report Analysis', time: '3 hours ago', type: 'success' },
  ];

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Admin Dashboard</Typography>
        <Typography variant="body1" color="text.secondary">Manage system, users, and monitor studies</Typography>
      </Box>

      {/* Tab Content */}
      {currentTab === 0 && renderOverviewTab()}
      {currentTab === 1 && <UserManagement />}
      {currentTab === 2 && <MonitorStudies embedded={true} />}
      {currentTab === 3 && <SystemSettings />}
    </Container>
  );

  function renderOverviewTab() {
    return (
      <>
        <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider' }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${stat.color}.50` }}>
                    <TrendingUpIcon sx={{ fontSize: 24, color: `${stat.color}.main` }} />
                  </Box>
                  <Chip label={stat.change} size="small" color="success" />
                </Stack>
                <Typography variant="h4" fontWeight={700} mb={0.5}>{stat.value}</Typography>
                <Typography variant="body2" color="text.secondary">{stat.title}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card elevation={0} sx={{ mb: 4, border: 1, borderColor: 'warning.light', bgcolor: 'warning.50' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'warning.dark' }}>Pending Actions</Typography>
          <Grid container spacing={2}>
            {pendingActions.map((action) => (
              <Grid item xs={12} sm={6} md={3} key={action.id}>
                <Paper sx={{ p: 2, border: 1, borderColor: 'warning.light' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="body2" color="text.secondary">{action.type}</Typography>
                      <Typography variant="h5" fontWeight={700}>{action.count}</Typography>
                    </Box>
                    <Chip 
                      label={action.priority} 
                      size="small" 
                      color={action.priority === 'high' ? 'error' : action.priority === 'medium' ? 'warning' : 'default'}
                    />
                  </Stack>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>Recent Activity</Typography>
      <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
        <CardContent sx={{ p: 0 }}>
          {recentActivity.map((activity, index) => (
            <Box key={activity.id}>
              <Box sx={{ p: 3, '&:hover': { bgcolor: 'action.hover' } }}>
                <Stack direction="row" spacing={2} alignItems="flex-start">
                  <Box 
                    sx={{ 
                      width: 8, 
                      height: 8, 
                      borderRadius: '50%', 
                      mt: 1,
                      bgcolor: activity.type === 'success' ? 'success.main' : activity.type === 'warning' ? 'warning.main' : 'info.main'
                    }} 
                  />
                  <Box sx={{ flex: 1 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                      <Typography variant="body2">
                        <strong>{activity.user}</strong> {activity.action}
                        {activity.study && <> in <strong>{activity.study}</strong></>}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">{activity.time}</Typography>
                    </Stack>
                  </Box>
                </Stack>
              </Box>
              {index < recentActivity.length - 1 && <Divider />}
            </Box>
          ))}
        </CardContent>
      </Card>
      </>
    );
  }
};

export default AdminOverview;
