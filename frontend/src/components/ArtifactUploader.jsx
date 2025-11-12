import React, { useRef, useState } from 'react';
import { Box, Button, Dialog, DialogTitle, DialogContent, DialogActions, Typography, LinearProgress, Stack, Alert, Chip } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { artifactService } from '../services/artifactService';

// keep in sync with backend allowed types & size
const ALLOWED_MIME = [
  'image/jpeg','image/png','image/webp','application/pdf','text/plain','text/csv','application/zip'
];
const MAX_SIZE_MB = 100;

export default function ArtifactUploader({ open, onClose, onUploaded }) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState([]);
  const [uploading, setUploading] = useState(false);

  const validate = (fileList) => {
    const errs = [];
    const ok = [];
    Array.from(fileList).forEach(f => {
      if (!ALLOWED_MIME.includes(f.type)) {
        errs.push(`${f.name}: unsupported type (${f.type || 'unknown'})`);
      } else if (f.size > MAX_SIZE_MB * 1024 * 1024) {
        errs.push(`${f.name}: exceeds ${MAX_SIZE_MB}MB`);
      } else {
        ok.push(f);
      }
    });
    setErrors(errs);
    setFiles(ok);
  };

  const onPick = (e) => validate(e.target.files);

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploading(true);
    try {
      const res = await artifactService.upload(files);
      onUploaded?.(res.data); // list of saved artifacts
      setFiles([]);
      setErrors([]);
      onClose();
    } catch (e) {
      setErrors([e?.response?.data?.message || 'Upload failed']);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onClose={uploading ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Upload Artifact(s)</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ALLOWED_MIME.join(',')}
            style={{ display: 'none' }}
            onChange={onPick}
          />
          <Button
            variant="outlined"
            startIcon={<CloudUploadIcon />}
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            sx={{ textTransform: 'none', borderRadius: 2 }}
          >
            Choose files
          </Button>

          {files.length > 0 && (
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>Ready to upload</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {files.map((f) => (
                  <Chip key={f.name} label={`${f.name} • ${(f.size/1024/1024).toFixed(1)}MB`} variant="outlined" />
                ))}
              </Stack>
            </Box>
          )}

          {errors.length > 0 && (
            <Alert severity="error">
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>Some files were rejected:</Typography>
              <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
                {errors.map((er, i) => <li key={i}>{er}</li>)}
              </ul>
            </Alert>
          )}

          {uploading && <LinearProgress />}
          <Typography variant="caption" color="text.secondary">
            Allowed: JPG, PNG, WEBP, PDF, TXT, CSV, ZIP • Max {MAX_SIZE_MB}MB each
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={uploading} sx={{ textTransform: 'none' }}>Cancel</Button>
        <Button onClick={handleUpload} disabled={uploading || files.length === 0} variant="contained" sx={{ textTransform: 'none', borderRadius: 2 }}>
          Upload
        </Button>
      </DialogActions>
    </Dialog>
  );
}
