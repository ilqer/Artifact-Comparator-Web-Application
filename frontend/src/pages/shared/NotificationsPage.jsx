import React, { useState, useEffect, useMemo } from 'react';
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
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import Badge from '@mui/material/Badge';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';

// Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import RateReviewIcon from '@mui/icons-material/RateReview';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FilterListIcon from '@mui/icons-material/FilterList';

// Notification types from domain model
const NOTIFICATION_TYPES = {
  TASK_ASSIGNED: 'TASK_ASSIGNED',
  DEADLINE_REMINDER: 'DEADLINE_REMINDER',
  STUDY_INVITATION: 'STUDY_INVITATION',
  REVIEW_ASSIGNED: 'REVIEW_ASSIGNED',
  SYSTEM_ALERT: 'SYSTEM_ALERT'
};

const NotificationsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState('all'); // all, unread, read
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedNotification, setSelectedNotification] = useState(null);

  // Load notifications
  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = () => {
    setLoading(true);
    setTimeout(() => {
      // Mock notifications based on domain model
      const mockNotifications = [
        {
          id: 1,
          type: NOTIFICATION_TYPES.TASK_ASSIGNED,
          title: 'New Task Assigned',
          message: 'You have been assigned a new comparison task in "Code Quality Comparison Study"',
          read: false,
          sentAt: '2025-11-08T10:30:00',
          readAt: null
        },
        {
          id: 2,
          type: NOTIFICATION_TYPES.DEADLINE_REMINDER,
          title: 'Deadline Approaching',
          message: 'Your evaluation for "AI vs Human Documentation" is due in 2 days',
          read: false,
          sentAt: '2025-11-08T09:15:00',
          readAt: null
        },
        {
          id: 3,
          type: NOTIFICATION_TYPES.STUDY_INVITATION,
          title: 'Study Invitation',
          message: 'You have been invited to participate in "Test Case Evaluation Study"',
          read: false,
          sentAt: '2025-11-08T08:00:00',
          readAt: null
        },
        {
          id: 4,
          type: NOTIFICATION_TYPES.REVIEW_ASSIGNED,
          title: 'Review Assigned',
          message: 'A new evaluation has been assigned to you for review',
          read: true,
          sentAt: '2025-11-07T16:45:00',
          readAt: '2025-11-07T17:00:00'
        },
        {
          id: 5,
          type: NOTIFICATION_TYPES.TASK_ASSIGNED,
          title: 'New Task Assigned',
          message: 'You have been assigned a new comparison task in "Bug Report Quality Assessment"',
          read: true,
          sentAt: '2025-11-07T14:20:00',
          readAt: '2025-11-07T15:30:00'
        },
        {
          id: 6,
          type: NOTIFICATION_TYPES.DEADLINE_REMINDER,
          title: 'Deadline Passed',
          message: 'The deadline for "Requirements Document Analysis" has been extended by 3 days',
          read: true,
          sentAt: '2025-11-07T11:00:00',
          readAt: '2025-11-07T11:15:00'
        },
        {
          id: 7,
          type: NOTIFICATION_TYPES.SYSTEM_ALERT,
          title: 'System Maintenance',
          message: 'Scheduled system maintenance on November 10, 2025 from 2:00 AM to 4:00 AM',
          read: false,
          sentAt: '2025-11-06T18:00:00',
          readAt: null
        },
        {
          id: 8,
          type: NOTIFICATION_TYPES.STUDY_INVITATION,
          title: 'Study Invitation',
          message: 'You have been invited to participate in "API Design Comparison"',
          read: true,
          sentAt: '2025-11-06T10:30:00',
          readAt: '2025-11-06T12:00:00'
        }
      ];
      setNotifications(mockNotifications);
      setLoading(false);
    }, 500);
  };

  const filteredNotifications = useMemo(() => {
    if (currentTab === 'unread') {
      return notifications.filter(n => !n.read);
    } else if (currentTab === 'read') {
      return notifications.filter(n => n.read);
    }
    return notifications;
  }, [notifications, currentTab]);

  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  const getNotificationIcon = (type) => {
    switch (type) {
      case NOTIFICATION_TYPES.TASK_ASSIGNED:
        return <AssignmentIcon color="primary" />;
      case NOTIFICATION_TYPES.DEADLINE_REMINDER:
        return <AccessTimeIcon color="warning" />;
      case NOTIFICATION_TYPES.STUDY_INVITATION:
        return <MailOutlineIcon color="info" />;
      case NOTIFICATION_TYPES.REVIEW_ASSIGNED:
        return <RateReviewIcon color="secondary" />;
      case NOTIFICATION_TYPES.SYSTEM_ALERT:
        return <NotificationsActiveIcon color="error" />;
      default:
        return <NotificationsActiveIcon />;
    }
  };

  const getNotificationColor = (type) => {
    switch (type) {
      case NOTIFICATION_TYPES.TASK_ASSIGNED:
        return 'primary';
      case NOTIFICATION_TYPES.DEADLINE_REMINDER:
        return 'warning';
      case NOTIFICATION_TYPES.STUDY_INVITATION:
        return 'info';
      case NOTIFICATION_TYPES.REVIEW_ASSIGNED:
        return 'secondary';
      case NOTIFICATION_TYPES.SYSTEM_ALERT:
        return 'error';
      default:
        return 'default';
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const handleMarkAsRead = (notificationId) => {
    setNotifications(prev => prev.map(n => 
      n.id === notificationId ? { ...n, read: true, readAt: new Date().toISOString() } : n
    ));
    handleCloseMenu();
  };

  const handleMarkAsUnread = (notificationId) => {
    setNotifications(prev => prev.map(n => 
      n.id === notificationId ? { ...n, read: false, readAt: null } : n
    ));
    handleCloseMenu();
  };

  const handleDelete = (notificationId) => {
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    handleCloseMenu();
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true, readAt: new Date().toISOString() })));
  };

  const handleDeleteAll = () => {
    if (window.confirm('Are you sure you want to delete all notifications?')) {
      setNotifications([]);
    }
  };

  const handleOpenMenu = (event, notification) => {
    setAnchorEl(event.currentTarget);
    setSelectedNotification(notification);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
    setSelectedNotification(null);
  };

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      handleMarkAsRead(notification.id);
    }
    // Navigate based on notification type
    // This is where you'd implement navigation to the relevant page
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
            borderColor: 'divider',
          }}
          elevation={0}
        >
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={() => navigate(-1)} sx={{ mr: 2 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1, fontWeight: 600 }}>
              Notifications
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
            px: 3,
          }}
        >
          <Toolbar />
          <Container maxWidth="xl">
            {/* Header */}
            <Box sx={{ mb: 4 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                    Notifications
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Stay updated with your tasks, deadlines, and system alerts
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  {unreadCount > 0 && (
                    <Button
                      variant="outlined"
                      startIcon={<MarkEmailReadIcon />}
                      onClick={handleMarkAllAsRead}
                      size="small"
                    >
                      Mark All Read
                    </Button>
                  )}
                  {notifications.length > 0 && (
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<DeleteOutlineIcon />}
                      onClick={handleDeleteAll}
                      size="small"
                    >
                      Delete All
                    </Button>
                  )}
                </Stack>
              </Stack>

              {/* Stats Cards */}
              <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={4}>
                  <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
                    <CardContent>
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.50' }}>
                          <NotificationsActiveIcon sx={{ color: 'primary.main' }} />
                        </Box>
                        <Box>
                          <Typography variant="h4" fontWeight={700}>
                            {notifications.length}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Total Notifications
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
                    <CardContent>
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'warning.50' }}>
                          <MailOutlineIcon sx={{ color: 'warning.main' }} />
                        </Box>
                        <Box>
                          <Typography variant="h4" fontWeight={700}>
                            {unreadCount}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Unread
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
                    <CardContent>
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'success.50' }}>
                          <CheckCircleOutlineIcon sx={{ color: 'success.main' }} />
                        </Box>
                        <Box>
                          <Typography variant="h4" fontWeight={700}>
                            {notifications.length - unreadCount}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Read
                          </Typography>
                        </Box>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </Box>

            {/* Tabs and Notifications List */}
            <Paper elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
              <Tabs
                value={currentTab}
                onChange={handleTabChange}
                sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
              >
                <Tab
                  label={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <span>All</span>
                      <Chip label={notifications.length} size="small" />
                    </Stack>
                  }
                  value="all"
                />
                <Tab
                  label={
                    <Stack direction="row" spacing={1} alignItems="center">
                      <span>Unread</span>
                      {unreadCount > 0 && (
                        <Badge badgeContent={unreadCount} color="error">
                          <span style={{ width: 8 }} />
                        </Badge>
                      )}
                    </Stack>
                  }
                  value="unread"
                />
                <Tab label="Read" value="read" />
              </Tabs>

              {loading ? (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography>Loading notifications...</Typography>
                </Box>
              ) : filteredNotifications.length === 0 ? (
                <Box sx={{ p: 6, textAlign: 'center' }}>
                  <NotificationsActiveIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No notifications
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {currentTab === 'unread' 
                      ? "You're all caught up! No unread notifications."
                      : currentTab === 'read'
                      ? "No read notifications yet."
                      : "You don't have any notifications yet."}
                  </Typography>
                </Box>
              ) : (
                <List sx={{ p: 0 }}>
                  {filteredNotifications.map((notification, index) => (
                    <React.Fragment key={notification.id}>
                      <ListItem
                        sx={{
                          bgcolor: notification.read ? 'transparent' : 'action.hover',
                          '&:hover': {
                            bgcolor: 'action.selected',
                          },
                          cursor: 'pointer',
                          py: 2,
                        }}
                        secondaryAction={
                          <IconButton
                            edge="end"
                            onClick={(e) => handleOpenMenu(e, notification)}
                          >
                            <MoreVertIcon />
                          </IconButton>
                        }
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <ListItemIcon sx={{ minWidth: 48 }}>
                          {getNotificationIcon(notification.type)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Typography
                                variant="subtitle2"
                                fontWeight={notification.read ? 400 : 700}
                              >
                                {notification.title}
                              </Typography>
                              {!notification.read && (
                                <Box
                                  sx={{
                                    width: 8,
                                    height: 8,
                                    borderRadius: '50%',
                                    bgcolor: 'primary.main',
                                  }}
                                />
                              )}
                              <Chip
                                label={notification.type.replace(/_/g, ' ')}
                                size="small"
                                color={getNotificationColor(notification.type)}
                                variant="outlined"
                              />
                            </Stack>
                          }
                          secondary={
                            <Stack spacing={0.5} mt={0.5}>
                              <Typography variant="body2" color="text.secondary">
                                {notification.message}
                              </Typography>
                              <Typography variant="caption" color="text.disabled">
                                {formatTimeAgo(notification.sentAt)}
                              </Typography>
                            </Stack>
                          }
                        />
                      </ListItem>
                      {index < filteredNotifications.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Paper>
          </Container>
        </Box>
      </Box>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleCloseMenu}
      >
        {selectedNotification && !selectedNotification.read ? (
          <MenuItem onClick={() => handleMarkAsRead(selectedNotification.id)}>
            <ListItemIcon>
              <MarkEmailReadIcon fontSize="small" />
            </ListItemIcon>
            Mark as read
          </MenuItem>
        ) : (
          <MenuItem onClick={() => handleMarkAsUnread(selectedNotification?.id)}>
            <ListItemIcon>
              <MailOutlineIcon fontSize="small" />
            </ListItemIcon>
            Mark as unread
          </MenuItem>
        )}
        <MenuItem onClick={() => handleDelete(selectedNotification?.id)}>
          <ListItemIcon>
            <DeleteOutlineIcon fontSize="small" color="error" />
          </ListItemIcon>
          <Typography color="error">Delete</Typography>
        </MenuItem>
      </Menu>
    </AppTheme>
  );
};

export default NotificationsPage;
