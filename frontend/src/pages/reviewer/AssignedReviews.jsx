import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { alpha } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import AppNavbar from '../components/AppNavbar';
import Header from '../components/Header';
import SideMenu from '../components/SideMenu';
import AppTheme from '../../shared-theme/AppTheme';
import {
  chartsCustomizations,
  dataGridCustomizations,
  datePickersCustomizations,
  treeViewCustomizations,
} from '../theme/customizations';

// Import MUI components
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import LinearProgress from '@mui/material/LinearProgress';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import InputAdornment from '@mui/material/InputAdornment';

// Icons
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FlagIcon from '@mui/icons-material/Flag';

const xThemeComponents = {
  ...chartsCustomizations,
  ...dataGridCustomizations,
  ...datePickersCustomizations,
  ...treeViewCustomizations,
};

export default function AssignedReviews(props) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  const [currentTab, setCurrentTab] = React.useState('Assigned Reviews');
  const [reviews, setReviews] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  
  // Filter and sort states
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [priorityFilter, setPriorityFilter] = React.useState('all');
  const [orderBy, setOrderBy] = React.useState('date');
  const [order, setOrder] = React.useState('desc');

  // Load reviews
  React.useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      const mockReviews = [
        {
          id: 1,
          studyName: 'Code Quality Comparison Study',
          participantName: 'John Doe',
          participantEmail: 'john.doe@email.com',
          evaluationDate: '2025-11-01T10:30:00',
          status: 'pending',
          artifactsCount: 2,
          completeness: 85,
          issuesFound: 2,
          priority: 'high',
          assignedDate: '2025-11-01',
          dueDate: '2025-11-10'
        },
        {
          id: 2,
          studyName: 'AI vs Human Documentation',
          participantName: 'Jane Smith',
          participantEmail: 'jane.smith@email.com',
          evaluationDate: '2025-11-02T14:20:00',
          status: 'pending',
          artifactsCount: 2,
          completeness: 95,
          issuesFound: 0,
          priority: 'low',
          assignedDate: '2025-11-02',
          dueDate: '2025-11-12'
        },
        {
          id: 3,
          studyName: 'Test Case Evaluation',
          participantName: 'Bob Johnson',
          participantEmail: 'bob.j@email.com',
          evaluationDate: '2025-11-03T09:15:00',
          status: 'completed',
          artifactsCount: 2,
          completeness: 100,
          issuesFound: 1,
          priority: 'medium',
          assignedDate: '2025-11-03',
          dueDate: '2025-11-13',
          completedDate: '2025-11-05'
        },
        {
          id: 4,
          studyName: 'Code Quality Comparison Study',
          participantName: 'Alice Williams',
          participantEmail: 'alice.w@email.com',
          evaluationDate: '2025-11-04T16:45:00',
          status: 'flagged',
          artifactsCount: 2,
          completeness: 60,
          issuesFound: 5,
          priority: 'high',
          assignedDate: '2025-11-04',
          dueDate: '2025-11-14'
        },
        {
          id: 5,
          studyName: 'UML Diagram Assessment',
          participantName: 'Charlie Brown',
          participantEmail: 'charlie.b@email.com',
          evaluationDate: '2025-11-05T11:00:00',
          status: 'pending',
          artifactsCount: 3,
          completeness: 75,
          issuesFound: 3,
          priority: 'medium',
          assignedDate: '2025-11-05',
          dueDate: '2025-11-15'
        },
        {
          id: 6,
          studyName: 'API Design Comparison',
          participantName: 'David Lee',
          participantEmail: 'david.lee@email.com',
          evaluationDate: '2025-11-06T13:30:00',
          status: 'in-progress',
          artifactsCount: 2,
          completeness: 40,
          issuesFound: 1,
          priority: 'low',
          assignedDate: '2025-11-06',
          dueDate: '2025-11-16'
        },
        {
          id: 7,
          studyName: 'Database Schema Review',
          participantName: 'Emma Wilson',
          participantEmail: 'emma.w@email.com',
          evaluationDate: '2025-11-07T15:10:00',
          status: 'completed',
          artifactsCount: 4,
          completeness: 100,
          issuesFound: 0,
          priority: 'low',
          assignedDate: '2025-11-07',
          dueDate: '2025-11-17',
          completedDate: '2025-11-08'
        },
      ];
      setReviews(mockReviews);
      setLoading(false);
    }, 800);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  
  const handleProfileClick = () => {
    navigate('/dashboard');
  };

  const handleRequestSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'in-progress': return 'info';
      case 'completed': return 'success';
      case 'flagged': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  // Filter and sort logic
  const filteredReviews = React.useMemo(() => {
    let filtered = [...reviews];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(review =>
        review.studyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        review.participantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        review.participantEmail.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(review => review.status === statusFilter);
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(review => review.priority === priorityFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (orderBy) {
        case 'study':
          aValue = a.studyName;
          bValue = b.studyName;
          break;
        case 'participant':
          aValue = a.participantName;
          bValue = b.participantName;
          break;
        case 'date':
          aValue = new Date(a.evaluationDate);
          bValue = new Date(b.evaluationDate);
          break;
        case 'status':
          aValue = a.status;
          bValue = b.status;
          break;
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          aValue = priorityOrder[a.priority];
          bValue = priorityOrder[b.priority];
          break;
        case 'completeness':
          aValue = a.completeness;
          bValue = b.completeness;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) {
        return order === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return order === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return filtered;
  }, [reviews, searchQuery, statusFilter, priorityFilter, orderBy, order]);

  const stats = {
    total: reviews.length,
    pending: reviews.filter(r => r.status === 'pending').length,
    inProgress: reviews.filter(r => r.status === 'in-progress').length,
    completed: reviews.filter(r => r.status === 'completed').length,
    flagged: reviews.filter(r => r.status === 'flagged').length,
  };

  const renderReviewsContent = () => (
    <Box sx={{ width: '100%', maxWidth: 1400, mx: 'auto' }}>
      {/* Statistics Summary */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Review Summary</Typography>
        <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mt: 2 }}>
          <Box>
            <Typography variant="h4" color="primary">{stats.total}</Typography>
            <Typography variant="body2" color="text.secondary">Total Reviews</Typography>
          </Box>
          <Box>
            <Typography variant="h4" color="warning.main">{stats.pending}</Typography>
            <Typography variant="body2" color="text.secondary">Pending</Typography>
          </Box>
          <Box>
            <Typography variant="h4" color="info.main">{stats.inProgress}</Typography>
            <Typography variant="body2" color="text.secondary">In Progress</Typography>
          </Box>
          <Box>
            <Typography variant="h4" color="success.main">{stats.completed}</Typography>
            <Typography variant="body2" color="text.secondary">Completed</Typography>
          </Box>
          <Box>
            <Typography variant="h4" color="error.main">{stats.flagged}</Typography>
            <Typography variant="body2" color="text.secondary">Flagged</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <FilterListIcon />
          <Typography variant="h6">Filters & Search</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search by study, participant, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ flexGrow: 1, minWidth: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="in-progress">In Progress</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
              <MenuItem value="flagged">Flagged</MenuItem>
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Priority</InputLabel>
            <Select
              value={priorityFilter}
              label="Priority"
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <MenuItem value="all">All Priority</MenuItem>
              <MenuItem value="high">High</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="low">Low</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Showing {filteredReviews.length} of {reviews.length} reviews
        </Typography>
      </Paper>

      {/* Reviews Table */}
      <TableContainer component={Paper}>
        {loading ? (
          <Box sx={{ p: 3 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
              Loading reviews...
            </Typography>
          </Box>
        ) : filteredReviews.length === 0 ? (
          <Box sx={{ p: 5, textAlign: 'center' }}>
            <Typography variant="h6" gutterBottom>No reviews found</Typography>
            <Typography variant="body2" color="text.secondary">
              {searchQuery || statusFilter !== 'all' || priorityFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'No reviews have been assigned to you yet'}
            </Typography>
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'study'}
                    direction={orderBy === 'study' ? order : 'asc'}
                    onClick={() => handleRequestSort('study')}
                  >
                    Study Name
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'participant'}
                    direction={orderBy === 'participant' ? order : 'asc'}
                    onClick={() => handleRequestSort('participant')}
                  >
                    Participant
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'date'}
                    direction={orderBy === 'date' ? order : 'asc'}
                    onClick={() => handleRequestSort('date')}
                  >
                    Date
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'status'}
                    direction={orderBy === 'status' ? order : 'asc'}
                    onClick={() => handleRequestSort('status')}
                  >
                    Status
                  </TableSortLabel>
                </TableCell>
                <TableCell>
                  <TableSortLabel
                    active={orderBy === 'priority'}
                    direction={orderBy === 'priority' ? order : 'asc'}
                    onClick={() => handleRequestSort('priority')}
                  >
                    Priority
                  </TableSortLabel>
                </TableCell>
                <TableCell align="center">
                  <TableSortLabel
                    active={orderBy === 'completeness'}
                    direction={orderBy === 'completeness' ? order : 'asc'}
                    onClick={() => handleRequestSort('completeness')}
                  >
                    Completeness
                  </TableSortLabel>
                </TableCell>
                <TableCell>Artifacts</TableCell>
                <TableCell>Issues</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredReviews.map((review) => (
                <TableRow key={review.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {review.studyName}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{review.participantName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {review.participantEmail}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {new Date(review.evaluationDate).toLocaleDateString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(review.evaluationDate).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={review.status.replace('-', ' ')} 
                      size="small" 
                      color={getStatusColor(review.status)}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={review.priority} 
                      size="small" 
                      color={getPriorityColor(review.priority)}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress 
                        variant="determinate" 
                        value={review.completeness} 
                        sx={{ flexGrow: 1, height: 6, borderRadius: 1 }}
                        color={review.completeness >= 80 ? 'success' : review.completeness >= 50 ? 'warning' : 'error'}
                      />
                      <Typography variant="caption" fontWeight="medium">
                        {review.completeness}%
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip label={review.artifactsCount} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    {review.issuesFound > 0 ? (
                      <Chip 
                        label={review.issuesFound} 
                        size="small" 
                        color="warning" 
                        icon={<FlagIcon />}
                      />
                    ) : (
                      <Typography variant="body2" color="text.secondary">-</Typography>
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Review Evaluation">
                      <IconButton 
                        size="small" 
                        color="primary"
                        onClick={() => navigate(`/reviewer/review/${review.id}`)}
                      >
                        <VisibilityIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TableContainer>
    </Box>
  );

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
              pb: 5,
              mt: { xs: 8, md: 0 },
            }}
          >
            <Header currentTab={currentTab} />
            {renderReviewsContent()}
          </Stack>
        </Box>
      </Box>
    </AppTheme>
  );
}