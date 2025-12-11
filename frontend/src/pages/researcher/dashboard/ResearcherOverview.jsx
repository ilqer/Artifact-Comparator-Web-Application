import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Typography, Container, Grid, Card, CardContent, CardActions,
  Button, Chip, Stack, Divider, LinearProgress, CircularProgress, Alert,
  TextField, InputAdornment, Autocomplete
} from '@mui/material';
import {
  Add as AddIcon, Assessment as AssessmentIcon, People as PeopleIcon,
  Folder as FolderIcon, TrendingUp as TrendingUpIcon, Edit as EditIcon,
  Visibility as VisibilityIcon, BarChart as BarChartIcon,
  Search as SearchIcon, FilterList as FilterListIcon,
  Label as LabelIcon, Dashboard as DashboardIcon, 
  Quiz as QuizIcon, AutoAwesome as AutoAwesomeIcon
} from '@mui/icons-material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

import { studyService } from '../../../services/api';
import { artifactService } from '../../../services/artifactService';
import { tagService } from '../../../services/tagService';
import ArtifactUploader from '../../../components/ArtifactUploader';
import ArtifactList from '../../../components/ArtifactList';
import TagManager from '../../../components/TagManager';
import MyStudies from './MyStudies';
import QuestionnaireList from '../questionnaires/QuestionnaireList';
import AIArtifactApproval from '../AIArtifactApproval';
import AIQuestionApproval from '../AIQuestionApproval';

const ResearcherOverview = ({ user, initialTab = 0 }) => {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState(initialTab);
  const [studies, setStudies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dashboardStats, setDashboardStats] = useState(null);

  // Update tab when initialTab changes
  React.useEffect(() => {
    setCurrentTab(initialTab);
  }, [initialTab]);

  // Artifact states
  const [uploadOpen, setUploadOpen] = useState(false);
  const [artifacts, setArtifacts] = useState([]);
  const [loadingArtifacts, setLoadingArtifacts] = useState(false);

  // UC2-5: Tag and search states
  const [tagManagerOpen, setTagManagerOpen] = useState(false);
  const [availableTags, setAvailableTags] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    loadDashboardData();
    loadArtifacts();
    loadTags();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [studiesResponse, overviewResponse] = await Promise.all([
        studyService.getMyStudies(),
        studyService.getDashboardOverview()
      ]);
      setStudies(studiesResponse.data);
      setDashboardStats(overviewResponse.data);
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadStudies = async () => {
    try {
      const response = await studyService.getMyStudies();
      setStudies(response.data);
    } catch (err) {
      console.error('Error loading studies:', err);
      setError('Failed to load studies');
    }
  };

  const loadArtifacts = async () => {
    try {
      setLoadingArtifacts(true);
      const res = await artifactService.getMyArtifacts();
      setArtifacts(res.data || []);
    } catch (e) {
      console.error('Error loading artifacts:', e);
    } finally {
      setLoadingArtifacts(false);
    }
  };

  // UC2-5: Load available tags
  const loadTags = async () => {
    try {
      const res = await tagService.getAllTags();
      setAvailableTags(res.data || []);
    } catch (e) {
      console.error('Error loading tags:', e);
    }
  };

  // UC2-5: Search artifacts with filters
  const handleSearch = async () => {
    try {
      setSearching(true);
      const tagIds = selectedTags.map(t => t.id);
      const res = await tagService.searchArtifacts(
        searchTerm.trim() || null,
        tagIds.length > 0 ? tagIds : null
      );
      setArtifacts(res.data || []);
    } catch (e) {
      console.error('Error searching artifacts:', e);
      setError('Failed to search artifacts');
    } finally {
      setSearching(false);
    }
  };

  // UC2-5: Clear filters
  const handleClearFilters = async () => {
    setSearchTerm('');
    setSelectedTags([]);
    await loadArtifacts();
  };

  const handleArtifactDeleted = (id) => {
    setArtifacts((list) => list.filter((a) => a.id !== id));
  };

  const activeStudies = studies.filter(study => study.status === 'ACTIVE' && study.isActive);
  const draftStudies = studies.filter(study => study.status === 'DRAFT');

  const stats = dashboardStats ? {
    totalStudies: dashboardStats.totalStudies,
    activeStudies: dashboardStats.activeStudies,
    draftStudies: dashboardStats.draftStudies,
    totalParticipants: dashboardStats.totalParticipants,
    totalArtifacts: dashboardStats.totalArtifacts,
    averageCompletionRate: dashboardStats.averageCompletionRate,
    averageRating: dashboardStats.averageRating,
  } : {
    totalStudies: studies.length,
    activeStudies: activeStudies.length,
    draftStudies: draftStudies.length,
    totalParticipants: 0,
    totalArtifacts: artifacts.length,
    averageCompletionRate: 0,
    averageRating: 0,
  };

  const calculateProgress = (study) => {
    if (!study.startDate) return 0;
    if (!study.endDate) return 50;
    const start = new Date(study.startDate);
    const end = new Date(study.endDate);
    const now = new Date();
    if (now < start) return 0;
    if (now > end) return 100;
    const total = end - start;
    const elapsed = now - start;
    return Math.round((elapsed / total) * 100);
  };

  const formatDaysRemaining = (daysRemaining) => {
    if (daysRemaining === null || daysRemaining === undefined) return 'No deadline';
    if (daysRemaining < 0) return 'Ended';
    if (daysRemaining === 0) return 'Ends today';
    if (daysRemaining === 1) return '1 day left';
    return `${daysRemaining} days left`;
  };

  const renderOverviewTab = () => {
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      );
    }

    return (
      <>
        <Grid container spacing={3} sx={{ mb: 4 }}>
            {[
              { label: 'Total Studies', value: stats.totalStudies, icon: FolderIcon, color: 'primary', badge: `${stats.draftStudies} drafts` },
              { label: 'Active Studies', value: stats.activeStudies, icon: AssessmentIcon, color: 'success', badge: <TrendingUpIcon sx={{ fontSize: 20 }} /> },
              { label: 'Total Participants', value: stats.totalParticipants, icon: PeopleIcon, color: 'info', badge: `${stats.averageCompletionRate}% avg completion` },
              { label: 'Avg Rating', value: stats.averageRating.toFixed(1), icon: BarChartIcon, color: 'warning', badge: `out of 5.0` }
            ].map((stat, i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    border: 1,
                    borderColor: 'divider',
                    transition: 'all 0.3s',
                    '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${stat.color}.50`, display: 'flex' }}>
                        <stat.icon sx={{ fontSize: 28, color: `${stat.color}.main` }} />
                      </Box>
                      {typeof stat.badge === 'string' ? (
                        <Chip label={stat.badge} size="small" color={stat.color} variant="outlined" />
                      ) : stat.badge}
                    </Stack>
                    <Typography variant="h3" fontWeight={700} mb={0.5}>
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      {stat.label}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Card elevation={0} sx={{ mb: 4, border: 1, borderColor: 'divider' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Quick Actions
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/researcher/create-study')}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, px: 3 }}
                >
                  Create New Study
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<CloudUploadIcon />}
                  onClick={() => setUploadOpen(true)}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                >
                  Upload Artifact
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<LabelIcon />}
                  onClick={() => setTagManagerOpen(true)}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                >
                  Manage Tags
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate('/researcher/ai-generator')}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                >
                  AI Artifact Generator
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<AssessmentIcon />}
                  onClick={() => navigate('/researcher/questionnaires')}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                >
                  Manage Questionnaires
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
            {activeStudies.length > 0 ? 'Active Studies' : 'Your Studies'}
          </Typography>

          {studies.length === 0 ? (
            <Card elevation={0} sx={{ border: 1, borderColor: 'divider', p: 4, textAlign: 'center' }}>
              <Typography variant="h6" color="text.secondary" mb={2}>
                No studies yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Create your first study to get started
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/researcher/create-study')}>
                Create New Study
              </Button>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {(activeStudies.length > 0 ? activeStudies : studies).slice(0, 6).map((study) => {
                const progress = calculateProgress(study);
                return (
                  <Grid item xs={12} md={6} lg={4} key={study.id}>
                    <Card
                      elevation={0}
                      sx={{
                        height: '100%',
                        border: 1,
                        borderColor: 'divider',
                        transition: 'all 0.3s',
                        '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' }
                      }}
                    >
                      <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom fontWeight={600} noWrap title={study.title}>
                          {study.title}
                        </Typography>
                        <Stack direction="row" spacing={1} sx={{ my: 2 }}>
                          <Chip
                            label={study.status}
                            color={study.status === 'ACTIVE' ? 'success' : study.status === 'DRAFT' ? 'warning' : 'default'}
                            size="small"
                            sx={{ fontWeight: 600 }}
                          />
                          {study.endDate && (
                            <Chip label={formatDaysRemaining(study.daysRemaining)} variant="outlined" size="small" />
                          )}
                        </Stack>
                        <Box sx={{ mb: 2 }}>
                          <Stack direction="row" justifyContent="space-between" mb={0.5}>
                            <Typography variant="caption" color="text.secondary" fontWeight={500}>
                              Progress
                            </Typography>
                            <Typography variant="caption" color="text.secondary" fontWeight={600}>
                              {progress}%
                            </Typography>
                          </Stack>
                          <LinearProgress
                            variant="determinate"
                            value={progress}
                            sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover' }}
                          />
                        </Box>
                        <Divider sx={{ my: 2 }} />
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical'
                          }}
                        >
                          {study.objective || study.description || 'No description'}
                        </Typography>
                      </CardContent>
                      <Divider />
                      <CardActions sx={{ p: 2, justifyContent: 'space-between' }}>
                        <Button
                          size="small"
                          startIcon={<VisibilityIcon />}
                          onClick={() => navigate(`/researcher/study/${study.id}`)}
                          sx={{ textTransform: 'none', fontWeight: 600 }}
                        >
                          View
                        </Button>
                        <Button
                          size="small"
                          startIcon={<EditIcon />}
                          onClick={() => navigate(`/researcher/study/${study.id}/edit`)}
                          sx={{ textTransform: 'none', fontWeight: 600 }}
                          disabled={study.status === 'COMPLETED' || study.status === 'CANCELLED'}
                          title={
                            study.status === 'COMPLETED' || study.status === 'CANCELLED' 
                              ? `Cannot edit ${study.status.toLowerCase()} studies` 
                              : ''
                          }
                        >
                          Edit
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}

          {/* Upload modal */}
          <ArtifactUploader
            open={uploadOpen}
            onClose={() => setUploadOpen(false)}
            onUploaded={() => loadArtifacts()}
          />

          {/* UC2-5: Tag Manager */}
          <TagManager
            open={tagManagerOpen}
            onClose={() => setTagManagerOpen(false)}
            onTagsUpdated={loadTags}
          />

          {/* UC2-5: Uploaded artifacts section with search and filtering */}
          <Box sx={{ mt: 6 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Uploaded Artifacts
              </Typography>
            </Stack>

            {/* UC2-5: Search and filter controls */}
            <Card elevation={0} sx={{ mb: 3, border: 1, borderColor: 'divider', p: 2 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={5}>
                  <TextField
                    fullWidth
                    placeholder="Search by filename or content type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    size="small"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={5}>
                  <Autocomplete
                    multiple
                    options={availableTags}
                    value={selectedTags}
                    onChange={(e, newValue) => setSelectedTags(newValue)}
                    getOptionLabel={(option) => option.name}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Filter by tags..."
                        size="small"
                        InputProps={{
                          ...params.InputProps,
                          startAdornment: (
                            <>
                              <InputAdornment position="start">
                                <FilterListIcon />
                              </InputAdornment>
                              {params.InputProps.startAdornment}
                            </>
                          )
                        }}
                      />
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          {...getTagProps({ index })}
                          key={option.id}
                          label={option.name}
                          size="small"
                          sx={{
                            bgcolor: option.color || '#3f51b5',
                            color: '#fff',
                            fontWeight: 600
                          }}
                        />
                      ))
                    }
                  />
                </Grid>
                <Grid item xs={12} md={2}>
                  <Stack direction="row" spacing={1}>
                    <Button
                      variant="contained"
                      onClick={handleSearch}
                      disabled={searching}
                      startIcon={searching ? <CircularProgress size={16} /> : <SearchIcon />}
                      sx={{ textTransform: 'none', fontWeight: 600 }}
                      fullWidth
                    >
                      Search
                    </Button>
                    {(searchTerm || selectedTags.length > 0) && (
                      <Button
                        variant="outlined"
                        onClick={handleClearFilters}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Clear
                      </Button>
                    )}
                  </Stack>
                </Grid>
              </Grid>
            </Card>

            {loadingArtifacts ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
                <CircularProgress />
              </Box>
            ) : (
              <ArtifactList 
                artifacts={artifacts} 
                onDeleted={loadArtifacts}
                embedded 
              />
            )}
          </Box>
        </>
      );
  };

  const renderAIArtifactsTab = () => {
    return (
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
          AI Artifact Management
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.50', display: 'inline-flex', mb: 2 }}>
                  <AutoAwesomeIcon sx={{ fontSize: 28, color: 'primary.main' }} />
                </Box>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  AI Artifact Generator
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Generate artifacts using AI to accelerate your research process
                </Typography>
              </CardContent>
              <Divider />
              <CardActions sx={{ p: 2 }}>
                <Button
                  fullWidth
                  variant="contained"
                  endIcon={<AutoAwesomeIcon />}
                  onClick={() => navigate('/researcher/ai-generator')}
                  sx={{ textTransform: 'none', fontWeight: 600 }}
                >
                  Generate Artifacts
                </Button>
              </CardActions>
            </Card>
          </Grid>
        </Grid>
        
        {/* AI Artifact Approval Section */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Pending Artifact Approvals
          </Typography>
          <AIArtifactApproval embedded={true} />
        </Box>
      </Box>
    );
  };

  const renderAIQuestionsTab = () => {
    return (
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
          AI Question Management
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card elevation={0} sx={{ height: '100%', border: 1, borderColor: 'divider', transition: 'all 0.3s', '&:hover': { boxShadow: 4, transform: 'translateY(-4px)' } }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'success.50', display: 'inline-flex', mb: 2 }}>
                  <QuizIcon sx={{ fontSize: 28, color: 'success.main' }} />
                </Box>
                <Typography variant="h6" gutterBottom fontWeight={600}>
                  AI Question Generator
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Generate questionnaire questions using AI
                </Typography>
              </CardContent>
              <Divider />
              <CardActions sx={{ p: 2 }}>
                <Button
                  fullWidth
                  variant="contained"
                  endIcon={<QuizIcon />}
                  onClick={() => navigate('/researcher/ai-questions')}
                  sx={{ textTransform: 'none', fontWeight: 600 }}
                >
                  Generate Questions
                </Button>
              </CardActions>
            </Card>
          </Grid>
        </Grid>
        
        {/* AI Question Approval Section */}
        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
            Pending Question Approvals
          </Typography>
          <AIQuestionApproval embedded={true} />
        </Box>
      </Box>
    );
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Researcher Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your research studies, questionnaires, and artifacts
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Tab Content */}
      {currentTab === 0 && renderOverviewTab()}
      {currentTab === 1 && <MyStudies user={user} />}
      {currentTab === 2 && <QuestionnaireList embedded={true} />}
      {currentTab === 3 && renderAIArtifactsTab()}
      {currentTab === 4 && renderAIQuestionsTab()}
    </Container>
  );
};

export default ResearcherOverview;