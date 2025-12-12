import React, { useEffect, useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Stack,
  Card,
  CardContent,
  Grid,
  TextField,
  InputAdornment,
  Button,
  Chip,
  CircularProgress
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterListIcon,
  CloudUpload as CloudUploadIcon,
  Folder as FolderIcon
} from '@mui/icons-material';
import Autocomplete from '@mui/material/Autocomplete';

import ArtifactUploader from '../../../components/ArtifactUploader';
import ArtifactList from '../../../components/ArtifactList';
import { artifactService } from '../../../services/artifactService';
import { tagService } from '../../../services/tagService';

const ResearcherArtifacts = () => {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [artifacts, setArtifacts] = useState([]);
  const [totalArtifacts, setTotalArtifacts] = useState(0);
  const [loadingArtifacts, setLoadingArtifacts] = useState(false);
  const [error, setError] = useState('');

  const [availableTags, setAvailableTags] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    loadArtifacts();
    loadTags();
  }, []);

  const loadArtifacts = async () => {
    try {
      setLoadingArtifacts(true);
      setError('');
      const res = await artifactService.getMyArtifacts();
      const list = res.data || [];
      setArtifacts(list);
      setTotalArtifacts(list.length);
    } catch (e) {
      console.error('Error loading artifacts:', e);
      setError('Failed to load artifacts');
    } finally {
      setLoadingArtifacts(false);
    }
  };

  const loadTags = async () => {
    try {
      const res = await tagService.getAllTags();
      setAvailableTags(res.data || []);
    } catch (e) {
      console.error('Error loading tags:', e);
    }
  };

  const handleSearch = async () => {
    try {
      setSearching(true);
      const tagIds = selectedTags.map(t => t.id);
      const res = await tagService.searchArtifacts(
        searchTerm.trim() || null,
        tagIds.length > 0 ? tagIds : null
      );
      setArtifacts(res.data || []);
      // totalArtifacts aynı kalsın: tüm artifact sayısı
    } catch (e) {
      console.error('Error searching artifacts:', e);
      setError('Failed to search artifacts');
    } finally {
      setSearching(false);
    }
  };

  const handleClearFilters = async () => {
    setSearchTerm('');
    setSelectedTags([]);
    await loadArtifacts();
  };

  const handleUploaded = async () => {
    await loadArtifacts();
    setUploadOpen(false);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <FolderIcon />
          Artifacts
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View, upload, and filter your artifacts.
        </Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card elevation={0} sx={{ border: 1, borderColor: 'divider', mb: 3 }}>
            <CardContent>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    Your Artifacts
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total: <strong>{totalArtifacts}</strong>
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  startIcon={<CloudUploadIcon />}
                  onClick={() => setUploadOpen(true)}
                  sx={{ textTransform: 'none', fontWeight: 600 }}
                >
                  Upload Artifact
                </Button>
              </Stack>
            </CardContent>
          </Card>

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

          {error && (
            <Box sx={{ mt: 2 }}>
              <Typography color="error" variant="body2">
                {error}
              </Typography>
            </Box>
          )}
        </Grid>
      </Grid>

      <ArtifactUploader
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={handleUploaded}
      />
    </Container>
  );
};

export default ResearcherArtifacts;
