import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography, Button, TextField, Box,
  InputAdornment, CircularProgress, Select, MenuItem, FormControl, InputLabel, Chip,
} from '@mui/material';
import { Search, LocationOn, Work, AttachMoney, WorkOutline, Clear } from '@mui/icons-material';
import { jobService } from '../../services/jobService';
import { toast } from 'react-toastify';
import './JobList.css';

const TYPE_LABELS = {
  full_time: 'Full Time', part_time: 'Part Time',
  contract: 'Contract',   internship: 'Internship',
};

const JobList = () => {
  const [jobs, setJobs]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [search, setSearch]       = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await jobService.getAllJobs({ is_active: true });
      setJobs(res.data.results || res.data);
    } catch (err) {
      setError('Failed to load jobs. Please try again.');
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      const q = search.toLowerCase();
      return (
        (!q || j.title.toLowerCase().includes(q) ||
               j.location.toLowerCase().includes(q) ||
               j.skills.toLowerCase().includes(q) ||
               j.employer_details?.company_name?.toLowerCase().includes(q)) &&
        (!typeFilter || j.job_type === typeFilter)
      );
    });
  }, [jobs, search, typeFilter]);

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('');
  };

  if (loading) {
    return (
      <Box className="joblist-loading">
        <CircularProgress size={28} />
        <Typography sx={{ mt: 2, color: 'var(--text-3)', fontSize: '0.875rem' }}>
          Loading jobs...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box className="joblist-loading">
        <Typography sx={{ color: 'var(--text-2)', mb: 2 }}>{error}</Typography>
        <Button onClick={() => fetchJobs()} variant="outlined">
          Try Again
        </Button>
      </Box>
    );
  }

  return (
    <Box className="joblist-page">
      {/* Header */}
      <Box className="joblist-page-header">
        <Typography className="joblist-page-title">Browse Jobs</Typography>
        <Typography className="joblist-page-sub">
          {jobs.length} open position{jobs.length !== 1 ? 's' : ''} available
        </Typography>
      </Box>

      {/* Filters */}
      <Box className="joblist-filters">
        <TextField
          className="joblist-search-field"
          placeholder="Search by title, company, location or skill…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          size="small"
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Search style={{ fontSize: '1rem', color: 'var(--text-3)' }} />
                </InputAdornment>
              ),
              endAdornment: search && (
                <InputAdornment position="end">
                  <Button
                    size="small"
                    onClick={() => setSearch('')}
                    sx={{ minWidth: 'auto', p: 0.5, color: 'var(--text-3)' }}
                  >
                    <Clear fontSize="small" />
                  </Button>
                </InputAdornment>
              ),
            },
          }}
        />
        <FormControl size="small" className="joblist-type-field">
          <InputLabel>Job type</InputLabel>
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} label="Job type">
            <MenuItem value="">All types</MenuItem>
            <MenuItem value="full_time">Full Time</MenuItem>
            <MenuItem value="part_time">Part Time</MenuItem>
            <MenuItem value="contract">Contract</MenuItem>
            <MenuItem value="internship">Internship</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Active filters */}
      {(search || typeFilter) && (
        <Box sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center' }}>
          <Typography sx={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600 }}>
            ACTIVE FILTERS:
          </Typography>
          {search && (
            <Chip 
              label={`Search: "${search}"`} 
              size="small" 
              onDelete={() => setSearch('')}
              sx={{ fontSize: '0.75rem' }}
            />
          )}
          {typeFilter && (
            <Chip 
              label={`Type: ${TYPE_LABELS[typeFilter]}`} 
              size="small" 
              onDelete={() => setTypeFilter('')}
              sx={{ fontSize: '0.75rem' }}
            />
          )}
          <Button 
            size="small" 
            onClick={clearFilters}
            sx={{ fontSize: '0.75rem', textTransform: 'none', ml: 'auto' }}
          >
            Clear all
          </Button>
        </Box>
      )}

      {/* Results bar */}
      {filtered.length > 0 && (
        <Box className="joblist-results-bar">
          <Typography className="joblist-results-count">
            Showing {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            {search && ` for "${search}"`}
          </Typography>
        </Box>
      )}

      {/* Job list */}
      {filtered.length === 0 ? (
        <Box className="empty-state" style={{ paddingTop: 80 }}>
          <WorkOutline className="empty-state-icon" />
          <Typography className="empty-state-title">
            {search || typeFilter ? 'No matching jobs found' : 'No jobs available right now'}
          </Typography>
          <Typography className="empty-state-sub">
            {search || typeFilter ? 'Try adjusting your search or clearing filters' : 'Check back later for new listings'}
          </Typography>
          {(search || typeFilter) && (
            <Button
              className="btn-secondary"
              onClick={clearFilters}
              style={{ marginTop: 16 }}
            >
              Clear filters
            </Button>
          )}
        </Box>
      ) : (
        filtered.map((job) => (
          <Box
            key={job.id}
            className="job-card"
            onClick={() => navigate(`/jobs/${job.id}`)}
          >
            <Box className="job-card-left">
              <Typography className="job-card-title">{job.title}</Typography>
              <Typography className="job-card-company">
                {job.employer_details?.company_name || job.employer_details?.username}
              </Typography>

              <Box className="job-card-meta">
                <span className="job-meta-chip"><LocationOn />{job.location}</span>
                <span className="job-meta-chip"><Work />{TYPE_LABELS[job.job_type]}</span>
                {(job.salary_min || job.salary_max) && (
                  <span className="job-meta-chip">
                    <AttachMoney />
                    <span className="job-salary-text">
                      {job.salary_min && `₹${Number(job.salary_min).toLocaleString()}`}
                      {job.salary_min && job.salary_max && ' – '}
                      {job.salary_max && `₹${Number(job.salary_max).toLocaleString()}`}
                    </span>
                  </span>
                )}
              </Box>

              <Typography className="job-card-snippet">{job.description}</Typography>

              <Box className="job-card-skills">
                {job.skills_list?.slice(0, 6).map((s, i) => (
                  <span key={i} className="skill-tag">{s}</span>
                ))}
              </Box>
            </Box>

            <Box className="job-card-right">
              <span className="job-type-badge">{TYPE_LABELS[job.job_type]}</span>
              <Button
                className="job-view-btn"
                onClick={(e) => { e.stopPropagation(); navigate(`/jobs/${job.id}`); }}
              >
                View Job
              </Button>
            </Box>
          </Box>
        ))
      )}
    </Box>
  );
};

export default JobList;
