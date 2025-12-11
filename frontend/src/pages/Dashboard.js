import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import { alpha } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import AppNavbar from './components/AppNavbar';
import Header from './components/Header';
import MainGrid from './components/MainGrid';
import SideMenu from './components/SideMenu';
import RoleDashboard from './components/RoleDashboard';
import AppTheme from '../shared-theme/AppTheme';
import {
  chartsCustomizations,
  dataGridCustomizations,
  datePickersCustomizations,
  treeViewCustomizations,
} from './theme/customizations';

// Import MUI components for Settings page
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import CardActions from '@mui/material/CardActions';

// Import icons for Analytics buttons
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssessmentIcon from '@mui/icons-material/Assessment';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import RestoreIcon from '@mui/icons-material/Restore';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ScienceIcon from '@mui/icons-material/Science';
import CreateIcon from '@mui/icons-material/Create';
import FolderIcon from '@mui/icons-material/Folder';
import GroupsIcon from '@mui/icons-material/Groups';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import QuizIcon from '@mui/icons-material/Quiz';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import RateReviewIcon from '@mui/icons-material/RateReview';
import HistoryIcon from '@mui/icons-material/History';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ErrorIcon from '@mui/icons-material/Error';
import BlockIcon from '@mui/icons-material/Block';
import FeedbackIcon from '@mui/icons-material/Feedback';
import GradingIcon from '@mui/icons-material/Grading';
import CheckIcon from '@mui/icons-material/Check';

const xThemeComponents = {
  ...chartsCustomizations,
  ...dataGridCustomizations,
  ...datePickersCustomizations,
  ...treeViewCustomizations,
};

export default function Dashboard(props) {
  const navigate = useNavigate();
  const { user, logout, updateUserData } = useAuth();
  
  // Tab state - default to 'Home'
  const [currentTab, setCurrentTab] = React.useState('Home');
  
  // Profile editing state
  const [isEditing, setIsEditing] = React.useState(false);
  const [formData, setFormData] = React.useState({
    email: user?.email || '',
    fullName: user?.fullName || '',
    currentPassword: '',
    newPassword: '',
    geminiApiKey: '', // Don't pre-fill API key for security
  });
  const [apiKeyChanged, setApiKeyChanged] = React.useState(false);
  
  // Password change state
  const [showPwdSection, setShowPwdSection] = React.useState(false);
  const [confirmPassword, setConfirmPassword] = React.useState('');
  
  // UI state
  const [message, setMessage] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false);
  
  // Refs for password inputs
  const currentPwdInputRef = React.useRef(null);
  const newPwdInputRef = React.useRef(null);
  
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };
  
  const resetPasswordPart = () => {
    setShowPwdSection(false);
    setConfirmPassword('');
    setFormData((prev) => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
    }));
  };
  
  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const updateData = {
        email: formData.email,
        fullName: formData.fullName,
      };
      
      // Only include API key for researchers if it was changed
      if (user?.role === 'RESEARCHER' && apiKeyChanged) {
        // Send the API key (empty string will clear it, non-empty will set it)
        updateData.geminiApiKey = formData.geminiApiKey || '';
      }

      if (showPwdSection) {
        if (!formData.currentPassword) {
          setError('Current password is required.');
          setLoading(false);
          return;
        }
        if (!formData.newPassword) {
          setError('New password is required.');
          setLoading(false);
          return;
        }
        if (formData.newPassword.length < 6) {
          setError('New password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        if (formData.newPassword !== confirmPassword) {
          setError('New passwords do not match.');
          setFormData((prev) => ({ ...prev, newPassword: '' }));
          setConfirmPassword('');
          setLoading(false);
          return;
        }

        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      const response = await userService.updateUser(user.id, updateData);
      updateUserData(response.data);

      setMessage('Profile updated successfully!');
      setIsEditing(false);
      resetPasswordPart();
      setApiKeyChanged(false);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        'Failed to update profile';

      setError(msg);

      if (
        /current\s*password/i.test(msg) &&
        /(invalid|wrong|mismatch|incorrect)/i.test(msg)
      ) {
        setFormData((prev) => ({ ...prev, currentPassword: '' }));
        setTimeout(() => currentPwdInputRef.current?.focus(), 0);
      }
      if (
        /(new\s*password|passwords)/i.test(msg) &&
        /(mismatch|match|dont|do\s*not)/i.test(msg)
      ) {
        setFormData((prev) => ({ ...prev, newPassword: '' }));
        setConfirmPassword('');
        setTimeout(() => newPwdInputRef.current?.focus(), 0);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await userService.deleteUser(user.id);
      alert('Account deleted successfully');
      logout();
      navigate('/login');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete account');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  const handleProfileClick = () => {
    setCurrentTab('Profile');
  };
  
  // Render Profile Tab Content (moved from Settings)
  const renderProfileContent = () => (
    <Box sx={{ maxWidth: 900, mx: 'auto', p: 3, width: '100%' }}>
      {message && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage('')}>
          {message}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5" component="h2">
              Profile Information
            </Typography>
            {!isEditing && (
              <Button variant="contained" onClick={() => setIsEditing(true)}>
                Edit Profile
              </Button>
            )}
          </Box>
          
          {!isEditing ? (
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Username</Typography>
                <Typography variant="body1">{user?.username}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                <Typography variant="body1">{user?.email}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Full Name</Typography>
                <Typography variant="body1">{user?.fullName}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Role</Typography>
                <Typography variant="body1">{user?.role}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Account Status</Typography>
                <Typography variant="body1">{user?.active ? 'Active' : 'Inactive'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">Member Since</Typography>
                <Typography variant="body1">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </Typography>
              </Grid>
              {user?.role === 'RESEARCHER' && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">Google Gemini API Key</Typography>
                  <Typography variant="body1">
                    {user?.geminiApiKey ? '••••••••••••' : 'Not set'}
                  </Typography>
                </Grid>
              )}
            </Grid>
          ) : (
            <Box component="form" onSubmit={handleUpdate} noValidate>
              <Stack spacing={3}>
                <TextField
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  fullWidth
                  InputLabelProps={{ 
                    shrink: true,
                    sx: { bgcolor: 'background.paper', px: 0.5 }
                  }}
                />
                
                <TextField
                  label="Full Name"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  fullWidth
                  InputLabelProps={{ 
                    shrink: true,
                    sx: { bgcolor: 'background.paper', px: 0.5 }
                  }}
                />
                
                {user?.role === 'RESEARCHER' && (
                  <TextField
                    label="Google Gemini API Key"
                    name="geminiApiKey"
                    type="password"
                    value={formData.geminiApiKey}
                    onChange={(e) => {
                      setFormData({ ...formData, geminiApiKey: e.target.value });
                      setApiKeyChanged(true);
                    }}
                    fullWidth
                    helperText={apiKeyChanged ? "Enter your API key or leave empty to clear it." : "Enter your API key. Get it from Google AI Studio."}
                    InputLabelProps={{ 
                      shrink: true,
                      sx: { bgcolor: 'background.paper', px: 0.5 }
                    }}
                  />
                )}
                
                <Button
                  variant="outlined"
                  onClick={() => {
                    if (showPwdSection) {
                      setFormData((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
                      setConfirmPassword('');
                      setShowPwdSection(false);
                    } else {
                      setShowPwdSection(true);
                    }
                  }}
                >
                  {showPwdSection ? 'Cancel Change Password' : 'Change Password'}
                </Button>
                
                {showPwdSection && (
                  <>
                    <TextField
                      label="Current Password"
                      name="currentPassword"
                      type="password"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      inputRef={currentPwdInputRef}
                      required
                      fullWidth
                      InputLabelProps={{ 
                        shrink: true,
                        sx: { bgcolor: 'background.paper', px: 0.5 }
                      }}
                    />
                    
                    <TextField
                      label="New Password"
                      name="newPassword"
                      type="password"
                      value={formData.newPassword}
                      onChange={handleChange}
                      inputRef={newPwdInputRef}
                      required
                      fullWidth
                      helperText="Minimum 6 characters"
                      InputLabelProps={{ 
                        shrink: true,
                        sx: { bgcolor: 'background.paper', px: 0.5 }
                      }}
                    />
                    
                    <TextField
                      label="Confirm New Password"
                      name="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      fullWidth
                      InputLabelProps={{ 
                        shrink: true,
                        sx: { bgcolor: 'background.paper', px: 0.5 }
                      }}
                    />
                  </>
                )}
                
                <Stack direction="row" spacing={2}>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        email: user?.email || '',
                        fullName: user?.fullName || '',
                        currentPassword: '',
                        newPassword: '',
                        geminiApiKey: '',
                      });
                      setApiKeyChanged(false);
                      setError('');
                      resetPasswordPart();
                    }}
                  >
                    Cancel
                  </Button>
                </Stack>
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>
      
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Account Status
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Deactivating your account will temporarily disable your access. You can request reactivation at any time.
          </Typography>
          
          <Button
            variant="outlined"
            color="warning"
            onClick={async () => {
              if (window.confirm('Are you sure you want to deactivate your account? You will need admin approval to reactivate it.')) {
                try {
                  await userService.deactivateAccount(user.id);
                  alert('Account deactivated successfully');
                  logout();
                  navigate('/login');
                } catch (err) {
                  setError(err?.response?.data?.message || 'Failed to deactivate account');
                }
              }
            }}
          >
            Deactivate Account
          </Button>
        </CardContent>
      </Card>
      <Card variant="outlined" sx={{ borderColor: 'error.main' }}>
        <CardContent>
          <Typography variant="h6" color="error.main" gutterBottom>
            Danger Zone
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Once you delete your account, there is no going back. Please be certain.
          </Typography>
          
          {!showDeleteConfirm ? (
            <Button
              variant="outlined"
              color="error"
              onClick={() => setShowDeleteConfirm(true)}
            >
              Delete Account
            </Button>
          ) : (
            <Box>
              <Alert severity="warning" sx={{ mb: 2 }}>
                Are you absolutely sure? This action cannot be undone.
              </Alert>
              <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  color="error"
                  onClick={handleDelete}
                  disabled={loading}
                >
                  {loading ? 'Deleting...' : 'Yes, Delete My Account'}
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </Button>
              </Stack>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
  
  // Render content based on selected tab
  const renderContent = () => {
    switch (currentTab) {
        case 'Home':
            return <MainGrid />;
        case 'Role Specific':
            return <RoleDashboard user={user} onNavigateToProfile={() => setCurrentTab('Profile')} />;
      case 'Analytics':
        return (
          <Box sx={{ p: 3, width: '100%', maxWidth: 1400 }}>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 700 }}>
              All Navigation Links
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Browse and navigate to all sections of the platform
            </Typography>

            {/* Admin Section */}
            <Typography variant="h5" sx={{ mb: 2, mt: 4, fontWeight: 600 }}>
              Admin Pages
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'primary.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.50', display: 'inline-flex', mb: 2 }}>
                      <DashboardIcon sx={{ fontSize: 28, color: 'primary.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Admin Dashboard
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      System statistics overview
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/dashboard')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'success.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'success.50', display: 'inline-flex', mb: 2 }}>
                      <AssessmentIcon sx={{ fontSize: 28, color: 'success.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Platform Reports
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Analytics and reports
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/admin/reports')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'info.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'info.50', display: 'inline-flex', mb: 2 }}>
                      <MonitorHeartIcon sx={{ fontSize: 28, color: 'info.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Monitor Studies
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      View all researcher studies
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/admin/studies')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'warning.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'warning.50', display: 'inline-flex', mb: 2 }}>
                      <PeopleIcon sx={{ fontSize: 28, color: 'warning.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Manage Users
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      View and manage users
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/admin/users')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'error.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'error.50', display: 'inline-flex', mb: 2 }}>
                      <PersonAddIcon sx={{ fontSize: 28, color: 'error.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Researcher Requests
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Approve researchers
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/admin/researcher-requests')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'secondary.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'secondary.50', display: 'inline-flex', mb: 2 }}>
                      <RestoreIcon sx={{ fontSize: 28, color: 'secondary.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Reactivation Requests
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Handle reactivations
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/admin/reactivation-requests')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            </Grid>

            {/* Researcher Section */}
            <Typography variant="h5" sx={{ mb: 2, mt: 4, fontWeight: 600 }}>
              Researcher Pages
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'primary.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.50', display: 'inline-flex', mb: 2 }}>
                      <ScienceIcon sx={{ fontSize: 28, color: 'primary.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Researcher Dashboard
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Manage your studies
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/dashboard')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'success.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'success.50', display: 'inline-flex', mb: 2 }}>
                      <CreateIcon sx={{ fontSize: 28, color: 'success.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Create Study
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Start a new study
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/researcher/create-study')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'info.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'info.50', display: 'inline-flex', mb: 2 }}>
                      <AutoAwesomeIcon sx={{ fontSize: 28, color: 'info.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      AI Generator
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Generate artifacts with AI
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/researcher/ai-generator')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'warning.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'warning.50', display: 'inline-flex', mb: 2 }}>
                      <QuizIcon sx={{ fontSize: 28, color: 'warning.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Create Quiz
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Design participant quizzes
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/researcher/create-quiz')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'purple.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'purple.50', display: 'inline-flex', mb: 2 }}>
                      <AutoAwesomeIcon sx={{ fontSize: 28, color: 'purple.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      AI Questions
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Generate questions with AI
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/researcher/ai-questions')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'teal.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'teal.50', display: 'inline-flex', mb: 2 }}>
                      <CheckIcon sx={{ fontSize: 28, color: 'teal.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      AI Question Approval
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Review and approve AI questions
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/researcher/ai-questions/approval')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'secondary.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'secondary.50', display: 'inline-flex', mb: 2 }}>
                      <GradingIcon sx={{ fontSize: 28, color: 'secondary.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Grade Submissions
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Review and grade quiz submissions
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/researcher/grading')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'info.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'info.50', display: 'inline-flex', mb: 2 }}>
                      <AssessmentIcon sx={{ fontSize: 28, color: 'info.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Create Evaluation Task
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Create evaluation tasks for participants
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/researcher/create-evaluation-task')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'info.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'info.50', display: 'inline-flex', mb: 2 }}>
                      <AssessmentIcon sx={{ fontSize: 28, color: 'info.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      My Evaluation Tasks
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      View and manage your evaluation tasks
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/researcher/evaluation-tasks')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            </Grid>

            {/* Participant Section */}
            <Typography variant="h5" sx={{ mb: 2, mt: 4, fontWeight: 600 }}>
              Participant Pages
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'primary.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.50', display: 'inline-flex', mb: 2 }}>
                      <GroupsIcon sx={{ fontSize: 28, color: 'primary.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Participant Dashboard
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      View assigned studies
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/dashboard')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'success.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'success.50', display: 'inline-flex', mb: 2 }}>
                      <FeedbackIcon sx={{ fontSize: 28, color: 'success.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Results & Feedback
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      View your results
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/participant/results')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            </Grid>

            {/* Reviewer Section */}
            <Typography variant="h5" sx={{ mb: 2, mt: 4, fontWeight: 600 }}>
              Reviewer Pages
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'primary.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.50', display: 'inline-flex', mb: 2 }}>
                      <RateReviewIcon sx={{ fontSize: 28, color: 'primary.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Reviewer Dashboard
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Manage your reviews
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/dashboard')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'success.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'success.50', display: 'inline-flex', mb: 2 }}>
                      <FolderIcon sx={{ fontSize: 28, color: 'success.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Assigned Reviews
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      View pending reviews
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/reviewer/reviews')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'info.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'info.50', display: 'inline-flex', mb: 2 }}>
                      <HistoryIcon sx={{ fontSize: 28, color: 'info.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Review History
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      View completed reviews
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/reviewer/history')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            </Grid>

            {/* Shared Pages Section */}
            <Typography variant="h5" sx={{ mb: 2, mt: 4, fontWeight: 600 }}>
              Shared Pages
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'primary.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.50', display: 'inline-flex', mb: 2 }}>
                      <CompareArrowsIcon sx={{ fontSize: 28, color: 'primary.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Comparator
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Side-by-side comparison
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" disabled sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Requires ID
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'success.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'success.50', display: 'inline-flex', mb: 2 }}>
                      <NotificationsIcon sx={{ fontSize: 28, color: 'success.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Notifications
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      View all notifications
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/notifications')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'info.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'info.50', display: 'inline-flex', mb: 2 }}>
                      <HistoryIcon sx={{ fontSize: 28, color: 'info.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Study History
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      View your study history
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/history')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            </Grid>

            {/* Error Pages Section */}
            <Typography variant="h5" sx={{ mb: 2, mt: 4, fontWeight: 600 }}>
              Error Pages
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'error.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'error.50', display: 'inline-flex', mb: 2 }}>
                      <BlockIcon sx={{ fontSize: 28, color: 'error.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Access Denied
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      No permission page
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/access-denied')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={4} lg={3}>
                <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)', borderColor: 'warning.main' } }}>
                  <CardContent sx={{ p: 2.5 }}>
                    <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'warning.50', display: 'inline-flex', mb: 2 }}>
                      <ErrorIcon sx={{ fontSize: 28, color: 'warning.main' }} />
                    </Box>
                    <Typography variant="h6" gutterBottom fontWeight={600} fontSize="1rem">
                      Error Page
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1, minHeight: 40 }}>
                      Generic error page
                    </Typography>
                  </CardContent>
                  <Divider />
                  <CardActions sx={{ p: 1.5 }}>
                    <Button fullWidth size="small" variant="outlined" endIcon={<ArrowForwardIcon />} onClick={() => navigate('/error')} sx={{ textTransform: 'none', fontWeight: 600 }}>
                      Open
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            </Grid>
          </Box>
        );
      case 'Profile':
        return renderProfileContent();
      default:
        return <MainGrid />;
    }
  };

  return (
    <AppTheme {...props} themeComponents={xThemeComponents}>
      <CssBaseline enableColorScheme />
      <Box sx={{ display: 'flex' }}>
        <SideMenu currentTab={currentTab} onTabChange={setCurrentTab} onLogout={handleLogout} onProfileClick={handleProfileClick} user={user} />
        <AppNavbar />
        {/* Main content */}
        <Box
          component="main"
          sx={(theme) => ({
            flexGrow: 1,
            backgroundColor: theme.vars
              ? `rgba(${theme.vars.palette.background.defaultChannel} / 1)`
              : alpha(theme.palette.background.default, 1),
            overflow: 'auto',
            minHeight: '100vh',
          })}
        >
          <Stack
            spacing={2}
            sx={{
              alignItems: 'center',
              mx: 3,
              pb: 5,
              mt: { xs: 8, md: 0 },
            }}
          >
            <Header currentTab={currentTab} />
            {renderContent()}
          </Stack>
        </Box>
      </Box>
    </AppTheme>
  );
}
