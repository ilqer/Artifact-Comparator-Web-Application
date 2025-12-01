import * as React from 'react';
import { evaluationReviewService } from '../../services/api';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { alpha } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import AppNavbar from '../components/AppNavbar';
import Header from '../components/Header';
import SideMenu from '../components/SideMenu';
import AppTheme from '../../shared-theme/AppTheme';
import {
  chartsCustomizations,
  dataGridCustomizations,
  datePickersCustomizations,
  treeViewCustomizations,
} from '../theme/customizations';

// Import MUI components
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import Rating from '@mui/material/Rating';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import LinearProgress from '@mui/material/LinearProgress';
import Checkbox from '@mui/material/Checkbox';
import FormGroup from '@mui/material/FormGroup';

// Icons
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import FlagIcon from '@mui/icons-material/Flag';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const xThemeComponents = {
  ...chartsCustomizations,
  ...dataGridCustomizations,
  ...datePickersCustomizations,
  ...treeViewCustomizations,
};

export default function ArtifactReview(props) {
  const navigate = useNavigate();
  const { reviewId } = useParams();
  const { user, logout } = useAuth();
  
  const [currentTab, setCurrentTab] = React.useState('Review Artifact');
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [successMessage, setSuccessMessage] = React.useState('');
  
  // Review data
  const [reviewData, setReviewData] = React.useState(null);
  
  // Review form state
  const [reviewForm, setReviewForm] = React.useState({
    qualityRating: 0,
    consistencyRating: 0,
    completenessRating: 0,
    decision: '',
    issues: [],
    reviewerNotes: '',
    flagged: false,
    flagReason: '',
  });

  const possibleIssues = [
    'Incomplete evaluation',
    'Inconsistent ratings',
    'Missing annotations',
    'Suspicious response time',
    'Copy-paste detected',
    'Other quality concerns'
  ];

  // Load review data from backend
  React.useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await evaluationReviewService.getReviewDetail(reviewId);
        // Beklenen DTO: ParticipantEvaluationDetailDTO
        // Örnek alanlar:
        // {
        //   id, studyName, participantName, participantEmail,
        //   submittedDate, timeSpent, completeness,
        //   artifacts: [...],
        //   participantRatings: {...},
        //   participantAnnotations: {...},
        //   participantPreference,
        //   participantJustification
        // }
        setReviewData(res.data);
      } catch (err) {
        console.error('Error loading review detail', err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [reviewId]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  const handleProfileClick = () => {
    navigate('/dashboard');
  };

  const handleIssueToggle = (issue) => {
    setReviewForm(prev => ({
      ...prev,
      issues: prev.issues.includes(issue)
        ? prev.issues.filter(i => i !== issue)
        : [...prev.issues, issue]
    }));
  };

  const handleSaveReview = async () => {
    if (!reviewForm.decision) {
      alert('Please select a decision (Approve/Reject/Flag)');
      return;
    }

    if (reviewForm.decision === 'flag' && !reviewForm.flagReason) {
      alert('Please provide a reason for flagging');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        qualityRating: reviewForm.qualityRating,
        consistencyRating: reviewForm.consistencyRating,
        completenessRating: reviewForm.completenessRating,
        decision: reviewForm.decision,        // 'approve' | 'reject' | 'flag'
        issues: reviewForm.issues,            // string[]
        reviewerNotes: reviewForm.reviewerNotes,
        flagged: reviewForm.decision === 'flag',
        flagReason: reviewForm.flagReason || null,
      };

      await evaluationReviewService.submitReviewDecision(reviewId, payload);

      setSuccessMessage('Review saved successfully!');
      setTimeout(() => {
        navigate('/reviewer/reviews');
      }, 1500);
    } catch (err) {
      console.error('Error saving review decision', err);
      alert(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to save review'
      );
    } finally {
      setSaving(false);
    }
  };


  const renderReviewContent = () => {
    if (loading) {
      return (
        <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto', p: 3 }}>
          <LinearProgress />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
            Loading review data...
          </Typography>
        </Box>
      );
    }

    if (!reviewData) {
      return (
        <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto', p: 3 }}>
          <Alert severity="error">Review not found</Alert>
        </Box>
      );
    }

    return (
      <Box sx={{ width: '100%', maxWidth: 1400, mx: 'auto' }}>
        {successMessage && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage('')}>
            {successMessage}
          </Alert>
        )}

        {/* Back Button */}
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate('/reviewer/reviews')}
          sx={{ mb: 2 }}
        >
          Back to Reviews
        </Button>

        {/* Review Info */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h5" gutterBottom>{reviewData.studyName}</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="text.secondary">Participant</Typography>
              <Typography variant="body1">{reviewData.participantName}</Typography>
              <Typography variant="caption" color="text.secondary">{reviewData.participantEmail}</Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" color="text.secondary">Submitted</Typography>
              <Typography variant="body1">
                {new Date(reviewData.submittedDate).toLocaleString()}
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" color="text.secondary">Time Spent</Typography>
              <Typography variant="body1">{reviewData.timeSpent}</Typography>
            </Grid>
          </Grid>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Completeness
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <LinearProgress 
                variant="determinate" 
                value={reviewData.completeness} 
                sx={{ flexGrow: 1, height: 8, borderRadius: 1 }}
                color={reviewData.completeness >= 80 ? 'success' : 'warning'}
              />
              <Typography variant="body2" fontWeight="bold">
                {reviewData.completeness}%
              </Typography>
            </Box>
          </Box>
        </Paper>

        <Grid container spacing={3}>
          {/* Participant's Evaluation */}
          <Grid item xs={12} lg={8}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>Participant's Evaluation</Typography>
              <Divider sx={{ mb: 3 }} />

              {/* Artifacts Comparison */}
              <Grid container spacing={2}>
                {reviewData.artifacts.map((artifact, index) => (
                  <Grid item xs={12} md={6} key={artifact.id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                          {artifact.name}
                        </Typography>
                        <Chip label={artifact.type} size="small" sx={{ mb: 2 }} />
                        
                        <Box 
                          sx={{ 
                            bgcolor: 'grey.100',
                            p: 2,
                            borderRadius: 1,
                            fontFamily: 'monospace',
                            fontSize: '0.75rem',
                            maxHeight: 300,
                            overflow: 'auto',
                            whiteSpace: 'pre-wrap'
                          }}
                        >
                          {artifact.content}
                        </Box>

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="subtitle2" gutterBottom>Participant's Ratings</Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2">Readability</Typography>
                            <Rating 
                              value={reviewData.participantRatings[`artifact${index + 1}`].readability} 
                              readOnly 
                              size="small"
                            />
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2">Correctness</Typography>
                            <Rating 
                              value={reviewData.participantRatings[`artifact${index + 1}`].correctness} 
                              readOnly 
                              size="small"
                            />
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="body2">Maintainability</Typography>
                            <Rating 
                              value={reviewData.participantRatings[`artifact${index + 1}`].maintainability} 
                              readOnly 
                              size="small"
                            />
                          </Box>
                        </Box>

                        <Divider sx={{ my: 2 }} />

                        <Typography variant="subtitle2" gutterBottom>Annotations</Typography>
                        <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                          "{reviewData.participantAnnotations[`artifact${index + 1}`]}"
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>

              {/* Participant's Overall Assessment */}
              <Card variant="outlined" sx={{ mt: 3, bgcolor: 'primary.50' }}>
                <CardContent>
                  <Typography variant="subtitle1" gutterBottom>
                    Participant's Preference
                  </Typography>
                  <Chip 
                    label={`Preferred: ${reviewData.participantPreference === 'artifact1' ? 'Artifact A' : 'Artifact B'}`}
                    color="primary"
                    sx={{ mb: 2 }}
                  />
                  <Typography variant="body2">
                    <strong>Justification:</strong> {reviewData.participantJustification}
                  </Typography>
                </CardContent>
              </Card>
            </Paper>
          </Grid>

          {/* Reviewer Form */}
          <Grid item xs={12} lg={4}>
            <Paper sx={{ p: 3, position: 'sticky', top: 80 }}>
              <Typography variant="h6" gutterBottom>Your Review</Typography>
              <Divider sx={{ mb: 3 }} />

              <Stack spacing={3}>
                {/* Quality Ratings */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Evaluation Quality *
                  </Typography>
                  <Rating
                    value={reviewForm.qualityRating}
                    onChange={(e, newValue) => setReviewForm({...reviewForm, qualityRating: newValue})}
                    size="large"
                  />
                </Box>

                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Rating Consistency *
                  </Typography>
                  <Rating
                    value={reviewForm.consistencyRating}
                    onChange={(e, newValue) => setReviewForm({...reviewForm, consistencyRating: newValue})}
                    size="large"
                  />
                </Box>

                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Response Completeness *
                  </Typography>
                  <Rating
                    value={reviewForm.completenessRating}
                    onChange={(e, newValue) => setReviewForm({...reviewForm, completenessRating: newValue})}
                    size="large"
                  />
                </Box>

                <Divider />

                {/* Issues */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Identified Issues
                  </Typography>
                  <FormGroup>
                    {possibleIssues.map((issue) => (
                      <FormControlLabel
                        key={issue}
                        control={
                          <Checkbox
                            checked={reviewForm.issues.includes(issue)}
                            onChange={() => handleIssueToggle(issue)}
                            size="small"
                          />
                        }
                        label={<Typography variant="body2">{issue}</Typography>}
                      />
                    ))}
                  </FormGroup>
                </Box>

                <Divider />

                {/* Decision */}
                <FormControl component="fieldset">
                  <FormLabel component="legend">Decision *</FormLabel>
                  <RadioGroup
                    value={reviewForm.decision}
                    onChange={(e) => setReviewForm({...reviewForm, decision: e.target.value})}
                  >
                    <FormControlLabel 
                      value="approve" 
                      control={<Radio />} 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <CheckCircleIcon color="success" fontSize="small" />
                          <Typography>Approve Evaluation</Typography>
                        </Box>
                      } 
                    />
                    <FormControlLabel 
                      value="reject" 
                      control={<Radio />} 
                      label="Reject Evaluation" 
                    />
                    <FormControlLabel 
                      value="flag" 
                      control={<Radio />} 
                      label={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <FlagIcon color="error" fontSize="small" />
                          <Typography>Flag for Review</Typography>
                        </Box>
                      } 
                    />
                  </RadioGroup>
                </FormControl>

                {/* Flag Reason */}
                {reviewForm.decision === 'flag' && (
                  <TextField
                    label="Flag Reason *"
                    multiline
                    rows={3}
                    value={reviewForm.flagReason}
                    onChange={(e) => setReviewForm({...reviewForm, flagReason: e.target.value})}
                    placeholder="Explain why this evaluation needs attention..."
                    fullWidth
                  />
                )}

                {/* Reviewer Notes */}
                <TextField
                  label="Reviewer Notes"
                  multiline
                  rows={4}
                  value={reviewForm.reviewerNotes}
                  onChange={(e) => setReviewForm({...reviewForm, reviewerNotes: e.target.value})}
                  placeholder="Add any additional comments or observations..."
                  fullWidth
                />

                <Divider />

                {/* Action Buttons */}
                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSaveReview}
                    disabled={saving}
                    fullWidth
                  >
                    {saving ? 'Saving...' : 'Submit Review'}
                  </Button>
                </Stack>

                <Typography variant="caption" color="text.secondary">
                  * Required fields
                </Typography>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    );
  };

  return (
    <AppTheme {...props} themeComponents={xThemeComponents}>
      <CssBaseline enableColorScheme />
      <Box sx={{ display: 'flex' }}>
        <SideMenu 
          currentTab={currentTab} 
          onTabChange={setCurrentTab} 
          onLogout={handleLogout} 
          onProfileClick={handleProfileClick} 
          user={user} 
        />
        <AppNavbar />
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
            {renderReviewContent()}
          </Stack>
        </Box>
      </Box>
    </AppTheme>
  );
}