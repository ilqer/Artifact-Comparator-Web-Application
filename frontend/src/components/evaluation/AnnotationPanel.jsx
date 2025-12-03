import React from 'react';
import {
  Box, Paper, Typography, Stack, Chip, IconButton, Divider, Button
} from '@mui/material';
import {
  Delete as DeleteIcon, Highlight as HighlightIcon, Note as NoteIcon,
  Label as LabelIcon
} from '@mui/icons-material';

const AnnotationPanel = ({ annotations, artifacts, onDelete, readOnly }) => {
  const getArtifactTitle = (artifactId) => {
    const artifact = artifacts.find(a => a.id === artifactId);
    if (!artifact) return `Artifact ${artifactId}`;

    const typeLabels = {
      'BUG_REPORT': 'Bug Report',
      'CODE_CLONE': 'Code Clone',
      'SOLID_VIOLATION': 'SOLID Violation',
      'SNAPSHOT': 'Snapshot'
    };

    return typeLabels[artifact.artifactType] || artifact.artifactType;
  };

  const getAnnotationTypeIcon = (type) => {
    const icons = {
      'HIGHLIGHT': <HighlightIcon fontSize="small" />,
      'NOTE': <NoteIcon fontSize="small" />,
      'TAG': <LabelIcon fontSize="small" />
    };
    return icons[type] || <NoteIcon fontSize="small" />;
  };

  const getAnnotationTypeLabel = (type) => {
    const labels = {
      'HIGHLIGHT': 'Highlight',
      'NOTE': 'Note',
      'TAG': 'Tag'
    };
    return labels[type] || type;
  };

  const getAnnotationTypeColor = (type) => {
    const colors = {
      'HIGHLIGHT': 'warning',
      'NOTE': 'info',
      'TAG': 'secondary'
    };
    return colors[type] || 'default';
  };

  if (!annotations || annotations.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <NoteIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          No annotations yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Select text in the artifacts view to create annotations
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" gutterBottom fontWeight={600}>
        Annotations ({annotations.length})
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        All highlights, notes, and tags you've created for this evaluation task
      </Typography>

      <Stack spacing={2}>
        {annotations.map((annotation, index) => (
          <Paper
            key={annotation.id || index}
            elevation={0}
            sx={{
              border: 1,
              borderColor: 'divider',
              p: 2,
              transition: 'all 0.2s',
              '&:hover': { boxShadow: 2 }
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
              <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
                <Chip
                  icon={getAnnotationTypeIcon(annotation.annotationType)}
                  label={getAnnotationTypeLabel(annotation.annotationType)}
                  color={getAnnotationTypeColor(annotation.annotationType)}
                  size="small"
                />
                <Chip
                  label={getArtifactTitle(annotation.artifactId)}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  label={`Panel ${annotation.panelNumber || 1}`}
                  size="small"
                  variant="outlined"
                />
                {annotation.color && (
                  <Box
                    sx={{
                      width: 24,
                      height: 24,
                      bgcolor: annotation.color,
                      border: 1,
                      borderColor: 'divider',
                      borderRadius: 1
                    }}
                  />
                )}
              </Stack>

              {!readOnly && (
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => onDelete(annotation.id)}
                  sx={{ ml: 1 }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              )}
            </Box>

            <Divider sx={{ mb: 2 }} />

            <Typography
              variant="body2"
              sx={{
                p: 1.5,
                bgcolor: 'action.hover',
                borderRadius: 1,
                fontStyle: 'italic',
                borderLeft: 3,
                borderColor: annotation.color || 'primary.main'
              }}
            >
              "{annotation.content}"
            </Typography>

            {annotation.notes && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Notes:
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  {annotation.notes}
                </Typography>
              </Box>
            )}

            {annotation.tags && annotation.tags.length > 0 && (
              <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap" gap={1}>
                {annotation.tags.map((tag, tagIndex) => (
                  <Chip key={tagIndex} label={tag} size="small" variant="outlined" />
                ))}
              </Stack>
            )}

            {(annotation.startLine || annotation.endLine) && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Lines: {annotation.startLine || 0} - {annotation.endLine || 0}
              </Typography>
            )}

            {annotation.createdAt && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                Created: {new Date(annotation.createdAt).toLocaleString()}
              </Typography>
            )}
          </Paper>
        ))}
      </Stack>
    </Box>
  );
};

export default AnnotationPanel;
