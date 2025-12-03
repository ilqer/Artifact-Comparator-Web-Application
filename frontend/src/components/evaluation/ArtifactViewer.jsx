import React, { useState, useRef, useEffect } from 'react';
import {
  Box, Paper, Typography, Divider, IconButton, Tooltip, Stack, Chip, Button,
  ToggleButtonGroup, ToggleButton
} from '@mui/material';
import {
  ZoomIn, ZoomOut, ZoomOutMap, ViewColumn, ViewDay, ViewModule,
  Image as ImageIcon
} from '@mui/icons-material';
import { Allotment } from 'allotment';
import 'allotment/dist/style.css';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import PdfArtifactViewer from './PdfArtifactViewer';

const ArtifactViewer = ({ artifacts, layoutMode, onAnnotationCreate, annotations, readOnly }) => {
  // State for panel management
  const [selectedText, setSelectedText] = useState(null);
  const [selectionInfo, setSelectionInfo] = useState(null);
  const [currentLayout, setCurrentLayout] = useState(layoutMode);

  // Per-panel zoom and scroll state
  const [panelStates, setPanelStates] = useState(() => {
    const initialStates = {};
    (artifacts || []).forEach((_, index) => {
      initialStates[index] = {
        zoom: 1.0,
        scrollTop: 0,
        scrollLeft: 0
      };
    });
    return initialStates;
  });

  // Refs for scroll position tracking
  const panelRefs = useRef({});

  // Update layout when prop changes
  useEffect(() => {
    setCurrentLayout(layoutMode);
  }, [layoutMode]);

  // Save scroll positions before layout change
  useEffect(() => {
    Object.keys(panelRefs.current).forEach(key => {
      const ref = panelRefs.current[key];
      if (ref) {
        setPanelStates(prev => ({
          ...prev,
          [key]: {
            ...prev[key],
            scrollTop: ref.scrollTop,
            scrollLeft: ref.scrollLeft
          }
        }));
      }
    });
  }, [currentLayout]);

  // Restore scroll positions after layout change
  useEffect(() => {
    Object.keys(panelRefs.current).forEach(key => {
      const ref = panelRefs.current[key];
      const state = panelStates[key];
      if (ref && state) {
        ref.scrollTop = state.scrollTop;
        ref.scrollLeft = state.scrollLeft;
      }
    });
  });

  const handleZoomIn = (panelIndex) => {
    setPanelStates(prev => ({
      ...prev,
      [panelIndex]: {
        ...prev[panelIndex],
        zoom: Math.min((prev[panelIndex]?.zoom || 1.0) + 0.1, 3.0)
      }
    }));
  };

  const handleZoomOut = (panelIndex) => {
    setPanelStates(prev => ({
      ...prev,
      [panelIndex]: {
        ...prev[panelIndex],
        zoom: Math.max((prev[panelIndex]?.zoom || 1.0) - 0.1, 0.5)
      }
    }));
  };

  const handleZoomReset = (panelIndex) => {
    setPanelStates(prev => ({
      ...prev,
      [panelIndex]: {
        ...prev[panelIndex],
        zoom: 1.0
      }
    }));
  };

  const handleLayoutChange = (event, newLayout) => {
    if (newLayout !== null) {
      setCurrentLayout(newLayout);
    }
  };

  const handleTextSelection = (artifactId, panelNumber) => {
    if (readOnly) return;

    const selection = window.getSelection();
    const text = selection.toString();

    if (text.trim().length > 0) {
      setSelectedText(text);
      setSelectionInfo({ artifactId, panelNumber });
    } else {
      setSelectedText(null);
      setSelectionInfo(null);
    }
  };

  const handleCreateAnnotation = (type, color) => {
    if (!selectedText || !selectionInfo || readOnly) return;

    const annotationData = {
      artifactId: selectionInfo.artifactId,
      panelNumber: selectionInfo.panelNumber,
      annotationType: type,
      content: selectedText,
      color: color || '#ffeb3b',
      startLine: 0,
      endLine: 0
    };

    onAnnotationCreate(annotationData);
    setSelectedText(null);
    setSelectionInfo(null);
    window.getSelection().removeAllRanges();
  };

  const renderBugReportArtifact = (artifact, panelNumber) => (
    <Box>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Chip label={artifact.severity || 'N/A'} color="error" size="small" />
        <Chip label={artifact.priority || 'N/A'} color="warning" size="small" />
        <Chip label={artifact.status || 'Open'} size="small" variant="outlined" />
      </Stack>

      <Typography variant="h6" gutterBottom fontWeight={600}>
        {artifact.title || 'Bug Report'}
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Description:
        </Typography>
        <Typography
          variant="body2"
          sx={{ mt: 0.5, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}
          onMouseUp={() => handleTextSelection(artifact.id, panelNumber)}
        >
          {artifact.description || 'No description provided'}
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Steps to Reproduce:
        </Typography>
        <Typography
          variant="body2"
          sx={{ mt: 0.5, p: 2, bgcolor: 'action.hover', borderRadius: 1, whiteSpace: 'pre-wrap' }}
          onMouseUp={() => handleTextSelection(artifact.id, panelNumber)}
        >
          {artifact.stepsToReproduce || 'No steps provided'}
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Expected Result:
        </Typography>
        <Typography
          variant="body2"
          sx={{ mt: 0.5, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}
          onMouseUp={() => handleTextSelection(artifact.id, panelNumber)}
        >
          {artifact.expectedResult || 'No expected result provided'}
        </Typography>
      </Box>

      <Box>
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Actual Result:
        </Typography>
        <Typography
          variant="body2"
          sx={{ mt: 0.5, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}
          onMouseUp={() => handleTextSelection(artifact.id, panelNumber)}
        >
          {artifact.actualResult || 'No actual result provided'}
        </Typography>
      </Box>

      {artifact.environment && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            Environment:
          </Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            {artifact.environment}
          </Typography>
        </Box>
      )}
    </Box>
  );

  const renderCodeCloneArtifact = (artifact, panelNumber) => (
    <Box>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Chip label={artifact.language || artifact.programmingLanguage || 'Unknown'} color="primary" size="small" />
        {artifact.similarityScore && (
          <Chip
            label={`Similarity: ${(artifact.similarityScore * 100).toFixed(1)}%`}
            color="info"
            size="small"
          />
        )}
      </Stack>

      <Box sx={{ mb: 3 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600} gutterBottom>
          Code Snippet 1:
        </Typography>
        <Paper elevation={0} sx={{ mt: 1, border: 1, borderColor: 'divider', overflow: 'hidden' }}>
          <SyntaxHighlighter
            language={(artifact.language || artifact.programmingLanguage)?.toLowerCase() || 'javascript'}
            style={vscDarkPlus}
            showLineNumbers
            onMouseUp={() => handleTextSelection(artifact.id, panelNumber)}
          >
            {artifact.codeSnippet1 || '// No code provided'}
          </SyntaxHighlighter>
        </Paper>
      </Box>

      <Box>
        <Typography variant="caption" color="text.secondary" fontWeight={600} gutterBottom>
          Code Snippet 2:
        </Typography>
        <Paper elevation={0} sx={{ mt: 1, borderColor: 'divider', overflow: 'hidden' }}>
          <SyntaxHighlighter
            language={(artifact.language || artifact.programmingLanguage)?.toLowerCase() || 'javascript'}
            style={vscDarkPlus}
            showLineNumbers
            onMouseUp={() => handleTextSelection(artifact.id, panelNumber)}
          >
            {artifact.codeSnippet2 || '// No code provided'}
          </SyntaxHighlighter>
        </Paper>
      </Box>
    </Box>
  );

  const renderSolidViolationArtifact = (artifact, panelNumber) => (
    <Box>
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Chip label={artifact.language || artifact.programmingLanguage || 'Unknown'} color="primary" size="small" />
        <Chip label={artifact.correctViolationType || artifact.violationType || 'Unknown'} color="warning" size="small" />
      </Stack>

      <Box sx={{ mb: 2 }}>
        <Typography variant="caption" color="text.secondary" fontWeight={600} gutterBottom>
          Code Snippet:
        </Typography>
        <Paper elevation={0} sx={{ mt: 1, border: 1, borderColor: 'divider', overflow: 'hidden' }}>
          <SyntaxHighlighter
            language={(artifact.language || artifact.programmingLanguage)?.toLowerCase() || 'javascript'}
            style={vscDarkPlus}
            showLineNumbers
            onMouseUp={() => handleTextSelection(artifact.id, panelNumber)}
          >
            {artifact.codeSnippet || '// No code provided'}
          </SyntaxHighlighter>
        </Paper>
      </Box>

      {artifact.llmExplanation && (
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            LLM Analysis:
          </Typography>
          <Typography
            variant="body2"
            sx={{ mt: 0.5, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}
            onMouseUp={() => handleTextSelection(artifact.id, panelNumber)}
          >
            {artifact.llmExplanation}
          </Typography>
        </Box>
      )}
    </Box>
  );

  const renderSnapshotArtifact = (artifact, panelNumber) => {
    const renderImage = (imageId, label, errorColor = 'text.secondary') => {
      if (!imageId) {
        return (
          <Typography variant="body2" color="text.secondary">
            No {label.toLowerCase()}
          </Typography>
        );
      }

      // TODO: Replace with actual image fetching endpoint
      const imageUrl = `/api/artifacts/images/${imageId}`;

      return (
        <Paper elevation={0} sx={{ mt: 1, border: 1, borderColor: 'divider', p: 2, textAlign: 'center', bgcolor: 'background.paper' }}>
          <img
            src={imageUrl}
            alt={label}
            style={{
              maxWidth: '100%',
              height: 'auto',
              display: 'block',
              margin: '0 auto'
            }}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.innerHTML = `
                <div style="padding: 20px; text-align: center;">
                  <svg style="width: 64px; height: 64px; color: ${errorColor};" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M21,17H7V3H21M21,1H7A2,2 0 0,0 5,3V17A2,2 0 0,0 7,19H21A2,2 0 0,0 23,17V3A2,2 0 0,0 21,1M3,5H1V21A2,2 0 0,0 3,23H19V21H3M15.96,10.29L13.21,13.83L11.25,11.47L8.5,15H19.5L15.96,10.29Z" />
                  </svg>
                  <p style="margin-top: 8px; font-size: 14px; color: rgba(0,0,0,0.6);">
                    Image ID: ${imageId}<br/>
                    <small>Unable to load image</small>
                  </p>
                </div>
              `;
            }}
          />
        </Paper>
      );
    };

    return (
      <Box>
        <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
          <Chip label={artifact.testName || 'Snapshot Test'} color="info" size="small" />
          {artifact.testFramework && (
            <Chip label={artifact.testFramework} size="small" variant="outlined" />
          )}
        </Stack>

        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600} gutterBottom>
            Reference Image:
          </Typography>
          {renderImage(artifact.referenceImageId, 'Reference Image')}
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600} gutterBottom>
            Failure Image:
          </Typography>
          {renderImage(artifact.failureImageId, 'Failure Image', '#f44336')}
        </Box>

        {artifact.diffImageId && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={600} gutterBottom>
              Diff Image:
            </Typography>
            {renderImage(artifact.diffImageId, 'Diff Image', '#ff9800')}
          </Box>
        )}

        {artifact.metadata && (
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              Test Metadata:
            </Typography>
            <Typography
              variant="body2"
              sx={{ mt: 0.5, p: 2, bgcolor: 'action.hover', borderRadius: 1, fontFamily: 'monospace', fontSize: '0.85rem' }}
            >
              {JSON.stringify(artifact.metadata, null, 2)}
            </Typography>
          </Box>
        )}
      </Box>
    );
  };

  const renderPdfArtifact = (artifact) => {
    return <PdfArtifactViewer artifact={artifact} />;
  };

  const renderArtifact = (artifact, panelNumber) => {
    if (!artifact) return <Typography color="text.secondary">No artifact</Typography>;

    const artifactTypeMap = {
      'BUG_REPORT': renderBugReportArtifact,
      'CODE_CLONE': renderCodeCloneArtifact,
      'SOLID_VIOLATION': renderSolidViolationArtifact,
      'SNAPSHOT': renderSnapshotArtifact,
      'PDF': renderPdfArtifact
    };

    const renderer = artifactTypeMap[artifact.artifactType];
    return renderer ? renderer(artifact, panelNumber) : (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Unsupported Artifact Type
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Type: {artifact.artifactType}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          This artifact format is not yet supported for viewing.
        </Typography>
      </Box>
    );
  };

  const renderPanel = (artifact, index) => {
    const zoom = panelStates[index]?.zoom || 1.0;

    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'background.paper'
        }}
      >
        {/* Panel Header with Zoom Controls */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.default' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="subtitle2" color="primary" fontWeight={600}>
              Panel {index + 1}
            </Typography>
            <Stack direction="row" spacing={0.5}>
              <Tooltip title="Zoom Out">
                <IconButton size="small" onClick={() => handleZoomOut(index)} disabled={zoom <= 0.5}>
                  <ZoomOut fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Reset Zoom">
                <IconButton size="small" onClick={() => handleZoomReset(index)}>
                  <ZoomOutMap fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Zoom In">
                <IconButton size="small" onClick={() => handleZoomIn(index)} disabled={zoom >= 3.0}>
                  <ZoomIn fontSize="small" />
                </IconButton>
              </Tooltip>
              <Typography variant="caption" sx={{ ml: 1, alignSelf: 'center', minWidth: 45, textAlign: 'center' }}>
                {(zoom * 100).toFixed(0)}%
              </Typography>
            </Stack>
          </Stack>
        </Box>

        {/* Panel Content with Zoom */}
        <Box
          ref={el => panelRefs.current[index] = el}
          sx={{
            flex: 1,
            overflow: 'auto',
            p: 2,
            transform: `scale(${zoom})`,
            transformOrigin: 'top left',
            width: `${100 / zoom}%`,
            height: `${100 / zoom}%`
          }}
        >
          {renderArtifact(artifact, index + 1)}
        </Box>
      </Box>
    );
  };

  const renderLayout = () => {
    if (!artifacts || artifacts.length === 0) {
      return (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No artifacts to display
          </Typography>
        </Box>
      );
    }

    if (currentLayout === 'THREE_PANEL' && artifacts.length >= 3) {
      return (
        <Allotment>
          {artifacts.slice(0, 3).map((artifact, index) => (
            <Allotment.Pane key={artifact.id} minSize={200}>
              {renderPanel(artifact, index)}
            </Allotment.Pane>
          ))}
        </Allotment>
      );
    } else if (currentLayout === 'TWO_PANEL' && artifacts.length >= 2) {
      return (
        <Allotment>
          {artifacts.slice(0, 2).map((artifact, index) => (
            <Allotment.Pane key={artifact.id} minSize={300}>
              {renderPanel(artifact, index)}
            </Allotment.Pane>
          ))}
        </Allotment>
      );
    } else {
      // Single panel
      return (
        <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', height: '100%' }}>
          {renderPanel(artifacts[0], 0)}
        </Paper>
      );
    }
  };

  const visiblePanelCount =
    currentLayout === 'THREE_PANEL' ? Math.min(3, artifacts?.length || 0) :
    currentLayout === 'TWO_PANEL' ? Math.min(2, artifacts?.length || 0) :
    1;

  return (
    <Box sx={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
      {/* Layout Controls */}
      {artifacts && artifacts.length > 1 && (
        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Layout Mode
          </Typography>
          <ToggleButtonGroup
            value={currentLayout}
            exclusive
            onChange={handleLayoutChange}
            aria-label="layout mode"
            size="small"
          >
            <ToggleButton value="SINGLE_PANEL" aria-label="single panel">
              <Tooltip title="Single Panel">
                <ViewDay />
              </Tooltip>
            </ToggleButton>
            {artifacts.length >= 2 && (
              <ToggleButton value="TWO_PANEL" aria-label="two panel">
                <Tooltip title="Two Panel">
                  <ViewColumn />
                </Tooltip>
              </ToggleButton>
            )}
            {artifacts.length >= 3 && (
              <ToggleButton value="THREE_PANEL" aria-label="three panel">
                <Tooltip title="Three Panel">
                  <ViewModule />
                </Tooltip>
              </ToggleButton>
            )}
          </ToggleButtonGroup>
        </Box>
      )}

      {/* Annotation Dialog */}
      {selectedText && !readOnly && (
        <Paper
          elevation={3}
          sx={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            p: 2,
            zIndex: 1300,
            minWidth: 300
          }}
        >
          <Typography variant="subtitle2" gutterBottom>
            Create Annotation
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxHeight: 100, overflow: 'auto' }}>
            "{selectedText.substring(0, 100)}{selectedText.length > 100 ? '...' : ''}"
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="contained"
              onClick={() => handleCreateAnnotation('HIGHLIGHT', '#ffeb3b')}
            >
              Highlight
            </Button>
            <Button
              size="small"
              variant="contained"
              color="secondary"
              onClick={() => handleCreateAnnotation('NOTE', '#b39ddb')}
            >
              Add Note
            </Button>
            <Button
              size="small"
              onClick={() => {
                setSelectedText(null);
                setSelectionInfo(null);
                window.getSelection().removeAllRanges();
              }}
            >
              Cancel
            </Button>
          </Stack>
        </Paper>
      )}

      {/* Main Viewer Area */}
      <Box sx={{ flex: 1, minHeight: 0 }}>
        {renderLayout()}
      </Box>
    </Box>
  );
};

export default ArtifactViewer;
