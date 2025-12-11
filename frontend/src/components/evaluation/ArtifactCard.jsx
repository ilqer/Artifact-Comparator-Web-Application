import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography
} from '@mui/material';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import CodeIcon from '@mui/icons-material/Code';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import EditIcon from '@mui/icons-material/Edit';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import DeleteIcon from '@mui/icons-material/Delete';
import axios from 'axios';

const isImage = (mimeType = '') => mimeType.startsWith('image/');
const isPdf = (mimeType = '') => mimeType === 'application/pdf';
const isText = (mimeType = '') => mimeType.startsWith('text/') || mimeType.includes('json');
const isCode = (mimeType = '') => mimeType.includes('javascript') ||
  mimeType.includes('java') ||
  mimeType.includes('python') ||
  mimeType.includes('typescript') ||
  mimeType.includes('text/x-') ||
  mimeType.includes('csharp') ||
  mimeType.includes('c+') ||
  mimeType.includes('xml');

const normalizeAnnotations = (annotationList, artifactId) => {
  if (!Array.isArray(annotationList)) {
    return [];
  }
  return annotationList
    .filter((annotation) => {
      const targetId = annotation?.artifactId || annotation?.artifact?.id || annotation?.artifactUUID;
      return !artifactId || (targetId && String(targetId) === String(artifactId));
    })
    .map((annotation) => {
      const range = annotation.range || (annotation.startOffset != null && annotation.endOffset != null
        ? { start: annotation.startOffset, end: annotation.endOffset }
        : null);
      const region = annotation.region || (annotation.coordinates ? {
        x: annotation.coordinates.x,
        y: annotation.coordinates.y,
        width: annotation.coordinates.width,
        height: annotation.coordinates.height
      } : null);
      const tags = Array.isArray(annotation.tags)
        ? annotation.tags
        : annotation.tags
          ? String(annotation.tags).split(',').map((tag) => tag.trim()).filter(Boolean)
          : [];
      return {
        ...annotation,
        id: annotation.id || annotation.annotationId || annotation.uuid || `${annotation.artifactId}-${annotation.startLine || ''}-${annotation.startOffset || ''}`,
        artifactId: annotation.artifactId || artifactId,
        text: annotation.text || annotation.content || '',
        tags,
        range,
        region,
        annotationType: annotation.annotationType || (region ? 'REGION' : 'HIGHLIGHT')
      };
    });
};

const buildSegments = (content = '', annotations = []) => {
  if (!content || !annotations.length) {
    return [{ text: content, highlight: false }];
  }
  const text = String(content);
  const sorted = annotations
    .filter((annotation) => annotation.range && annotation.range.start != null && annotation.range.end != null)
    .sort((a, b) => (a.range.start || 0) - (b.range.start || 0));

  const segments = [];
  let cursor = 0;
  sorted.forEach((annotation) => {
    const start = Math.max(0, annotation.range.start);
    const end = Math.min(text.length, annotation.range.end);
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlight: false });
    }
    segments.push({
      text: text.slice(start, end),
      highlight: true,
      annotation
    });
    cursor = end;
  });
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlight: false });
  }
  return segments;
};

const ArtifactCard = ({
  artifact,
  annotations = [],
  allowHighlight = false,
  allowAnnotation = false,
  allowTagging = false,
  readOnly = false,
  onStartHighlight,
  onFinishHighlight,
  onDeleteAnnotation,
  onUpdateAnnotation,
  onTagAnnotation
}) => {
  const artifactId = artifact?.artifactId || artifact?.id;
  const [preview, setPreview] = useState({ status: 'idle', content: null });
  const textRef = useRef(null);
  const regionRef = useRef(null);
  const [dragState, setDragState] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;

    const loadPreview = async () => {
      if (!artifact?.url) {
        setPreview({ status: 'idle', content: null });
        return;
      }

      if (isImage(artifact.mimeType)) {
        setPreview({ status: 'ready', content: artifact.url });
        return;
      }

      if (isPdf(artifact.mimeType)) {
        try {
          setPreview({ status: 'loading', content: null });
          const response = await axios.get(artifact.url, {
            responseType: 'blob',
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          if (cancelled) return;
          objectUrl = URL.createObjectURL(response.data);
          setPreview({ status: 'ready', content: objectUrl });
        } catch (error) {
          if (!cancelled) {
            setPreview({ status: 'error', content: null });
          }
        }
        return;
      }

      if (isText(artifact.mimeType) || isCode(artifact.mimeType)) {
        try {
          setPreview({ status: 'loading', content: null });
          const response = await axios.get(artifact.url, {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
          });
          if (!cancelled) {
            setPreview({ status: 'ready', content: response.data });
          }
        } catch (error) {
          if (!cancelled) {
            setPreview({ status: 'error', content: null });
          }
        }
        return;
      }

      setPreview({ status: 'idle', content: null });
    };

    loadPreview();

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [artifact?.url, artifact?.mimeType]);

  const artifactAnnotations = useMemo(
    () => normalizeAnnotations(annotations, artifactId),
    [annotations, artifactId]
  );

  const textSegments = useMemo(() => (
    preview.status === 'ready' && (isText(artifact.mimeType) || isCode(artifact.mimeType))
      ? buildSegments(preview.content, artifactAnnotations)
      : [{ text: preview.content, highlight: false }]
  ), [preview, artifact.mimeType, artifactAnnotations]);

  const handleTextMouseDown = (event) => {
    if (!allowHighlight || readOnly || !textRef.current) return;
    if (!textRef.current.contains(event.target)) return;
    onStartHighlight?.({
      artifactId,
      artifactDisplayName: artifact.displayName,
      type: 'text'
    });
  };

  const handleTextMouseUp = () => {
    if (!allowHighlight || readOnly || !textRef.current) return;
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const text = selection.toString();
    if (!text.trim()) return;

    const range = selection.getRangeAt(0);
    if (!textRef.current.contains(range.commonAncestorContainer)) {
      return;
    }
    const startRange = range.cloneRange();
    startRange.selectNodeContents(textRef.current);
    startRange.setEnd(range.startContainer, range.startOffset);
    const start = startRange.toString().length;
    const end = start + text.length;
    selection.removeAllRanges();

    onFinishHighlight?.({
      artifactId,
      artifactDisplayName: artifact.displayName,
      range: { start, end },
      text,
      mimeType: artifact.mimeType
    });
  };

  const handleRegionPointerDown = (event) => {
    if (!allowAnnotation || readOnly || !regionRef.current) return;
    if (event.button !== 0) return;
    const rect = regionRef.current.getBoundingClientRect();
    const startX = event.clientX - rect.left;
    const startY = event.clientY - rect.top;
    setDragState({ startX, startY, currentX: startX, currentY: startY, rect });
    onStartHighlight?.({
      artifactId,
      artifactDisplayName: artifact.displayName,
      type: 'region'
    });
    event.preventDefault();
  };

  const handleRegionPointerMove = (event) => {
    if (!dragState) return;
    const currentX = event.clientX - dragState.rect.left;
    const currentY = event.clientY - dragState.rect.top;
    setDragState({ ...dragState, currentX, currentY });
  };

  const commitRegion = () => {
    if (!dragState || !regionRef.current) return;
    const { startX, startY, currentX, currentY, rect } = dragState;
    setDragState(null);
    const width = currentX - startX;
    const height = currentY - startY;
    if (Math.abs(width) < 8 || Math.abs(height) < 8) {
      return;
    }
    const normalized = {
      x: Math.min(startX, currentX) / rect.width,
      y: Math.min(startY, currentY) / rect.height,
      width: Math.abs(width) / rect.width,
      height: Math.abs(height) / rect.height
    };
    onFinishHighlight?.({
      artifactId,
      artifactDisplayName: artifact.displayName,
      region: normalized,
      mimeType: artifact.mimeType
    });
  };

  const handleRegionPointerUp = () => {
    if (!dragState) return;
    commitRegion();
  };

  const handleRegionPointerLeave = () => {
    if (!dragState) return;
    commitRegion();
  };

  const handleAnnotationAction = (event, annotation, action = 'edit') => {
    event.preventDefault();
    event.stopPropagation();
    if (action === 'delete') {
      if (readOnly) return;
      onDeleteAnnotation?.(annotation.id);
      return;
    }
    if (action === 'tag') {
      if (!allowTagging || readOnly) return;
      const nextTags = window.prompt(
        'Enter tags separated by commas',
        (annotation.tags || []).join(', ')
      );
      if (nextTags !== null) {
        const parsed = nextTags.split(',').map((tag) => tag.trim()).filter(Boolean);
        onTagAnnotation?.(annotation.id, parsed);
      }
      return;
    }
    onUpdateAnnotation?.(annotation);
  };

  const renderTextPreview = () => {
    if (preview.status === 'loading') {
      return (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <CircularProgress size={24} />
          <Typography variant="caption" display="block" sx={{ mt: 1 }}>
            Loading preview...
          </Typography>
        </Box>
      );
    }
    if (preview.status === 'error') {
      return <Alert severity="error">Unable to load content preview.</Alert>;
    }
    return (
      <Box
        ref={textRef}
        component="pre"
        onMouseDown={handleTextMouseDown}
        onMouseUp={handleTextMouseUp}
        sx={{
          p: 2,
          bgcolor: 'grey.900',
          color: 'grey.100',
          borderRadius: 1,
          maxHeight: 360,
          overflow: 'auto',
          fontFamily: 'monospace',
          fontSize: 12,
          whiteSpace: 'pre-wrap',
          cursor: allowHighlight && !readOnly ? 'text' : 'default'
        }}
      >
        {textSegments.map((segment, index) => {
          if (!segment.highlight) {
            return <React.Fragment key={`plain-${index}`}>{segment.text}</React.Fragment>;
          }
          return (
            <Tooltip
              key={`${segment.annotation.id}-${index}`}
              title={segment.annotation.text || 'Annotation'}
            >
              <Box
                component="span"
                sx={{
                  backgroundColor: 'rgba(255, 235, 59, 0.6)',
                  borderRadius: 0.5,
                  px: 0.25,
                  cursor: readOnly ? 'default' : 'pointer'
                }}
                onDoubleClick={(event) => handleAnnotationAction(event, segment.annotation, 'edit')}
                onContextMenu={(event) => handleAnnotationAction(event, segment.annotation, 'delete')}
                onClick={(event) => {
                  if (event.shiftKey) {
                    handleAnnotationAction(event, segment.annotation, 'tag');
                  }
                }}
              >
                {segment.text}
              </Box>
            </Tooltip>
          );
        })}
      </Box>
    );
  };

  const renderVisualPreview = () => {
    if (preview.status === 'loading') {
      return (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <CircularProgress size={24} />
          <Typography variant="caption" display="block" sx={{ mt: 1 }}>
            Loading artifact...
          </Typography>
        </Box>
      );
    }
    if (preview.status === 'error') {
      return (
        <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
          <Typography variant="body2">Preview not available.</Typography>
        </Box>
      );
    }
    return (
      <Box
        ref={regionRef}
        sx={{
          position: 'relative',
          borderRadius: 1,
          overflow: 'hidden',
          minHeight: 240,
          bgcolor: 'grey.900'
        }}
        onMouseDown={handleRegionPointerDown}
        onMouseMove={handleRegionPointerMove}
        onMouseUp={handleRegionPointerUp}
        onMouseLeave={handleRegionPointerLeave}
      >
        {isImage(artifact.mimeType) && (
          <Box
            component="img"
            src={preview.content}
            alt={artifact.displayName}
            sx={{ width: '100%', display: 'block' }}
          />
        )}
        {isPdf(artifact.mimeType) && preview.content && (
          <Box
            component="object"
            data={preview.content}
            type="application/pdf"
            sx={{ width: '100%', height: 360, border: 0 }}
          />
        )}
        {dragState && (
          <Box
            sx={{
              position: 'absolute',
              border: '2px dashed',
              borderColor: 'warning.main',
              backgroundColor: 'rgba(255, 193, 7, 0.25)',
              left: `${Math.min(dragState.startX, dragState.currentX)}px`,
              top: `${Math.min(dragState.startY, dragState.currentY)}px`,
              width: `${Math.abs(dragState.currentX - dragState.startX)}px`,
              height: `${Math.abs(dragState.currentY - dragState.startY)}px`,
              pointerEvents: 'none'
            }}
          />
        )}
        {artifactAnnotations
          .filter((annotation) => annotation.region)
          .map((annotation) => (
            <Tooltip
              key={annotation.id}
              title={annotation.text || 'Annotation'}
            >
              <Box
                sx={{
                  position: 'absolute',
                  border: '2px solid',
                  borderColor: 'primary.main',
                  backgroundColor: 'rgba(33, 150, 243, 0.15)',
                  left: `${annotation.region.x * 100}%`,
                  top: `${annotation.region.y * 100}%`,
                  width: `${annotation.region.width * 100}%`,
                  height: `${annotation.region.height * 100}%`,
                  cursor: readOnly ? 'default' : 'pointer'
                }}
                onDoubleClick={(event) => handleAnnotationAction(event, annotation, 'edit')}
                onContextMenu={(event) => handleAnnotationAction(event, annotation, 'delete')}
                onClick={(event) => {
                  if (event.shiftKey) {
                    handleAnnotationAction(event, annotation, 'tag');
                  }
                }}
              >
                {!readOnly && (
                  <Box
                    sx={{
                      position: 'absolute',
                      right: 4,
                      top: 4,
                      display: 'flex',
                      gap: 0.5
                    }}
                  >
                    <IconButton
                      size="small"
                      onClick={(event) => handleAnnotationAction(event, annotation, 'edit')}
                    >
                      <EditIcon fontSize="inherit" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={(event) => handleAnnotationAction(event, annotation, 'delete')}
                    >
                      <DeleteIcon fontSize="inherit" />
                    </IconButton>
                    {allowTagging && (
                      <IconButton
                        size="small"
                        onClick={(event) => handleAnnotationAction(event, annotation, 'tag')}
                      >
                        <LocalOfferIcon fontSize="inherit" />
                      </IconButton>
                    )}
                  </Box>
                )}
              </Box>
            </Tooltip>
          ))}
      </Box>
    );
  };

  const renderPreview = () => {
    if (isText(artifact.mimeType) || isCode(artifact.mimeType)) {
      return renderTextPreview();
    }
    if (isImage(artifact.mimeType) || isPdf(artifact.mimeType)) {
      return renderVisualPreview();
    }
    return (
      <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
        <InsertDriveFileIcon sx={{ fontSize: 48, mb: 1 }} />
        <Typography variant="body2">Preview not supported. Use the open button.</Typography>
      </Box>
    );
  };

  const getIcon = () => {
    if (isImage(artifact.mimeType)) return <ImageIcon />;
    if (isPdf(artifact.mimeType)) return <PictureAsPdfIcon />;
    if (isCode(artifact.mimeType)) return <CodeIcon />;
    if (isText(artifact.mimeType)) return <DescriptionIcon />;
    return <InsertDriveFileIcon />;
  };

  return (
    <Card variant="outlined" sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardHeader
        avatar={getIcon()}
        title={artifact.displayName || 'Artifact'}
        subheader={artifact.mimeType || 'Unknown type'}
      />
      <CardContent sx={{ flexGrow: 1 }}>
        {renderPreview()}
      </CardContent>
      <CardActions>
        {artifact.url && (
          <Button
            size="small"
            variant="outlined"
            href={artifact.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open
          </Button>
        )}
      </CardActions>
    </Card>
  );
};

ArtifactCard.propTypes = {
  artifact: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    artifactId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    displayName: PropTypes.string,
    mimeType: PropTypes.string,
    url: PropTypes.string
  }).isRequired,
  annotations: PropTypes.arrayOf(PropTypes.object),
  allowHighlight: PropTypes.bool,
  allowAnnotation: PropTypes.bool,
  allowTagging: PropTypes.bool,
  readOnly: PropTypes.bool,
  onStartHighlight: PropTypes.func,
  onFinishHighlight: PropTypes.func,
  onDeleteAnnotation: PropTypes.func,
  onUpdateAnnotation: PropTypes.func,
  onTagAnnotation: PropTypes.func
};

export default ArtifactCard;
