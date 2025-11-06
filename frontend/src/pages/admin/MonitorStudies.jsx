// MonitorStudies.jsx
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { alpha } from '@mui/material/styles';

import AppTheme from '../../shared-theme/AppTheme';
import AppNavbar from '../components/AppNavbar';
import SideMenu from '../components/SideMenu';
import Header from '../components/Header';

import {
  chartsCustomizations,
  dataGridCustomizations,
  datePickersCustomizations,
  treeViewCustomizations,
} from '../theme/customizations';

import CssBaseline from '@mui/material/CssBaseline';
import Chip from '@mui/material/Chip';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';

import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';

import Table from '@mui/material/Table';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableBody from '@mui/material/TableBody';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TablePagination from '@mui/material/TablePagination';
import TableSortLabel from '@mui/material/TableSortLabel';

import LinearProgress from '@mui/material/LinearProgress';

import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ArchiveIcon from '@mui/icons-material/Archive';
import DeleteIcon from '@mui/icons-material/Delete';
import TodayIcon from '@mui/icons-material/Today';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PeopleIcon from '@mui/icons-material/People';
import PercentIcon from '@mui/icons-material/Percent';

// ---------- theme merges ----------
const xThemeComponents = {
  ...chartsCustomizations,
  ...dataGridCustomizations,
  ...datePickersCustomizations,
  ...treeViewCustomizations,
};

// ---------- demo data (no real names) ----------
const DEMO_STUDIES = [
  {
    id: 'st_101',
    title: 'Code Quality Comparison Study',
    owner: { id: 'u_john', name: 'John Doe' },
    status: 'Active',
    participants: { assigned: 24, active: 18 },
    startDate: '2025-10-20',
    deadline: '2025-11-15',
    completionPct: 65,
    lastUpdate: '2025-11-05T13:10:00Z',
  },
  {
    id: 'st_102',
    title: 'AI vs Human Documentation',
    owner: { id: 'u_jane', name: 'Jane Smith' },
    status: 'Draft',
    participants: { assigned: 0, active: 0 },
    startDate: '2025-11-20',
    deadline: '2025-12-20',
    completionPct: 0,
    lastUpdate: '2025-11-02T09:00:00Z',
  },
  {
    id: 'st_103',
    title: 'Test Case Evaluation',
    owner: { id: 'u_bob', name: 'Bob Johnson' },
    status: 'Active',
    participants: { assigned: 30, active: 27 },
    startDate: '2025-10-10',
    deadline: '2025-11-25',
    completionPct: 72,
    lastUpdate: '2025-11-06T18:40:00Z',
  },
  {
    id: 'st_104',
    title: 'UI Consistency Review',
    owner: { id: 'u_alice', name: 'Alice Williams' },
    status: 'Archived',
    participants: { assigned: 20, active: 20 },
    startDate: '2025-09-05',
    deadline: '2025-10-01',
    completionPct: 100,
    lastUpdate: '2025-10-02T08:20:00Z',
  },
  {
    id: 'st_105',
    title: 'API Design Comparison',
    owner: { id: 'u_david', name: 'David Lee' },
    status: 'Active',
    participants: { assigned: 10, active: 9 },
    startDate: '2025-10-28',
    deadline: '2025-11-30',
    completionPct: 40,
    lastUpdate: '2025-11-06T10:12:00Z',
  },
  {
    id: 'st_106',
    title: 'Database Schema Review',
    owner: { id: 'u_emma', name: 'Emma Wilson' },
    status: 'Active',
    participants: { assigned: 12, active: 11 },
    startDate: '2025-11-01',
    deadline: '2025-12-05',
    completionPct: 55,
    lastUpdate: '2025-11-07T15:10:00Z',
  },
];

const statusColor = (status) => {
  switch (status) {
    case 'Active': return 'success';
    case 'Draft': return 'default';
    case 'Archived': return 'warning';
    default: return 'default';
  }
};

function formatDate(d) {
  return new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function MonitorStudies(props) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [currentTab, setCurrentTab] = useState('Monitor Studies');
  const [studies] = useState(DEMO_STUDIES);

  // filters
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  // sorting + pagination
  const [orderBy, setOrderBy] = useState('lastUpdate');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // demo actions
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'info' });
  const [confirm, setConfirm] = useState({ open: false, action: null, study: null });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const handleProfileClick = () => navigate('/dashboard');

  const filtered = useMemo(() => {
    return studies.filter(s => {
      const matchesQ =
        !q ||
        s.title.toLowerCase().includes(q.toLowerCase()) ||
        s.owner.name.toLowerCase().includes(q.toLowerCase());
      const matchesStatus = status === 'all' || s.status === status;
      const startOk = !from || s.startDate >= from;
      const endOk = !to || s.deadline <= to;
      return matchesQ && matchesStatus && startOk && endOk;
    });
  }, [studies, q, status, from, to]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      let av, bv;
      switch (orderBy) {
        case 'title': av = a.title; bv = b.title; break;
        case 'owner': av = a.owner.name; bv = b.owner.name; break;
        case 'status': av = a.status; bv = b.status; break;
        case 'startDate': av = a.startDate; bv = b.startDate; break;
        case 'deadline': av = a.deadline; bv = b.deadline; break;
        case 'completionPct': av = a.completionPct; bv = b.completionPct; break;
        case 'lastUpdate':
        default:
          av = new Date(a.lastUpdate).getTime();
          bv = new Date(b.lastUpdate).getTime();
          break;
      }
      if (av < bv) return order === 'asc' ? -1 : 1;
      if (av > bv) return order === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [filtered, orderBy, order]);

  const pageRows = useMemo(
    () => sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [sorted, page, rowsPerPage]
  );

  // KPIs (from filtered)
  const kpis = useMemo(() => {
    const active = filtered.filter(s => s.status === 'Active');
    const totalParticipants = filtered.reduce((acc, s) => acc + (s.participants?.active || 0), 0);
    const completionAvg = filtered.length
      ? Math.round(filtered.reduce((acc, s) => acc + (s.completionPct || 0), 0) / filtered.length)
      : 0;
    return { shown: filtered.length, activeCount: active.length, totalParticipants, completionAvg };
  }, [filtered]);

  // actions (demo)
  const onOpen = (study) => {
    setSnack({ open: true, message: `Demo: Would navigate to /admin/studies/${study.id}`, severity: 'info' });
  };
  const onArchive = (study) => setConfirm({ open: true, action: 'archive', study });
  const onDelete = (study) => setConfirm({ open: true, action: 'delete', study });
  const handleConfirm = () => {
    const { action, study } = confirm;
    setConfirm({ open: false, action: null, study: null });
    setSnack({
      open: true,
      message: `Demo: "${study.title}" ${action === 'archive' ? 'would be archived' : 'would be deleted'}.`,
      severity: action === 'delete' ? 'warning' : 'info'
    });
  };
  const handleCancel = () => setConfirm({ open: false, action: null, study: null });

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  return (
    <AppTheme {...props} themeComponents={xThemeComponents}>
      <CssBaseline enableColorScheme />
      <Box sx={{ display: 'flex' }}>
        <SideMenu
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          onLogout={handleLogout}
          onProfileClick={handleProfileClick}
          user={user}
        />
        <AppNavbar />

        <Box
          component="main"
          sx={(theme) => ({
            flexGrow: 1,
            backgroundColor: theme.vars
              ? `rgba(${theme.vars.palette.background.defaultChannel} / 1)`
              : alpha(theme.palette.background.default, 1),
            overflow: 'auto',
            minHeight: '100vh',
          })}
        >
          <Stack
            spacing={2}
            sx={{
              alignItems: 'center',
              mx: 3,
              pb: 6,
              mt: { xs: 8, md: 0 },
            }}
          >
            <Header currentTab="Monitor Studies" />

            <Container maxWidth="lg" sx={{ px: 0 }}>
              {/* Top bar (no Demo chip) */}
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography variant="h5">All Researchers’ Studies</Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Avatar sx={{ width: 28, height: 28 }}>{(user?.name || 'AD')[0]}</Avatar>
                  <Typography variant="body2" color="text.secondary">Admin view</Typography>
                </Stack>
              </Stack>

              {/* KPI cards */}
              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6} md={3}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <TodayIcon />
                      <Box>
                        <Typography variant="overline">Studies (Shown)</Typography>
                        <Typography variant="h6">{kpis.shown}</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <AssessmentIcon />
                      <Box>
                        <Typography variant="overline">Active Studies</Typography>
                        <Typography variant="h6">{kpis.activeCount}</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <PeopleIcon />
                      <Box>
                        <Typography variant="overline">Active Participants</Typography>
                        <Typography variant="h6">{kpis.totalParticipants}</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <PercentIcon />
                      <Box>
                        <Typography variant="overline">Avg. Completion</Typography>
                        <Typography variant="h6">{kpis.completionAvg}%</Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>

              {/* Filters (owner select removed) */}
              <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Stack direction="row" spacing={2} alignItems="center" useFlexGap flexWrap="wrap">
                  <TextField
                    size="small"
                    placeholder="Search by title or owner…"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    sx={{ minWidth: 260, flexGrow: 1 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      )
                    }}
                  />
                  <FormControl size="small" sx={{ minWidth: 160 }}>
                    <InputLabel>Status</InputLabel>
                    <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
                      <MenuItem value="all">All Statuses</MenuItem>
                      <MenuItem value="Draft">Draft</MenuItem>
                      <MenuItem value="Active">Active</MenuItem>
                      <MenuItem value="Archived">Archived</MenuItem>
                    </Select>
                  </FormControl>
                  <TextField
                    size="small"
                    label="From"
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                  <TextField
                    size="small"
                    label="To"
                    type="date"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<FilterListIcon />}
                    onClick={() => { setQ(''); setStatus('all'); setFrom(''); setTo(''); }}
                  >
                    Reset
                  </Button>
                </Stack>
              </Paper>

              {/* Table */}
              <Paper variant="outlined">
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sortDirection={orderBy === 'title' ? order : false}>
                          <TableSortLabel
                            active={orderBy === 'title'}
                            direction={orderBy === 'title' ? order : 'asc'}
                            onClick={() => handleRequestSort('title')}
                          >
                            Title
                          </TableSortLabel>
                        </TableCell>
                        <TableCell sortDirection={orderBy === 'owner' ? order : false}>
                          <TableSortLabel
                            active={orderBy === 'owner'}
                            direction={orderBy === 'owner' ? order : 'asc'}
                            onClick={() => handleRequestSort('owner')}
                          >
                            Owner
                          </TableSortLabel>
                        </TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell align="right">Participants</TableCell>
                        <TableCell sortDirection={orderBy === 'startDate' ? order : false}>
                          <TableSortLabel
                            active={orderBy === 'startDate'}
                            direction={orderBy === 'startDate' ? order : 'asc'}
                            onClick={() => handleRequestSort('startDate')}
                          >
                            Start
                          </TableSortLabel>
                        </TableCell>
                        <TableCell sortDirection={orderBy === 'deadline' ? order : false}>
                          <TableSortLabel
                            active={orderBy === 'deadline'}
                            direction={orderBy === 'deadline' ? order : 'asc'}
                            onClick={() => handleRequestSort('deadline')}
                          >
                            Deadline
                          </TableSortLabel>
                        </TableCell>
                        <TableCell align="right" sortDirection={orderBy === 'completionPct' ? order : false}>
                          <TableSortLabel
                            active={orderBy === 'completionPct'}
                            direction={orderBy === 'completionPct' ? order : 'asc'}
                            onClick={() => handleRequestSort('completionPct')}
                          >
                            Completion
                          </TableSortLabel>
                        </TableCell>
                        <TableCell sortDirection={orderBy === 'lastUpdate' ? order : false}>
                          <TableSortLabel
                            active={orderBy === 'lastUpdate'}
                            direction={orderBy === 'lastUpdate' ? order : 'asc'}
                            onClick={() => handleRequestSort('lastUpdate')}
                          >
                            Last Update
                          </TableSortLabel>
                        </TableCell>
                        <TableCell align="right">Actions</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {pageRows.map((s) => (
                        <TableRow key={s.id} hover>
                          <TableCell>
                            <Stack spacing={0.3}>
                              <Typography variant="subtitle2">{s.title}</Typography>
                              <Typography variant="caption" color="text.secondary">ID: {s.id}</Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Avatar sx={{ width: 24, height: 24 }}>{s.owner.name[0]}</Avatar>
                              <Typography variant="body2">{s.owner.name}</Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Chip size="small" label={s.status} color={statusColor(s.status)} variant="outlined" />
                          </TableCell>
                          <TableCell align="right">
                            <Typography variant="body2">
                              {s.participants.active}/{s.participants.assigned}
                            </Typography>
                          </TableCell>
                          <TableCell>{formatDate(s.startDate)}</TableCell>
                          <TableCell>{formatDate(s.deadline)}</TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 120 }}>
                              <LinearProgress
                                variant="determinate"
                                value={s.completionPct}
                                sx={{ flexGrow: 1, height: 6, borderRadius: 1 }}
                                color={s.completionPct >= 80 ? 'success' : s.completionPct >= 50 ? 'warning' : 'error'}
                              />
                              <Typography variant="caption" fontWeight="medium">
                                {s.completionPct}%
                              </Typography>
                            </Stack>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {new Date(s.lastUpdate).toLocaleString()}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                              <Tooltip title="Open details (demo)">
                                <IconButton size="small" onClick={() => onOpen(s)}>
                                  <OpenInNewIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title={s.status === 'Archived' ? 'Already archived' : 'Archive (demo)'}>
                                <span>
                                  <IconButton
                                    size="small"
                                    onClick={() => onArchive(s)}
                                    disabled={s.status === 'Archived'}
                                  >
                                    <ArchiveIcon fontSize="small" />
                                  </IconButton>
                                </span>
                              </Tooltip>
                              <Tooltip title="Delete (demo)">
                                <IconButton size="small" color="error" onClick={() => onDelete(s)}>
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}

                      {filtered.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={10}>
                            <Box sx={{ py: 5, textAlign: 'center' }}>
                              <Typography variant="body2" color="text.secondary">
                                No studies match your filters.
                              </Typography>
                            </Box>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>

                <TablePagination
                  component="div"
                  count={sorted.length}
                  page={page}
                  onPageChange={(_, p) => setPage(p)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                  rowsPerPageOptions={[5, 10, 25]}
                />
              </Paper>
            </Container>
          </Stack>
        </Box>
      </Box>

      {/* Confirm Dialog (demo) */}
      <Dialog open={confirm.open} onClose={handleCancel}>
        <DialogTitle>
          {confirm.action === 'archive' ? 'Archive Study' : 'Delete Study'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Demo only. This will {confirm.action === 'archive' ? 'archive' : 'permanently delete'}:
            <br />
            <b>{confirm.study?.title}</b>
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel}>Cancel</Button>
          <Button
            variant={confirm.action === 'delete' ? 'contained' : 'outlined'}
            color={confirm.action === 'delete' ? 'error' : 'primary'}
            onClick={handleConfirm}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ ...snack, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack.severity} onClose={() => setSnack({ ...snack, open: false })}>
          {snack.message}
        </Alert>
      </Snackbar>
    </AppTheme>
  );
}
