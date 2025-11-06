// frontend/src/pages/Researcher/ViewReports.jsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AppTheme from "../../shared-theme/AppTheme";
import ColorModeSelect from "../../shared-theme/ColorModeSelect";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import LinearProgress from "@mui/material/LinearProgress";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DownloadIcon from "@mui/icons-material/Download";
import AssessmentIcon from "@mui/icons-material/Assessment";
import BarChartIcon from "@mui/icons-material/BarChart";

const ViewReports = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // --- Dummy data (API ile değiştir)
  const reports = [
    {
      id: "RPT-2025-001",
      study: "Code Quality Comparison Study",
      type: "Summary",
      status: "Ready",
      createdAt: "2025-10-28",
      updatedAt: "2025-11-02",
      completion: 100,
      participants: 15,
      artifacts: 32,
    },
    {
      id: "RPT-2025-002",
      study: "AI vs Human Documentation",
      type: "Detailed",
      status: "Generating",
      createdAt: "2025-11-05",
      updatedAt: "2025-11-06",
      completion: 68,
      participants: 8,
      artifacts: 24,
    },
    {
      id: "RPT-2025-003",
      study: "Test Case Evaluation",
      type: "Summary",
      status: "Ready",
      createdAt: "2025-10-22",
      updatedAt: "2025-10-31",
      completion: 100,
      participants: 20,
      artifacts: 48,
    },
  ];

  const stats = useMemo(() => {
    const total = reports.length;
    const ready = reports.filter((r) => r.status === "Ready").length;
    const generating = reports.filter((r) => r.status === "Generating").length;
    return { total, ready, generating };
  }, [reports]);

  // --- Filters
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("ALL");
  const [type, setType] = useState("ALL");

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      const okQ =
        !q ||
        r.id.toLowerCase().includes(q.toLowerCase()) ||
        r.study.toLowerCase().includes(q.toLowerCase());
      const okStatus = status === "ALL" || r.status === status;
      const okType = type === "ALL" || r.type === type;
      return okQ && okStatus && okType;
    });
  }, [reports, q, status, type]);

  // --- Helpers
  const statusColor = (s) =>
    s === "Ready" ? "success" : s === "Generating" ? "warning" : "default";

  const exportCSV = () => {
    const headers = [
      "id",
      "study",
      "type",
      "status",
      "createdAt",
      "updatedAt",
      "completion",
      "participants",
      "artifacts",
    ];
    const rows = filtered.map((r) =>
      [
        r.id,
        r.study,
        r.type,
        r.status,
        r.createdAt,
        r.updatedAt,
        r.completion,
        r.participants,
        r.artifacts,
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reports.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadReport = (id) => {
    // TODO: gerçek API endpointine bağla (örn. GET /api/reports/:id/download)
    // Şimdilik örnek:
    console.log("download report:", id);
  };

  return (
    <AppTheme>
      <Box sx={{ display: "flex", minHeight: "100vh" }}>
        <CssBaseline />
        <AppBar
          position="fixed"
          sx={{
            bgcolor: "background.paper",
            borderBottom: 1,
            borderColor: "divider",
          }}
          elevation={0}
        >
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={() => navigate("/researcher")} sx={{ mr: 2 }}>
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" noWrap sx={{ flexGrow: 1, fontWeight: 600 }}>
              View Reports
            </Typography>
            <ColorModeSelect />
          </Toolbar>
        </AppBar>

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            bgcolor: "background.default",
            minHeight: "100vh",
            pt: 3,
            pb: 6,
            px: 3,
          }}
        >
          <Toolbar />
          <Container maxWidth="xl">
            {/* Header */}
            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                Reports Overview
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Hi {user?.name || "Researcher"}, review and download your study reports.
              </Typography>
            </Box>

            {/* Stats */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={4}>
                <Card elevation={0} sx={{ border: 1, borderColor: "divider" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "primary.50" }}>
                        <AssessmentIcon sx={{ color: "primary.main" }} />
                      </Box>
                      <Chip label="All" size="small" />
                    </Stack>
                    <Typography variant="h3" fontWeight={700}>{stats.total}</Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      Total Reports
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Card elevation={0} sx={{ border: 1, borderColor: "divider" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "success.50" }}>
                        <BarChartIcon sx={{ color: "success.main" }} />
                      </Box>
                      <Chip label="Ready" color="success" size="small" variant="outlined" />
                    </Stack>
                    <Typography variant="h3" fontWeight={700}>{stats.ready}</Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      Ready to Download
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Card elevation={0} sx={{ border: 1, borderColor: "divider" }}>
                  <CardContent sx={{ p: 3 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "warning.50" }}>
                        <FilterListIcon sx={{ color: "warning.main" }} />
                      </Box>
                      <Chip label="Generating" color="warning" size="small" variant="outlined" />
                    </Stack>
                    <Typography variant="h3" fontWeight={700}>{stats.generating}</Typography>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                      In Progress
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Filters */}
            <Card elevation={0} sx={{ mb: 3, border: 1, borderColor: "divider" }}>
              <CardContent sx={{ p: 3 }}>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth
                    placeholder="Search by Report ID or Study name"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    select
                    label="Status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    sx={{ minWidth: 180 }}
                  >
                    <MenuItem value="ALL">All</MenuItem>
                    <MenuItem value="Ready">Ready</MenuItem>
                    <MenuItem value="Generating">Generating</MenuItem>
                  </TextField>
                  <TextField
                    select
                    label="Type"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    sx={{ minWidth: 180 }}
                  >
                    <MenuItem value="ALL">All</MenuItem>
                    <MenuItem value="Summary">Summary</MenuItem>
                    <MenuItem value="Detailed">Detailed</MenuItem>
                  </TextField>
                  <Box sx={{ flexGrow: 1 }} />
                  <Button variant="outlined" startIcon={<DownloadIcon />} onClick={exportCSV}>
                    Export CSV
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Table */}
            <TableContainer component={Paper} variant="outlined">
              <Table size="medium">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Report ID</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Study</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Progress</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Updated</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map((r) => (
                    <TableRow hover key={r.id}>
                      <TableCell>{r.id}</TableCell>
                      <TableCell>
                        <Typography fontWeight={600}>{r.study}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {r.participants} participants • {r.artifacts} artifacts
                        </Typography>
                      </TableCell>
                      <TableCell>{r.type}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={r.status}
                          color={statusColor(r.status)}
                          variant={r.status === "Ready" ? "filled" : "outlined"}
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell sx={{ minWidth: 180 }}>
                        <Stack spacing={0.5}>
                          <LinearProgress
                            variant="determinate"
                            value={r.completion}
                            sx={{ height: 6, borderRadius: 3 }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {r.completion}%
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{r.updatedAt}</TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Button
                            size="small"
                            startIcon={<VisibilityIcon />}
                            onClick={() => navigate(`/researcher/reports/${r.id}`)}
                            sx={{ textTransform: "none", fontWeight: 600 }}
                          >
                            View
                          </Button>
                          <Button
                            size="small"
                            startIcon={<DownloadIcon />}
                            disabled={r.status !== "Ready"}
                            onClick={() => downloadReport(r.id)}
                            sx={{ textTransform: "none", fontWeight: 600 }}
                          >
                            Download
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7}>
                        <Box sx={{ py: 6, textAlign: "center", color: "text.secondary" }}>
                          <SearchIcon />
                          <Typography variant="body2" sx={{ mt: 1 }}>
                            No reports matched your filters.
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Footer actions (optional) */}
            <Card elevation={0} sx={{ mt: 3, border: 1, borderColor: "divider" }}>
              <CardActions sx={{ p: 2, justifyContent: "flex-end" }}>
                <Button variant="contained" onClick={() => navigate("/researcher/create-report")} sx={{ borderRadius: 2 }}>
                  Generate New Report
                </Button>
              </CardActions>
            </Card>
          </Container>
        </Box>
      </Box>
    </AppTheme>
  );
};

export default ViewReports;
