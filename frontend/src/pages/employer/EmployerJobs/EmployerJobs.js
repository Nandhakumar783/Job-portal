import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, IconButton, CircularProgress, TextField, InputAdornment, Tooltip, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { Add, Edit, Delete, Visibility, WorkOutline, Search, Refresh } from '@mui/icons-material';
import { jobService } from '../../../services/jobService';
import { toast } from 'react-toastify';
import './EmployerJobs.css';

const TYPE_LABELS = {
  full_time: 'Full Time', part_time: 'Part Time',
  contract: 'Contract', internship: 'Internship',
};

const EmployerJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, job: null });
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    
    try {
      const res = await jobService.getMyJobs();
      setJobs(res.data.results || res.data);
      if (isRefresh) toast.success('Jobs refreshed');
    } catch (err) {
      setError('Failed to load jobs. Please try again.');
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchesSearch = !searchQuery || 
        job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.skills?.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesSearch;
    });
  }, [jobs, searchQuery]);

  const handleDeleteClick = (job) => {
    setDeleteDialog({ open: true, job });
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await jobService.deleteJob(deleteDialog.job.id);
      toast.success('Job deleted successfully');
      setJobs(prev => prev.filter(j => j.id !== deleteDialog.job.id));
      setDeleteDialog({ open: false, job: null });
    } catch (err) {
      toast.error('Failed to delete job');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return (
    <Box className="loading-center">
      <CircularProgress size={32} />
      <Typography sx={{ mt: 2, color: 'var(--text-3)', fontSize: '0.875rem' }}>
        Loading your jobs...
      </Typography>
    </Box>
  );

  if (error) return (
    <Box className="loading-center">
      <Typography sx={{ color: 'var(--text-2)', mb: 2 }}>{error}</Typography>
      <Button onClick={() => fetchJobs()} variant="outlined">
        Try Again
      </Button>
    </Box>
  );

  return (
    <Box className="employer-page">
      <Box className="employer-header">
        <Box>
          <Typography className="employer-title">Job Postings</Typography>
          <Typography className="employer-sub">
            {filteredJobs.length} {filteredJobs.length !== jobs.length ? `of ${jobs.length}` : ''} posting{filteredJobs.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Refresh jobs">
            <IconButton 
              onClick={() => fetchJobs(true)} 
              disabled={refreshing}
              sx={{ color: 'var(--text-3)' }}
            >
              <Refresh className={refreshing ? 'rotating' : ''} />
            </IconButton>
          </Tooltip>
          <Button
            className="employer-btn-primary"
            startIcon={<Add />}
            onClick={() => navigate('/employer/jobs/create')}
          >
            New Job
          </Button>
        </Box>
      </Box>

      {jobs.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <TextField
            placeholder="Search by job title, location, or skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{ maxWidth: 500, width: '100%' }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ fontSize: '1rem', color: 'var(--text-3)' }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>
      )}

      {jobs.length === 0 ? (
        <Box className="employer-empty">
          <WorkOutline className="employer-empty-icon" />
          <Typography className="employer-empty-title">No jobs posted yet</Typography>
          <Typography className="employer-empty-sub">Create your first job posting to start receiving applications</Typography>
          <Button
            className="employer-btn-primary"
            startIcon={<Add />}
            onClick={() => navigate('/employer/jobs/create')}
          >
            Post a Job
          </Button>
        </Box>
      ) : filteredJobs.length === 0 ? (
        <Box className="employer-empty">
          <Search className="employer-empty-icon" />
          <Typography className="employer-empty-title">No jobs match your search</Typography>
          <Typography className="employer-empty-sub">Try adjusting your search criteria</Typography>
          <Button 
            className="employer-btn-primary"
            onClick={() => setSearchQuery('')}
          >
            Clear Search
          </Button>
        </Box>
      ) : (
        filteredJobs.map((job) => (
          <Box key={job.id} className="employer-job-row">
            <Box className="employer-job-info">
              <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                <Typography className="employer-job-title">{job.title}</Typography>
                <span className={`employer-active-chip ${job.is_active ? 'chip-active' : 'chip-inactive'}`}>
                  {job.is_active ? 'Active' : 'Inactive'}
                </span>
              </Box>
              <Typography className="employer-job-meta">
                {job.location} · {TYPE_LABELS[job.job_type]}
              </Typography>
              <Box className="employer-job-stats">
                <span className="employer-stat-pill">
                  {job.application_count || 0} application{job.application_count !== 1 ? 's' : ''}
                </span>
                <span className="employer-stat-pill">
                  Posted {new Date(job.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </Box>
            </Box>
            <Box className="employer-job-actions">
              <IconButton
                className="employer-icon-btn"
                title="View Applications"
                onClick={() => navigate(`/employer/applications?job=${job.id}`)}
              >
                <Visibility fontSize="small" />
              </IconButton>
              <IconButton
                className="employer-icon-btn"
                title="Edit"
                onClick={() => navigate(`/employer/jobs/edit/${job.id}`)}
              >
                <Edit fontSize="small" />
              </IconButton>
              <IconButton
                className="employer-icon-btn danger"
                title="Delete"
                onClick={() => handleDeleteClick(job)}
              >
                <Delete fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        ))
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleting && setDeleteDialog({ open: false, job: null })}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { bgcolor: 'var(--bg-card)', backgroundImage: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' },
        }}
      >
        <DialogTitle sx={{ color: 'var(--text-1)', fontWeight: 700, fontSize: '1.1rem' }}>
          Delete Job Posting?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: 'var(--text-2)', fontSize: '0.875rem' }}>
            Are you sure you want to delete "{deleteDialog.job?.title}"? This action cannot be undone and all associated applications will remain but won't be linked to this job.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid var(--border-muted)' }}>
          <Button
            onClick={() => setDeleteDialog({ open: false, job: null })}
            disabled={deleting}
            sx={{ color: 'var(--text-3)', textTransform: 'none', fontSize: '0.875rem' }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            disabled={deleting}
            sx={{ 
              textTransform: 'none', fontSize: '0.875rem', px: 2.5, fontWeight: 600,
              background: 'var(--red)', color: '#fff', borderRadius: 'var(--radius)',
              '&:hover': { background: '#dc2626' },
              '&.Mui-disabled': { background: 'var(--border-muted)', color: 'var(--text-3)' }
            }}
          >
            {deleting ? <><CircularProgress size={16} sx={{ mr: 1 }} /> Deleting...</> : 'Delete Job'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EmployerJobs;
