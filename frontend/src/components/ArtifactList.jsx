import React from 'react';
import { Grid, Card, CardContent, Typography, Stack, Chip, Divider, Tooltip } from '@mui/material';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';

export default function ArtifactList({ artifacts }) {
  if (!artifacts || artifacts.length === 0) {
    return (
      <Card elevation={0} sx={{ border: 1, borderColor: 'divider', p: 3 }}>
        <Typography variant="body2" color="text.secondary">No artifacts uploaded yet.</Typography>
      </Card>
    );
  }

  return (
    <Grid container spacing={2}>
      {artifacts.map(a => (
        <Grid item xs={12} md={6} lg={4} key={a.id}>
          <Card elevation={0} sx={{ border: 1, borderColor: 'divider', height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <InsertDriveFileIcon />
                <Tooltip title={a.originalFilename}>
                  <Typography variant="subtitle1" fontWeight={600} noWrap>{a.originalFilename}</Typography>
                </Tooltip>
              </Stack>
              <Stack direction="row" spacing={1} sx={{ mb: 1 }} flexWrap="wrap" useFlexGap>
                <Chip size="small" label={a.contentType || 'unknown'} />
                <Chip size="small" label={`${(a.sizeBytes/1024/1024).toFixed(2)} MB`} />
                {a.pageCount != null && <Chip size="small" label={`${a.pageCount} pages`} />}
                {a.width && a.height && <Chip size="small" label={`${a.width}×${a.height}`} />}
              </Stack>
              <Typography variant="caption" color="text.secondary">SHA-256</Typography>
              <Typography variant="caption" sx={{ display: 'block', wordBreak: 'break-all' }}>{a.sha256}</Typography>
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="caption" color="text.secondary">Uploaded {new Date(a.createdAt).toLocaleString()}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
