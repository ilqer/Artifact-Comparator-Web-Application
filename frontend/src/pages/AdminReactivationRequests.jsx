import React, { useEffect, useState } from 'react';
import { userService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import AppTheme from '../shared-theme/AppTheme';
import ColorModeSelect from '../shared-theme/ColorModeSelect';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Badge from '@mui/material/Badge';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const AdminReactivationRequests = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await userService.getReactivationRequests();
      setRequests(res.data);
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const approve = async (id) => {
    try {
      await userService.approveReactivation(id);
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      setError(e.response?.data?.message || 'Approval failed');
    }
  };

  const reject = async (id) => {
    try {
      await userService.rejectReactivation(id);
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      setError(e.response?.data?.message || 'Rejection failed');
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (!user || user.role !== 'ADMIN') {
    return <div>Unauthorized</div>;
  }

  return (
    <AppTheme>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="fixed" color="default" elevation={0}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={() => navigate(-1)} sx={{ mr: 1 }} aria-label="back">
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
              Reactivation Requests
            </Typography>
            <ColorModeSelect sx={{ mr: 1 }} />
            <IconButton color="inherit" aria-label="notifications">
              <Badge badgeContent={requests.length} color="secondary">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Toolbar>
        </AppBar>
        <Box
          component="main"
          sx={(theme) => ({
            flexGrow: 1,
            p: 3,
            backgroundColor: theme.vars
              ? `rgba(${theme.vars.palette.background.defaultChannel} / 1)`
              : theme.palette.background.default,
            minHeight: '100vh',
          })}
        >
          <Toolbar />
          <Container maxWidth="lg">
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Box sx={{ width: 800, maxWidth: '100%' }}>
                <Paper sx={{ p: 3 }} elevation={3}>
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    Pending Reactivation Requests
                  </Typography>
                  {error && (
                    <Typography color="error" sx={{ mb: 1 }}>{error}</Typography>
                  )}
                  {loading ? (
                    <Box sx={{ p: 1 }}>Loading...</Box>
                  ) : requests.length === 0 ? (
                    <Box sx={{ p: 1 }}>No pending reactivation requests.</Box>
                  ) : (
                    <List disablePadding>
                      {requests.map((u, idx) => (
                        <React.Fragment key={u.id}>
                          <ListItem
                            secondaryAction={
                              <Box sx={{ display: 'flex', gap: 1 }}>
                                <Button size="small" variant="outlined" color="error" onClick={() => reject(u.id)}>
                                  Reject
                                </Button>
                                <Button size="small" variant="contained" onClick={() => approve(u.id)}>
                                  Approve
                                </Button>
                              </Box>
                            }
                          >
                            <ListItemAvatar>
                              <Avatar>{(u.fullName || u.username || 'U').charAt(0).toUpperCase()}</Avatar>
                            </ListItemAvatar>
                            <ListItemText
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  {u.fullName || u.username}
                                  <Chip label="Deactivated" size="small" color="error" />
                                  {u.reactivationRejected && <Chip label="Previously Rejected" size="small" color="warning" />}
                                </Box>
                              }
                              secondary={`${u.email} • ${u.username} • Role: ${u.role}`}
                            />
                          </ListItem>
                          {idx < requests.length - 1 && <Divider component="li" />}
                        </React.Fragment>
                      ))}
                    </List>
                  )}
                </Paper>
              </Box>
            </Box>
          </Container>
        </Box>
      </Box>
    </AppTheme>
  );
};

export default AdminReactivationRequests;