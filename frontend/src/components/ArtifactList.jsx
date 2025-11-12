// ArtifactList.jsx
import React, { useMemo, useState } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Chip, Stack, Tooltip,
  Button, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions
} from '@mui/material';
import {
  InsertDriveFile as FileIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Code as CodeIcon,
  Description as TextIcon,
  Fingerprint as FingerprintIcon,
  Info as InfoIcon,
  Download as DownloadIcon,
  DeleteOutline as DeleteIcon,
} from '@mui/icons-material';
import { artifactService } from '../services/artifactService';

const ArtifactList = ({ artifacts, onDeleted }) => {
  const [downloading, setDownloading] = useState({});
  const [deleting, setDeleting] = useState({});
  const [localArtifacts, setLocalArtifacts] = useState(artifacts || []);

  // NEW: confirmation dialog state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [targetArtifact, setTargetArtifact] = useState(null);

  // keep local copy in sync if parent changes list
  React.useEffect(() => setLocalArtifacts(artifacts || []), [artifacts]);

  const getFileIcon = (contentType) => {
    if (contentType?.startsWith('image/')) return <ImageIcon />;
    if (contentType === 'application/pdf') return <PdfIcon />;
    if (contentType?.includes('python') || contentType?.includes('text/x-python')) return <CodeIcon />;
    if (contentType?.startsWith('text/')) return <TextIcon />;
    return <FileIcon />;
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (date) => {
    if (!date) return 'Unknown';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  const getFileTypeLabel = (contentType) => {
    if (contentType?.startsWith('image/')) return 'Image';
    if (contentType === 'application/pdf') return 'PDF';
    if (contentType?.includes('python')) return 'Python';
    if (contentType?.includes('csv')) return 'CSV';
    if (contentType?.startsWith('text/')) return 'Text';
    return 'File';
  };

  const getFilenameFromHeaders = (headers, fallback) => {
    const cd = headers?.['content-disposition'] || headers?.['Content-Disposition'];
    if (!cd) return fallback;
    const match = cd.match(/filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i);
    const raw = match?.[1] || match?.[2];
    if (!raw) return fallback;
    try { return decodeURIComponent(raw); } catch { return raw; }
  };

  const handleDownload = async (artifact) => {
    setDownloading((s) => ({ ...s, [artifact.id]: true }));
    try {
      const res = await artifactService.download(artifact.id);
      const blob = new Blob(
        [res.data],
        { type: artifact.contentType || res.headers?.['content-type'] || 'application/octet-stream' }
      );
      const filename = getFilenameFromHeaders(res.headers, artifact.originalFilename || `artifact-${artifact.id}`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Download failed', e);
    } finally {
      setDownloading((s) => ({ ...s, [artifact.id]: false }));
    }
  };

  // OPEN confirm dialog
  const requestDelete = (artifact) => {
    setTargetArtifact(artifact);
    setConfirmOpen(true);
  };

  // PERFORM delete after user confirms
  const performDelete = async () => {
    if (!targetArtifact) return;
    const artifact = targetArtifact;
    setDeleting((s) => ({ ...s, [artifact.id]: true }));
    try {
      await artifactService.delete(artifact.id);
      if (typeof onDeleted === 'function') {
        onDeleted(artifact.id);
      } else {
        setLocalArtifacts((list) => list.filter((a) => a.id !== artifact.id));
      }
      setConfirmOpen(false);
      setTargetArtifact(null);
    } catch (e) {
      console.error('Delete failed', e);
    } finally {
      setDeleting((s) => ({ ...s, [artifact.id]: false }));
    }
  };

  if (!localArtifacts || localArtifacts.length === 0) {
    return (
      <Card elevation={0} sx={{ border: 1, borderColor: 'divider', p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary" mb={1}>
          No artifacts uploaded yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Upload your first artifact to get started
        </Typography>
      </Card>
    );
  }

  return (
    <>
      <Grid container spacing={2}>
        {localArtifacts.map((artifact) => (
          <Grid item xs={12} sm={6} md={4} key={artifact.id}>
            <Card
              elevation={0}
              sx={{
                height: '100%',
                border: 1, borderColor: 'divider',
                transition: 'all 0.3s',
                '&:hover': { boxShadow: 3, transform: 'translateY(-2px)' }
              }}
            >
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="flex-start" mb={2}>
                  <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: 'primary.50', color: 'primary.main', display: 'flex' }}>
                    {getFileIcon(artifact.contentType)}
                  </Box>
                  <Box flex={1} minWidth={0}>
                    <Typography variant="subtitle2" fontWeight={600} noWrap title={artifact.originalFilename}>
                      {artifact.originalFilename}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatFileSize(artifact.sizeBytes)}
                    </Typography>
                  </Box>
                </Stack>

                <Stack spacing={1} mb={2}>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Chip label={getFileTypeLabel(artifact.contentType)} size="small" color="primary" variant="outlined" />
                    {artifact.width && artifact.height && (
                      <Chip label={`${artifact.width}×${artifact.height}`} size="small" variant="outlined" />
                    )}
                    {artifact.pageCount && (
                      <Chip label={`${artifact.pageCount} pages`} size="small" variant="outlined" />
                    )}
                  </Stack>
                </Stack>

                <Box sx={{ mb: 1 }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Uploaded: {formatDate(artifact.createdAt)}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, p: 1, bgcolor: 'action.hover', borderRadius: 1, mt: 2 }}>
                  <FingerprintIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                  <Tooltip title={`Full SHA-256: ${artifact.sha256}`} arrow>
                    <Typography
                      variant="caption" color="text.secondary"
                      sx={{ fontFamily: 'monospace', fontSize: '0.7rem', cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
                    >
                      {artifact.sha256.substring(0, 16)}...
                    </Typography>
                  </Tooltip>
                  <Tooltip title="This hash ensures file integrity and detects duplicates" arrow>
                    <InfoIcon sx={{ fontSize: 14, color: 'text.disabled', ml: 'auto' }} />
                  </Tooltip>
                </Box>

                {/* Actions */}
                <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
                  <Button
                    size="small"
                    startIcon={downloading[artifact.id] ? <CircularProgress size={16} /> : <DownloadIcon />}
                    disabled={!!downloading[artifact.id]}
                    onClick={() => handleDownload(artifact)}
                    sx={{ textTransform: 'none', fontWeight: 600 }}
                  >
                    {downloading[artifact.id] ? 'Downloading…' : 'Download'}
                  </Button>

                  <Button
                    size="small"
                    color="error"
                    startIcon={deleting[artifact.id] ? <CircularProgress size={16} /> : <DeleteIcon />}
                    disabled={!!deleting[artifact.id]}
                    onClick={() => requestDelete(artifact)}
                    sx={{ textTransform: 'none', fontWeight: 600 }}
                  >
                    {deleting[artifact.id] ? 'Deleting…' : 'Delete'}
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        aria-labelledby="delete-artifact-title"
      >
        <DialogTitle id="delete-artifact-title">Delete Artifact</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete “{targetArtifact?.originalFilename}”?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} sx={{ textTransform: 'none', fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            color="error"
            onClick={performDelete}
            disabled={targetArtifact ? !!deleting[targetArtifact.id] : false}
            startIcon={targetArtifact && deleting[targetArtifact.id] ? <CircularProgress size={16} /> : null}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {targetArtifact && deleting[targetArtifact.id] ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ArtifactList;
