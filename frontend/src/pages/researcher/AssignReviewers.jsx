// src/pages/researcher/AssignReviewers.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Divider,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Checkbox,
  Snackbar,
  CssBaseline,
  AppBar,
  Toolbar,
  IconButton,
} from '@mui/material';

import {
  ArrowBack as ArrowBackIcon,
  Person as PersonIcon,
  Send as SendIcon,
  CheckCircle as CheckCircleIcon,
  Group as GroupIcon,
} from '@mui/icons-material';
import AppTheme from '../../shared-theme/AppTheme';
import ColorModeSelect from '../../shared-theme/ColorModeSelect';
import { userService, studyService, reviewerAssignmentService } from '../../services/api';

const AssignReviewers = () => {
  const navigate = useNavigate();
  const { studyId } = useParams();

  const [study, setStudy] = useState(null);
  const [reviewers, setReviewers] = useState([]);
  const [selectedReviewerIds, setSelectedReviewerIds] = useState([]);

  // YENİ: bu study için zaten atanmış reviewer id’leri
  const [alreadyAssignedIds, setAlreadyAssignedIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });
  const [resultDialog, setResultDialog] = useState(null); // basit text için

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studyId]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      // Study, kullanıcılar ve mevcut reviewer assignment’larını birlikte çek
      const [studyRes, usersRes, assignmentsRes] = await Promise.all([
        studyService.getStudyById(studyId),
        userService.getAllUsers(),
        reviewerAssignmentService.getAssignmentsByStudy(studyId),
      ]);

      setStudy(studyRes.data);

      // Sadece aktif REVIEWER rolündekiler
      const reviewerList = usersRes.data.filter(
        (u) => u.role === 'REVIEWER' && u.active
      );
      setReviewers(reviewerList);

      const assignments = assignmentsRes.data || [];
      // DTO’da reviewerId var
      const assignedIds = assignments.map((a) => a.reviewerId);
      setAlreadyAssignedIds(assignedIds);

      // Select edilmişler sadece "yeni"ler olsun; zaten atanmışlar listede hiç seçili tutulmasın
      setSelectedReviewerIds((prev) =>
        prev.filter((id) => !assignedIds.includes(id))
      );
    } catch (err) {
      console.error('Error loading reviewers/study/assignments:', err);
      setError(
        err.response?.data?.message || 'Failed to load study or reviewers'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggleReviewer = (id) => {
    // zaten assign edilmişse togglanamaz
    if (alreadyAssignedIds.includes(id)) return;

    setSelectedReviewerIds((prev) =>
      prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    // sadece assign edilmemiş reviewer’lar selectable
    const selectableIds = reviewers
      .filter((r) => !alreadyAssignedIds.includes(r.id))
      .map((r) => r.id);

    if (selectedReviewerIds.length === selectableIds.length) {
      setSelectedReviewerIds([]);
    } else {
      setSelectedReviewerIds(selectableIds);
    }
  };

  const handleSubmit = async () => {
    // güvenlik: sadece yeni reviewer’ları gönder
    const reviewerIdsToSend = selectedReviewerIds.filter(
      (id) => !alreadyAssignedIds.includes(id)
    );

    if (reviewerIdsToSend.length === 0) {
      setError('Please select at least one new reviewer');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        studyId: Number(studyId),
        reviewerIds: reviewerIdsToSend,
      };

      const res = await reviewerAssignmentService.assignReviewersToStudy(
        payload
      );

      setResultDialog(res.data);
      setSelectedReviewerIds([]);

      setSnackbar({
        open: true,
        message: res.data.message || 'Reviewers assigned successfully',
        severity: 'success',
      });

      // Yeni assignment’lar geldi, listeyi güncelle
      await loadData();
    } catch (err) {
      console.error('Error assigning reviewers:', err);
      const msg =
        err.response?.data?.message || 'Failed to assign reviewers to study';
      setError(msg);
      setSnackbar({
        open: true,
        message: msg,
        severity: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseSnackbar = () =>
    setSnackbar((prev) => ({ ...prev, open: false }));

  if (loading) {
    return (
      <AppTheme>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
          }}
        >
          <CircularProgress />
        </Box>
      </AppTheme>
    );
  }

  if (!study) {
    return (
      <AppTheme>
        <Container maxWidth="md" sx={{ mt: 8 }}>
          <Alert severity="error">
            {error || 'Study not found or failed to load'}
          </Alert>
          <Button onClick={() => navigate(-1)} sx={{ mt: 2 }}>
            Go Back
          </Button>
        </Container>
      </AppTheme>
    );
  }

  return (
    <AppTheme>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar position="fixed" color="default" elevation={0}>
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              onClick={() => navigate(-1)}
              sx={{ mr: 1 }}
            >
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
              Assign Reviewers to Study
            </Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flexGrow: 1, p: 3, minHeight: '100vh' }}>
          <Toolbar />
          <Container maxWidth="lg">
            {error && (
              <Alert
                severity="error"
                sx={{ mb: 3 }}
                onClose={() => setError('')}
              >
                {error}
              </Alert>
            )}

            <Stack spacing={3}>
              {/* Study info */}
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Study Details
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Typography variant="body2">
                    <strong>Title:</strong> {study.title}
                  </Typography>
                  {study.description && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      <strong>Description:</strong> {study.description}
                    </Typography>
                  )}
                  <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                    <Chip label={study.status} size="small" />
                    {study.maxParticipants && (
                      <Chip
                        label={`Max Participants: ${study.maxParticipants}`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Stack>
                </CardContent>
              </Card>

              {/* Reviewer selection */}
              <Card>
                <CardContent>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ mb: 2 }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <GroupIcon />
                      <Typography variant="h6">
                        Select Reviewers ({selectedReviewerIds.length} selected)
                      </Typography>
                    </Stack>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={handleSelectAll}
                    >
                      {(() => {
                        const selectableCount = reviewers.filter(
                          (r) => !alreadyAssignedIds.includes(r.id)
                        ).length;
                        return selectedReviewerIds.length === selectableCount
                          ? 'Deselect All'
                          : 'Select All';
                      })()}
                    </Button>
                  </Stack>
                  <Divider sx={{ mb: 2 }} />

                  {reviewers.length === 0 ? (
                    <Alert severity="info">No active reviewers found</Alert>
                  ) : (
                    <Paper
                      variant="outlined"
                      sx={{ maxHeight: 400, overflow: 'auto' }}
                    >
                      <List>
                        {reviewers.map((reviewer) => {
                          const isAlreadyAssigned = alreadyAssignedIds.includes(
                            reviewer.id
                          );
                          const isSelected = selectedReviewerIds.includes(
                            reviewer.id
                          );

                          return (
                            <ListItem
                              key={reviewer.id}
                              button={!isAlreadyAssigned}
                              onClick={() => handleToggleReviewer(reviewer.id)}
                              selected={isSelected}
                            >
                              <ListItemIcon>
                                <Checkbox
                                  edge="start"
                                  checked={isAlreadyAssigned || isSelected}
                                  disabled={isAlreadyAssigned}
                                  tabIndex={-1}
                                  disableRipple
                                />
                              </ListItemIcon>
                              <ListItemIcon>
                                <PersonIcon />
                              </ListItemIcon>
                              <ListItemText
                                primary={
                                  <Stack
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                  >
                                    <Typography>{reviewer.fullName}</Typography>
                                    {isAlreadyAssigned && (
                                      <Chip
                                        size="small"
                                        label="Already assigned"
                                        variant="outlined"
                                      />
                                    )}
                                  </Stack>
                                }
                                secondary={reviewer.email}
                              />
                            </ListItem>
                          );
                        })}
                      </List>
                    </Paper>
                  )}
                </CardContent>
              </Card>

              {/* Actions */}
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={() => navigate(-1)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  startIcon={
                    submitting ? <CircularProgress size={20} /> : <SendIcon />
                  }
                  onClick={handleSubmit}
                  disabled={
                    submitting ||
                    selectedReviewerIds.filter(
                      (id) => !alreadyAssignedIds.includes(id)
                    ).length === 0
                  }
                >
                  {submitting ? 'Assigning...' : 'Assign Reviewers'}
                </Button>
              </Stack>

              {/* Basit sonuç kutusu */}
              {resultDialog && (
                <Alert
                  severity="success"
                  icon={<CheckCircleIcon />}
                  sx={{ mt: 2 }}
                  onClose={() => setResultDialog(null)}
                >
                  {resultDialog.message}
                  {typeof resultDialog.assignedCount === 'number' && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="body2">
                        Assigned: {resultDialog.assignedCount}
                      </Typography>
                      {resultDialog.alreadyAssignedCount > 0 && (
                        <Typography variant="body2">
                          Already assigned:{' '}
                          {resultDialog.alreadyAssignedCount} (
                          {resultDialog.alreadyAssignedReviewers?.join(', ')})
                        </Typography>
                      )}
                    </Box>
                  )}
                </Alert>
              )}
            </Stack>
          </Container>
        </Box>
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </AppTheme>
  );
};

export default AssignReviewers;
