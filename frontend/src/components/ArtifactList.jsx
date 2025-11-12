import React from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Chip, Stack, Tooltip,
  IconButton
} from '@mui/material';
import {
  InsertDriveFile as FileIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Code as CodeIcon,
  Description as TextIcon,
  Fingerprint as FingerprintIcon,
  Info as InfoIcon
} from '@mui/icons-material';

const ArtifactList = ({ artifacts }) => {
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
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (date) => {
    if (!date) return 'Unknown';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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

  if (!artifacts || artifacts.length === 0) {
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
    <Grid container spacing={2}>
      {artifacts.map((artifact) => (
        <Grid item xs={12} sm={6} md={4} key={artifact.id}>
          <Card
            elevation={0}
            sx={{
              height: '100%',
              border: 1,
              borderColor: 'divider',
              transition: 'all 0.3s',
              '&:hover': {
                boxShadow: 3,
                transform: 'translateY(-2px)'
              }
            }}
          >
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="flex-start" mb={2}>
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: 'primary.50',
                    color: 'primary.main',
                    display: 'flex'
                  }}
                >
                  {getFileIcon(artifact.contentType)}
                </Box>
                <Box flex={1} minWidth={0}>
                  <Typography
                    variant="subtitle2"
                    fontWeight={600}
                    noWrap
                    title={artifact.originalFilename}
                  >
                    {artifact.originalFilename}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatFileSize(artifact.sizeBytes)}
                  </Typography>
                </Box>
              </Stack>

              <Stack spacing={1} mb={2}>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                  <Chip
                    label={getFileTypeLabel(artifact.contentType)}
                    size="small"
                    color="primary"
                    variant="outlined"
                  />
                  
                  {/* Show metadata chips */}
                  {artifact.width && artifact.height && (
                    <Chip
                      label={`${artifact.width}×${artifact.height}`}
                      size="small"
                      variant="outlined"
                    />
                  )}
                  {artifact.pageCount && (
                    <Chip
                      label={`${artifact.pageCount} pages`}
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Stack>
              </Stack>

              <Box sx={{ mb: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block">
                  Uploaded: {formatDate(artifact.createdAt)}
                </Typography>
              </Box>

              {/* SHA-256 Hash Display with Tooltip */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  p: 1,
                  bgcolor: 'action.hover',
                  borderRadius: 1,
                  mt: 2
                }}
              >
                <FingerprintIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Tooltip title={`Full SHA-256: ${artifact.sha256}`} arrow>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                      fontFamily: 'monospace',
                      fontSize: '0.7rem',
                      cursor: 'pointer',
                      '&:hover': { color: 'primary.main' }
                    }}
                  >
                    {artifact.sha256.substring(0, 16)}...
                  </Typography>
                </Tooltip>
                <Tooltip title="This hash ensures file integrity and detects duplicates" arrow>
                  <InfoIcon sx={{ fontSize: 14, color: 'text.disabled', ml: 'auto' }} />
                </Tooltip>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export default ArtifactList;