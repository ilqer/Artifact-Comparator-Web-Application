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
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';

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
  });
  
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
                      });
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
      case 'Analytics':
        return (
          <Box sx={{ p: 3, width: '100%' }}>
            <Typography variant="h4">Analytics</Typography>
            <Typography>Analytics content coming soon...</Typography>
          </Box>
        );
      case 'Clients':
        return (
          <Box sx={{ p: 3, width: '100%' }}>
            <Typography variant="h4">Clients</Typography>
            <Typography>Clients content coming soon...</Typography>
          </Box>
        );
      case 'Tasks':
        return (
          <Box sx={{ p: 3, width: '100%' }}>
            <Typography variant="h4">Tasks</Typography>
            <Typography>Tasks content coming soon...</Typography>
          </Box>
        );
      case 'Settings':
        return (
          <Box sx={{ p: 3, width: '100%' }}>
            <Typography variant="h4">Settings</Typography>
            <Typography>Settings content coming soon...</Typography>
          </Box>
        );
      case 'Profile':
        return renderProfileContent();
      case 'About':
        return (
          <Box sx={{ p: 3, width: '100%' }}>
            <Typography variant="h4">About</Typography>
            <Typography>About page content...</Typography>
          </Box>
        );
      case 'Feedback':
        return (
          <Box sx={{ p: 3, width: '100%' }}>
            <Typography variant="h4">Feedback</Typography>
            <Typography>Feedback form coming soon...</Typography>
          </Box>
        );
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
