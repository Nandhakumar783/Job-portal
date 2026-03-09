import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, CircularProgress, Stepper, Step, StepLabel, Chip, TextField, InputAdornment, Select, MenuItem, FormControl, InputLabel, IconButton, Tooltip } from '@mui/material';
import { CalendarToday, Work, LocationOn, WorkOutline, OpenInNew, CheckCircle, Cancel, Search, Refresh, FilterList } from '@mui/icons-material';
import { applicationService } from '../../services/applicationService';
import { toast } from 'react-toastify';
import './MyApplications.css';

const STATUS_LABEL = {
  applied: 'Applied',
  shortlisted: 'Shortlisted',
  interview_scheduled: 'Interview',
  selected: 'Selected',
  rejected: 'Rejected',
};

const STATUS_CLASS = {
  applied: 'app-badge-applied',
  shortlisted: 'app-badge-shortlisted',
  interview_scheduled: 'app-badge-interview',
  selected: 'app-badge-selected',
  rejected: 'app-badge-rejected',
};

const MyApplications = () => {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchApps(); }, []);

  const fetchApps = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    
    try {
      const res = await applicationService.getMyApplications();
      setApps(res.data.results || res.data);
      if (isRefresh) toast.success('Applications refreshed');
    } catch (err) {
      setError('Failed to load applications. Please try again.');
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredApps = useMemo(() => {
    return apps.filter(app => {
      const matchesSearch = !searchQuery || 
        app.job_details?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.job_details?.employer_details?.company_name?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [apps, searchQuery, statusFilter]);

  if (loading) return (
    <Box className="loading-center">
      <CircularProgress size={32} />
      <Typography sx={{ mt: 2, color: 'var(--text-3)', fontSize: '0.875rem' }}>
        Loading your applications...
      </Typography>
    </Box>
  );

  if (error) return (
    <Box className="loading-center">
      <Typography sx={{ color: 'var(--text-2)', mb: 2 }}>{error}</Typography>
      <Button onClick={() => fetchApps()} variant="outlined">
        Try Again
      </Button>
    </Box>
  );

  return (
    <Box className="myapps-page">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography className="myapps-title">My Applications</Typography>
          <Typography className="myapps-count">
            {filteredApps.length} {filteredApps.length !== apps.length ? `of ${apps.length}` : ''} application{filteredApps.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
        <Tooltip title="Refresh applications">
          <IconButton 
            onClick={() => fetchApps(true)} 
            disabled={refreshing}
            sx={{ color: 'var(--text-3)' }}
          >
            <Refresh className={refreshing ? 'rotating' : ''} />
          </IconButton>
        </Tooltip>
      </Box>

      {apps.length > 0 && (
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <TextField
            placeholder="Search by job title or company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{ flex: 1, maxWidth: 400 }}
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
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Filter by status</InputLabel>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              label="Filter by status"
            >
              <MenuItem value="all">All statuses</MenuItem>
              <MenuItem value="applied">Applied</MenuItem>
              <MenuItem value="shortlisted">Shortlisted</MenuItem>
              <MenuItem value="interview_scheduled">Interview Scheduled</MenuItem>
              <MenuItem value="selected">Selected</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
            </Select>
          </FormControl>
        </Box>
      )}

      {apps.length === 0 ? (
        <Box className="myapps-empty">
          <WorkOutline className="myapps-empty-icon" />
          <Typography className="myapps-empty-title">No applications yet</Typography>
          <Typography className="myapps-empty-sub">Browse open positions and submit your first application</Typography>
          <Button className="myapps-browse-btn" onClick={() => navigate('/jobs')}>
            Browse Jobs
          </Button>
        </Box>
      ) : filteredApps.length === 0 ? (
        <Box className="myapps-empty">
          <FilterList className="myapps-empty-icon" />
          <Typography className="myapps-empty-title">No applications match your filters</Typography>
          <Typography className="myapps-empty-sub">Try adjusting your search or filter criteria</Typography>
          <Button 
            className="myapps-browse-btn" 
            onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}
          >
            Clear Filters
          </Button>
        </Box>
      ) : (
        filteredApps.map((app) => {
          const iv = app.interviews?.[0];
          
          // Determine active step
          const steps = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected'];
          let activeStep = 0;
          if (app.status === 'shortlisted') activeStep = 1;
          if (app.status === 'interview_scheduled') activeStep = 2;
          if (app.status === 'selected') activeStep = 3;
          
          const isRejected = app.status === 'rejected';

          return (
            <Box key={app.id} className="myapp-row">
              <Box className="myapp-main-content">
                <Box className="myapp-header-section">
                  <Box>
                    <Typography className="myapp-job-title">{app.job_details?.title}</Typography>
                    <Typography className="myapp-company">
                      {app.job_details?.employer_details?.company_name}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1 }}>
                    <Chip 
                      label={STATUS_LABEL[app.status]} 
                      className={`app-status-chip-enhanced ${STATUS_CLASS[app.status]}`}
                      size="small"
                      icon={
                        app.status === 'selected' ? <CheckCircle sx={{ fontSize: '0.9rem !important' }} /> :
                        app.status === 'rejected' ? <Cancel sx={{ fontSize: '0.9rem !important' }} /> :
                        app.status === 'interview_scheduled' ? <CalendarToday sx={{ fontSize: '0.9rem !important' }} /> :
                        undefined
                      }
                    />
                    {app.status === 'selected' && (
                      <Typography sx={{ fontSize: '0.7rem', color: 'var(--green)', fontWeight: 600 }}>
                        🎉 Congratulations!
                      </Typography>
                    )}
                    {app.status === 'interview_scheduled' && (
                      <Typography sx={{ fontSize: '0.7rem', color: 'var(--purple)', fontWeight: 600 }}>
                        📅 Action Required
                      </Typography>
                    )}
                  </Box>
                </Box>

                <Box className="myapp-meta">
                  <span className="myapp-meta-item"><LocationOn />{app.job_details?.location || 'Remote'}</span>
                  <span className="myapp-meta-item"><Work />{app.job_details?.job_type?.replace('_', ' ')}</span>
                  <span className="myapp-meta-item">
                    <CalendarToday />
                    Applied: {new Date(app.application_date).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </span>
                </Box>
                
                {/* Enhanced Visual Status Timeline */}
                <Box className="myapp-timeline-container">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
                    <Box 
                      className="timeline-pulse"
                      sx={{ 
                        width: 8, 
                        height: 8, 
                        borderRadius: '50%', 
                        background: isRejected ? 'var(--red)' : 'var(--blue)',
                        animation: !isRejected && app.status !== 'selected' ? 'pulse 2s infinite' : 'none'
                      }} 
                    />
                    <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {isRejected ? 'Application Rejected' : app.status === 'selected' ? 'Congratulations! You\'re Selected' : 'Application Status'}
                    </Typography>
                  </Box>
                  
                  <Box className="myapp-timeline">
                    {steps.map((label, index) => {
                      const isCompleted = index < activeStep && !isRejected;
                      const isCurrent = index === activeStep && !isRejected;
                      const isUpcoming = index > activeStep;
                      const isRejectedHere = isRejected && index === activeStep;
                      
                      return (
                        <Box key={label} className="timeline-step">
                          <Box className="timeline-step-indicator">
                            <Box 
                              className={`timeline-dot ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''} ${isRejectedHere ? 'rejected' : ''}`}
                            >
                              {isCompleted && <CheckCircle sx={{ fontSize: '1rem', color: '#fff' }} />}
                              {isRejectedHere && <Cancel sx={{ fontSize: '1rem', color: '#fff' }} />}
                              {!isCompleted && !isRejectedHere && <span className="timeline-dot-inner" />}
                            </Box>
                            {index < steps.length - 1 && (
                              <Box className={`timeline-connector ${isCompleted ? 'completed' : ''}`} />
                            )}
                          </Box>
                          <Box className="timeline-step-content">
                            <Typography className={`timeline-label ${isCompleted || isCurrent ? 'active' : ''} ${isRejectedHere ? 'rejected' : ''}`}>
                              {isRejectedHere ? 'Rejected' : label}
                            </Typography>
                            {isCurrent && !isRejected && (
                              <Typography sx={{ fontSize: '0.7rem', color: 'var(--blue)', fontWeight: 500, mt: 0.25 }}>
                                Current stage
                              </Typography>
                            )}
                            {isCompleted && (
                              <Typography sx={{ fontSize: '0.7rem', color: 'var(--green)', fontWeight: 500, mt: 0.25 }}>
                                ✓ Completed
                              </Typography>
                            )}
                            {isUpcoming && !isRejected && (
                              <Typography sx={{ fontSize: '0.7rem', color: 'var(--text-3)', mt: 0.25 }}>
                                Pending
                              </Typography>
                            )}
                            {isRejectedHere && (
                              <Typography sx={{ fontSize: '0.7rem', color: 'var(--red)', fontWeight: 500, mt: 0.25 }}>
                                Application not successful
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                </Box>

                {iv && (
                  <Box className="myapp-interview-enhanced">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box 
                          sx={{ 
                            width: 40, 
                            height: 40, 
                            borderRadius: '50%', 
                            background: 'var(--purple-subtle)', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center' 
                          }}
                        >
                          <CalendarToday sx={{ fontSize: '1.1rem', color: 'var(--purple)' }} />
                        </Box>
                        <Box>
                          <Typography className="myapp-interview-heading">Interview Scheduled</Typography>
                          <Typography sx={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>
                            {iv.mode === 'online' ? 'Online Meeting' : 'In-Person Interview'}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip 
                        label="Upcoming" 
                        size="small"
                        sx={{ 
                          background: 'var(--purple-subtle)', 
                          color: 'var(--purple)', 
                          fontWeight: 600,
                          fontSize: '0.7rem'
                        }}
                      />
                    </Box>
                    
                    <Box className="interview-details-grid">
                      <Box className="interview-detail-item">
                        <Typography className="interview-detail-label">Date & Time</Typography>
                        <Typography className="interview-detail-value">
                          {new Date(iv.scheduled_date).toLocaleString('en-IN', {
                            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </Typography>
                      </Box>
                      
                      {iv.meeting_link && (
                        <Box className="interview-detail-item">
                          <Typography className="interview-detail-label">Meeting Link</Typography>
                          <Button
                            component="a"
                            href={iv.meeting_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="interview-join-btn"
                            startIcon={<OpenInNew />}
                            fullWidth
                          >
                            Join Meeting
                          </Button>
                        </Box>
                      )}
                      
                      {iv.location && (
                        <Box className="interview-detail-item">
                          <Typography className="interview-detail-label">Location</Typography>
                          <Typography className="interview-detail-value">
                            <LocationOn sx={{ fontSize: '0.9rem', mr: 0.5, verticalAlign: 'middle' }} />
                            {iv.location}
                          </Typography>
                        </Box>
                      )}
                      
                      {iv.notes && (
                        <Box className="interview-detail-item" sx={{ gridColumn: '1 / -1' }}>
                          <Typography className="interview-detail-label">Additional Notes</Typography>
                          <Typography className="interview-detail-value" sx={{ fontStyle: 'italic' }}>
                            {iv.notes}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          );
        })
      )}
    </Box>
  );
};

export default MyApplications;
