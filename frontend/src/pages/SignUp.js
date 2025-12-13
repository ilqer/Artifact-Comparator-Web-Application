import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import FormControl from '@mui/material/FormControl';
import Link from '@mui/material/Link';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import MuiCard from '@mui/material/Card';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Alert from '@mui/material/Alert';
import { styled } from '@mui/material/styles';
import AppTheme from '../shared-theme/AppTheme';
import ColorModeSelect from '../shared-theme/AppTheme';
import { GoogleIcon, FacebookIcon, SitemarkIcon } from './components/CustomIcons';

const Card = styled(MuiCard)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignSelf: 'center',
  width: '100%',
  padding: theme.spacing(4),
  gap: theme.spacing(2),
  margin: '0 auto',
  maxHeight: 'calc(100dvh - 32px)',   // ✅ ekranı aşmasın
  overflowY: 'auto',                  // ✅ kart içinde scroll
  boxShadow:
    'hsla(220, 30%, 5%, 0.05) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.05) 0px 15px 35px -5px',
  [theme.breakpoints.up('sm')]: {
    width: '450px',
  },
  ...theme.applyStyles('dark', {
    boxShadow:
      'hsla(220, 30%, 5%, 0.5) 0px 5px 15px 0px, hsla(220, 25%, 10%, 0.08) 0px 15px 35px -5px',
  }),
}));

const SignUpContainer = styled(Stack)(({ theme }) => ({
  height: 'calc((1 - var(--template-frame-height, 0)) * 100dvh)',
  minHeight: '100%',
  padding: theme.spacing(2),
  overflowY: 'auto',                  // ✅ sayfa scroll
  justifyContent: 'flex-start',       // ✅ ortalamayı bırak
  [theme.breakpoints.up('sm')]: {
    padding: theme.spacing(4),
  },
}));

export default function SignUp(props) {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = React.useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    role: 'PARTICIPANT',
  });

  const [usernameError, setUsernameError] = React.useState(false);
  const [usernameErrorMessage, setUsernameErrorMessage] = React.useState('');
  const [emailError, setEmailError] = React.useState(false);
  const [emailErrorMessage, setEmailErrorMessage] = React.useState('');
  const [passwordError, setPasswordError] = React.useState(false);
  const [passwordErrorMessage, setPasswordErrorMessage] = React.useState('');
  const [confirmPasswordError, setConfirmPasswordError] = React.useState(false);
  const [confirmPasswordErrorMessage, setConfirmPasswordErrorMessage] = React.useState('');
  const [fullNameError, setFullNameError] = React.useState(false);
  const [fullNameErrorMessage, setFullNameErrorMessage] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });

    if (e.target.name === 'password') {
      setPasswordError(false);
      setPasswordErrorMessage('');
      setConfirmPasswordError(false);
      setConfirmPasswordErrorMessage('');
    }
    if (e.target.name === 'confirmPassword') {
      setConfirmPasswordError(false);
      setConfirmPasswordErrorMessage('');
    }
  };

  const validateInputs = () => {
    let isValid = true;

    if (formData.password.length < 6) {
      setPasswordError(true);
      setPasswordErrorMessage('Password must be at least 6 characters.');
      isValid = false;
    }

    if (formData.password !== formData.confirmPassword) {
      setConfirmPasswordError(true);
      setConfirmPasswordErrorMessage('Passwords do not match.');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateInputs()) return;

    setLoading(true);
    const { confirmPassword, ...payload } = formData;
    const result = await register(payload);

    if (result.success) {
      navigate('/verify-email', { state: { email: formData.email } });
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <AppTheme {...props}>
      <CssBaseline />
      <ColorModeSelect sx={{ position: 'fixed', top: 16, right: 16 }} />

      <SignUpContainer direction="column">
        <Card variant="outlined">
          <Typography variant="h4">Sign up</Typography>

          {error && <Alert severity="error">{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField name="username" label="Username" fullWidth required onChange={handleChange} />
            <TextField name="fullName" label="Full Name" fullWidth required onChange={handleChange} />
            <TextField name="email" label="Email" fullWidth required onChange={handleChange} />
            <TextField name="password" label="Password" type="password" fullWidth required error={passwordError} helperText={passwordErrorMessage} onChange={handleChange} />
            <TextField name="confirmPassword" label="Confirm Password" type="password" fullWidth required error={confirmPasswordError} helperText={confirmPasswordErrorMessage} onChange={handleChange} />

            <Select name="role" value={formData.role} onChange={handleChange}>
              <MenuItem value="PARTICIPANT">Participant</MenuItem>
              <MenuItem value="RESEARCHER">Researcher</MenuItem>
              <MenuItem value="REVIEWER">Reviewer</MenuItem>
            </Select>

            <Button type="submit" variant="contained" fullWidth disabled={loading}>
              {loading ? 'Creating Account...' : 'Sign up'}
            </Button>
          </Box>
        </Card>
      </SignUpContainer>
    </AppTheme>
  );
}
