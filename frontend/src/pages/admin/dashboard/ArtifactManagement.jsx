import React, { useState } from 'react';
import { Container, Box, Typography, Card, CardContent, Button, Chip, TextField, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Stack, Grid } from '@mui/material';
import { Search, Upload, Visibility, Download, Delete, Code, Description, AccountTree, BugReport } from '@mui/icons-material';

const ArtifactManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');

  const artifacts = [
    { id: 1, name: 'BinarySearchTree.java', type: 'SOURCE_CODE', source: 'HUMAN', description: 'Implementation of binary search tree data structure', language: 'Java', uploadedBy: 'Dr. Emily Brown', createdAt: '2025-01-10', fileSize: '12.5 KB', usageCount: 15, metrics: 8 },
    { id: 2, name: 'BinarySearchTree_LLM.java', type: 'SOURCE_CODE', source: 'LLM', description: 'LLM-generated binary search tree implementation', language: 'Java', uploadedBy: 'Dr. Emily Brown', createdAt: '2025-01-10', fileSize: '10.2 KB', usageCount: 15, metrics: 7 },
    { id: 3, name: 'TestBST.java', type: 'TEST_CASE', source: 'HUMAN', description: 'Unit tests for binary search tree', language: 'Java', uploadedBy: 'Dr. John Doe', createdAt: '2025-01-11', fileSize: '8.3 KB', usageCount: 12, metrics: 5 },
    { id: 4, name: 'ClassDiagram_ShoppingCart.png', type: 'UML_DIAGRAM', source: 'HUMAN', description: 'UML class diagram for shopping cart system', language: null, uploadedBy: 'Dr. Sarah Johnson', createdAt: '2025-01-08', fileSize: '245 KB', usageCount: 22, metrics: 3 },
    { id: 5, name: 'BugReport_AUTH001.md', type: 'BUG_REPORT', source: 'HUMAN', description: 'Authentication failure bug report', language: null, uploadedBy: 'Dr. John Doe', createdAt: '2025-01-12', fileSize: '5.2 KB', usageCount: 8, metrics: 6 },
  ];

  const getTypeIcon = (type) => {
    const icons = { SOURCE_CODE: Code, TEST_CASE: Description, UML_DIAGRAM: AccountTree, BUG_REPORT: BugReport };
    return icons[type] || Description;
  };

  const getTypeBadgeColor = (type) => {
    const colors = { SOURCE_CODE: 'primary', TEST_CASE: 'success', UML_DIAGRAM: 'secondary', REQUIREMENTS_DOCUMENT: 'warning', BUG_REPORT: 'error', USER_STORY: 'info' };
    return colors[type] || 'default';
  };

  const getSourceBadgeColor = (source) => {
    const colors = { HUMAN: 'success', LLM: 'secondary', AUTOMATED_TOOL: 'primary' };
    return colors[source] || 'default';
  };

  const formatType = (type) => type.split('_').map(word => word.charAt(0) + word.slice(1).toLowerCase()).join(' ');

  const artifactStats = {
    total: artifacts.length,
    sourceCode: artifacts.filter(a => a.type === 'SOURCE_CODE').length,
    testCases: artifacts.filter(a => a.type === 'TEST_CASE').length,
    diagrams: artifacts.filter(a => a.type === 'UML_DIAGRAM').length,
    human: artifacts.filter(a => a.source === 'HUMAN').length,
    llm: artifacts.filter(a => a.source === 'LLM').length,
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>Artifact Management</Typography>
            <Typography variant="body1" color="text.secondary">Manage and organize software artifacts</Typography>
          </Box>
          <Button variant="contained" startIcon={<Upload />}>Upload Artifacts</Button>
        </Stack>
      </Box>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        {[
          { label: 'Total', value: artifactStats.total, color: 'default' },
          { label: 'Source Code', value: artifactStats.sourceCode, color: 'primary' },
          { label: 'Test Cases', value: artifactStats.testCases, color: 'success' },
          { label: 'Diagrams', value: artifactStats.diagrams, color: 'secondary' },
          { label: 'Human', value: artifactStats.human, color: 'success' },
          { label: 'LLM', value: artifactStats.llm, color: 'secondary' },
        ].map((stat, i) => (
          <Grid item xs={6} sm={4} md={2} key={i}>
            <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
              <CardContent sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="h5" fontWeight={700} color={`${stat.color}.main`}>{stat.value}</Typography>
                <Typography variant="caption" color="text.secondary">{stat.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card elevation={0} sx={{ mb: 3, border: 1, borderColor: 'divider' }}>
        <CardContent sx={{ p: 3 }}>
          <Stack direction="row" spacing={2}>
            <TextField
              placeholder="Search artifacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} /> }}
              sx={{ flex: 1 }}
            />
            <TextField select label="Type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} sx={{ minWidth: 180 }}>
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="SOURCE_CODE">Source Code</MenuItem>
              <MenuItem value="TEST_CASE">Test Case</MenuItem>
              <MenuItem value="UML_DIAGRAM">UML Diagram</MenuItem>
              <MenuItem value="BUG_REPORT">Bug Report</MenuItem>
            </TextField>
            <TextField select label="Source" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} sx={{ minWidth: 150 }}>
              <MenuItem value="all">All Sources</MenuItem>
              <MenuItem value="HUMAN">Human</MenuItem>
              <MenuItem value="LLM">LLM</MenuItem>
              <MenuItem value="AUTOMATED_TOOL">Automated Tool</MenuItem>
            </TextField>
          </Stack>
        </CardContent>
      </Card>

      <Card elevation={0} sx={{ border: 1, borderColor: 'divider' }}>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Artifact</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Source</TableCell>
                  <TableCell>Language</TableCell>
                  <TableCell>Uploaded By</TableCell>
                  <TableCell>Size</TableCell>
                  <TableCell>Usage</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {artifacts.map((artifact) => {
                  const TypeIcon = getTypeIcon(artifact.type);
                  return (
                    <TableRow key={artifact.id} hover>
                      <TableCell>
                        <Stack direction="row" spacing={2} alignItems="center">
                          <Box sx={{ p: 1, borderRadius: 1, bgcolor: `${getTypeBadgeColor(artifact.type)}.50` }}>
                            <TypeIcon sx={{ fontSize: 20, color: `${getTypeBadgeColor(artifact.type)}.main` }} />
                          </Box>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>{artifact.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{artifact.description}</Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip label={formatType(artifact.type)} color={getTypeBadgeColor(artifact.type)} size="small" />
                      </TableCell>
                      <TableCell>
                        <Chip label={artifact.source} color={getSourceBadgeColor(artifact.source)} size="small" />
                      </TableCell>
                      <TableCell>
                        {artifact.language ? <Chip label={artifact.language} size="small" variant="outlined" /> : '-'}
                      </TableCell>
                      <TableCell><Typography variant="body2">{artifact.uploadedBy}</Typography></TableCell>
                      <TableCell><Typography variant="body2">{artifact.fileSize}</Typography></TableCell>
                      <TableCell><Typography variant="body2">{artifact.usageCount} studies</Typography></TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                          <IconButton size="small"><Visibility fontSize="small" /></IconButton>
                          <IconButton size="small"><Download fontSize="small" /></IconButton>
                          <IconButton size="small" color="error"><Delete fontSize="small" /></IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Container>
  );
};

export default ArtifactManagement;
