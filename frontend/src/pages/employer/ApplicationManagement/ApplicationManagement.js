import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Box, Typography, Button, Select, MenuItem, FormControl,
  InputLabel, CircularProgress, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, InputAdornment, IconButton, Tooltip,
  Stepper, Step, StepLabel, StepContent, Chip, Menu,
} from '@mui/material';
import { 
  Email, Phone, CalendarToday, Description, PeopleOutline, Search, Refresh, FilterList,
  CheckCircle, Schedule, PersonAdd, Cancel, MoreVert, Timeline
} from '@mui/icons-material';
import { applicationService } from '../../../services/applicationService';
import { interviewService } from '../../../services/interviewService';
import { toast } from 'react-toastify';
import './ApplicationManagement.css';

const STATUS_LABEL = {
  applied: 'Applied', shortlisted: 'Shortlisted',
  interview_scheduled: 'Interview', selected: 'Selected', rejected: 'Rejected',
};

const STATUS_CLASS = {
  applied: 'app-badge-applied', shortlisted: 'app-badge-shortlisted',
  interview_scheduled: 'app-badge-interview', selected: 'app-badge-selected', rejected: 'app-badge-rejected',
};

const STATUS_STEPS = [
  { key: 'applied', label: 'Applied', icon: PersonAdd, color: 'var(--blue)' },
  { key: 'shortlisted', label: 'Shortlisted', icon: CheckCircle, color: 'var(--amber)' },
  { key: 'interview_scheduled', label: 'Interview', icon: Schedule, color: 'var(--purple)' },
  { key: 'selected', label: 'Selected', icon: CheckCircle, color: 'var(--green)' },
];

const ApplicationManagement = () => {
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('job');

  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [changingStatus, setChangingStatus] = useState(null);
  const [scheduling, setScheduling] = useState(false);
  const [statusMenuAnchor, setStatusMenuAnchor] = useState(null);
  const [statusMenuApp, setStatusMenuApp] = useState(null);
  const [ivData, setIvData] = useState({
    scheduled_date: '', mode: 'online', meeting_link: '', location: '', notes: '',
  });
  const [ivErrors, setIvErrors] = useState({});

  useEffect(() => { fetchApps(); }, [jobId]);

  const fetchApps = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    
    try {
      const params = jobId ? { job: jobId } : {};
      const res = await applicationService.getAllApplications(params);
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
        app.candidate_details?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.candidate_details?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.candidate_details?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.job_details?.title?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [apps, searchQuery, statusFilter]);

  const handleStatusChange = async (appId, status) => {
    setChangingStatus(appId);
    setStatusMenuAnchor(null);
    try {
      await applicationService.updateApplicationStatus(appId, status);
      toast.success(`Status updated to ${STATUS_LABEL[status]}`);
      // Optimistic update
      setApps(prev => prev.map(app => 
        app.id === appId ? { ...app, status } : app
      ));
      fetchApps();
    } catch (err) {
      toast.error('Failed to update status');
      fetchApps(); // Revert on error
    } finally {
      setChangingStatus(null);
    }
  };

  const getActiveStep = (status) => {
    const index = STATUS_STEPS.findIndex(s => s.key === status);
    return index >= 0 ? index : 0;
  };

  const getNextAction = (status) => {
    if (status === 'applied') return { label: 'Shortlist', status: 'shortlisted', color: 'var(--amber)' };
    if (status === 'shortlisted') return { label: 'Schedule Interview', status: 'interview_scheduled', color: 'var(--purple)', isSchedule: true };
    if (status === 'interview_scheduled') return { label: 'Select Candidate', status: 'selected', color: 'var(--green)' };
    return null;
  };

  const validateInterview = () => {
    const errors = {};
    if (!ivData.scheduled_date) errors.scheduled_date = 'Date and time is required';
    if (ivData.mode === 'online' && !ivData.meeting_link) errors.meeting_link = 'Meeting link is required for online interviews';
    if (ivData.mode === 'in_person' && !ivData.location) errors.location = 'Location is required for in-person interviews';
    
    const selectedDate = new Date(ivData.scheduled_date);
    if (selectedDate < new Date()) errors.scheduled_date = 'Interview date must be in the future';
    
    setIvErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSchedule = async () => {
    if (!validateInterview()) return;
    
    setScheduling(true);
    try {
      await interviewService.createInterview({ ...ivData, application: selectedApp.id });
      toast.success('Interview scheduled successfully');
      setDialogOpen(false);
      setIvData({ scheduled_date: '', mode: 'online', meeting_link: '', location: '', notes: '' });
      setIvErrors({});
      fetchApps();
    } catch (err) {
      const data = err.response?.data;
      if (typeof data === 'object') {
        const first = Object.values(data)[0];
        toast.error(Array.isArray(first) ? first[0] : String(first));
      } else {
        toast.error('Failed to schedule interview');
      }
    } finally {
      setScheduling(false);
    }
  };

  if (loading) return (
    <Box className="loading-center">
      <CircularProgress size={32} />
      <Typography sx={{ mt: 2, color: 'var(--text-3)', fontSize: '0.875rem' }}>
        Loading applications...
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
    <Box className="employer-page">
      <Box className="employer-header">
        <Box>
          <Typography className="employer-title">Candidate Applications</Typography>
          <Typography className="employer-sub">
            {filteredApps.length} {filteredApps.length !== apps.length ? `of ${apps.length}` : ''} application{filteredApps.length !== 1 ? 's' : ''}
            {jobId && ' for this job'}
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
            placeholder="Search by candidate name, email, or job title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{ flex: 1, maxWidth: 500 }}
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
        <Box className="employer-empty">
          <PeopleOutline className="employer-empty-icon" />
          <Typography className="employer-empty-title">No applications yet</Typography>
          <Typography className="employer-empty-sub">Applications will appear here once candidates apply</Typography>
        </Box>
      ) : filteredApps.length === 0 ? (
        <Box className="employer-empty">
          <FilterList className="employer-empty-icon" />
          <Typography className="employer-empty-title">No applications match your filters</Typography>
          <Typography className="employer-empty-sub">Try adjusting your search or filter criteria</Typography>
          <Button 
            className="employer-btn-primary"
            onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}
          >
            Clear Filters
          </Button>
        </Box>
      ) : (
        filteredApps.map((app) => {
          const activeStep = getActiveStep(app.status);
          const nextAction = getNextAction(app.status);
          const isRejected = app.status === 'rejected';
          
          return (
            <Box key={app.id} className="candidate-row">
              <Box className="candidate-row-header">
                <Box className="candidate-profile">
                  <Box className="candidate-avatar">
                    {app.candidate_details?.first_name?.[0]}{app.candidate_details?.last_name?.[0]}
                  </Box>
                  <Box>
                    <Typography className="candidate-name">
                      {app.candidate_details?.first_name} {app.candidate_details?.last_name}
                    </Typography>
                    <Typography className="candidate-applied">
                      Applied for: <strong style={{color: 'var(--text-2)'}}>{app.job_details?.title}</strong> &middot;{' '}
                      {new Date(app.application_date).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </Typography>
                  </Box>
                </Box>
                <span className={`app-badge ${STATUS_CLASS[app.status]}`}>
                  {STATUS_LABEL[app.status]}
                </span>
              </Box>

              <Box className="candidate-contact">
                <span className="candidate-contact-item">
                  <Email fontSize="small" /> {app.candidate_details?.email}
                </span>
                {app.candidate_details?.phone && (
                  <span className="candidate-contact-item">
                    <Phone fontSize="small" /> {app.candidate_details.phone}
                  </span>
                )}
              </Box>

              {app.cover_letter && (
                <Box className="cover-letter-box">
                  <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-3)', mb: 0.5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Cover Letter
                  </Typography>
                  {app.cover_letter}
                </Box>
              )}

              {/* Visual Status Timeline */}
              <Box className="status-timeline-container">
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Timeline sx={{ fontSize: '1rem', color: 'var(--text-3)' }} />
                  <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Application Progress
                  </Typography>
                </Box>
                
                <Box className="status-timeline">
                  {STATUS_STEPS.map((step, index) => {
                    const StepIcon = step.icon;
                    const isActive = index === activeStep && !isRejected;
                    const isCompleted = index < activeStep && !isRejected;
                    const isCurrent = index === activeStep;
                    
                    return (
                      <Box key={step.key} className="status-step">
                        <Box className="status-step-content">
                          <Box 
                            className={`status-step-icon ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''} ${isRejected && isCurrent ? 'rejected' : ''}`}
                            sx={{ 
                              borderColor: isCompleted || isActive ? step.color : 'var(--border)',
                              background: isCompleted || isActive ? step.color : 'transparent',
                            }}
                          >
                            {isRejected && isCurrent ? (
                              <Cancel sx={{ fontSize: '1rem', color: 'var(--red)' }} />
                            ) : (
                              <StepIcon sx={{ fontSize: '1rem', color: isCompleted || isActive ? '#fff' : 'var(--text-3)' }} />
                            )}
                          </Box>
                          <Box>
                            <Typography className={`status-step-label ${isCompleted || isActive ? 'active' : ''}`}>
                              {isRejected && isCurrent ? 'Rejected' : step.label}
                            </Typography>
                            {isActive && !isRejected && (
                              <Typography sx={{ fontSize: '0.7rem', color: 'var(--text-3)', mt: 0.25 }}>
                                Current stage
                              </Typography>
                            )}
                          </Box>
                        </Box>
                        {index < STATUS_STEPS.length - 1 && (
                          <Box 
                            className="status-step-connector"
                            sx={{ 
                              background: isCompleted ? 'var(--blue)' : 'var(--border-muted)',
                            }}
                          />
                        )}
                      </Box>
                    );
                  })}
                </Box>
              </Box>

              {/* Quick Actions */}
              <Box className="candidate-actions-enhanced">
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {app.resume && (
                    <Button
                      className="action-btn-secondary"
                      component="a"
                      href={app.resume}
                      target="_blank"
                      startIcon={<Description fontSize="small" />}
                      size="small"
                    >
                      View Resume
                    </Button>
                  )}
                  
                  {nextAction && !isRejected && (
                    <Button
                      className="action-btn-primary"
                      onClick={() => {
                        if (nextAction.isSchedule) {
                          setSelectedApp(app);
                          setDialogOpen(true);
                        } else {
                          handleStatusChange(app.id, nextAction.status);
                        }
                      }}
                      disabled={changingStatus === app.id}
                      size="small"
                      sx={{ 
                        background: `${nextAction.color} !important`,
                        '&:hover': { opacity: 0.9 }
                      }}
                    >
                      {changingStatus === app.id ? (
                        <CircularProgress size={14} sx={{ color: 'inherit' }} />
                      ) : (
                        nextAction.label
                      )}
                    </Button>
                  )}
                  
                  {!isRejected && app.status !== 'selected' && (
                    <Button
                      className="action-btn-danger"
                      onClick={() => handleStatusChange(app.id, 'rejected')}
                      disabled={changingStatus === app.id}
                      size="small"
                      startIcon={<Cancel fontSize="small" />}
                    >
                      Reject
                    </Button>
                  )}
                </Box>

                <Tooltip title="More actions">
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      setStatusMenuAnchor(e.currentTarget);
                      setStatusMenuApp(app);
                    }}
                    sx={{ color: 'var(--text-3)' }}
                  >
                    <MoreVert fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          );
        })
      )}

      {/* Status Change Menu */}
      <Menu
        anchorEl={statusMenuAnchor}
        open={Boolean(statusMenuAnchor)}
        onClose={() => setStatusMenuAnchor(null)}
        PaperProps={{
          sx: { 
            minWidth: 200,
            bgcolor: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            mt: 1
          }
        }}
      >
        <Box sx={{ px: 2, py: 1, borderBottom: '1px solid var(--border-muted)' }}>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-3)', textTransform: 'uppercase' }}>
            Change Status
          </Typography>
        </Box>
        {STATUS_STEPS.map((step) => (
          <MenuItem
            key={step.key}
            onClick={() => {
              if (statusMenuApp) {
                handleStatusChange(statusMenuApp.id, step.key);
              }
            }}
            disabled={statusMenuApp?.status === step.key}
            sx={{ fontSize: '0.875rem', py: 1.5 }}
          >
            <step.icon sx={{ fontSize: '1rem', mr: 1.5, color: step.color }} />
            {step.label}
          </MenuItem>
        ))}
        <MenuItem
          onClick={() => {
            if (statusMenuApp) {
              handleStatusChange(statusMenuApp.id, 'rejected');
            }
          }}
          disabled={statusMenuApp?.status === 'rejected'}
          sx={{ fontSize: '0.875rem', py: 1.5, color: 'var(--red)' }}
        >
          <Cancel sx={{ fontSize: '1rem', mr: 1.5 }} />
          Reject
        </MenuItem>
      </Menu>

      {/* Schedule Interview Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { bgcolor: 'var(--bg-card)', backgroundImage: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)' },
        }}
      >
        <DialogTitle sx={{ color: 'var(--text-1)', fontWeight: 700, fontSize: '1.1rem', borderBottom: '1px solid var(--border-muted)', pb: 2 }}>
          Schedule Interview
          {selectedApp && (
            <Typography sx={{ fontSize: '0.825rem', color: 'var(--text-3)', mt: 0.5, fontWeight: 400 }}>
              Candidate: {selectedApp.candidate_details?.first_name} {selectedApp.candidate_details?.last_name}
            </Typography>
          )}
        </DialogTitle>
        
        <DialogContent sx={{ pt: '24px !important', pb: '16px !important' }}>
          <Box className="interview-form">
            <TextField
              fullWidth label="Date & Time" type="datetime-local" required
              value={ivData.scheduled_date}
              onChange={(e) => {
                setIvData({ ...ivData, scheduled_date: e.target.value });
                if (ivErrors.scheduled_date) setIvErrors({ ...ivErrors, scheduled_date: '' });
              }}
              InputLabelProps={{ shrink: true }}
              size="small"
              className="iv-field"
              error={!!ivErrors.scheduled_date}
              helperText={ivErrors.scheduled_date}
            />
            <FormControl fullWidth size="small" className="iv-field">
              <InputLabel>Mode</InputLabel>
              <Select
                value={ivData.mode}
                onChange={(e) => setIvData({ ...ivData, mode: e.target.value })}
                label="Mode"
              >
                <MenuItem value="online">Online</MenuItem>
                <MenuItem value="in_person">In Person</MenuItem>
              </Select>
            </FormControl>

            {ivData.mode === 'online' && (
              <TextField
                fullWidth label="Meeting link (Google Meet / Zoom)" required
                value={ivData.meeting_link}
                onChange={(e) => {
                  setIvData({ ...ivData, meeting_link: e.target.value });
                  if (ivErrors.meeting_link) setIvErrors({ ...ivErrors, meeting_link: '' });
                }}
                size="small"
                className="iv-field"
                error={!!ivErrors.meeting_link}
                helperText={ivErrors.meeting_link}
                placeholder="https://meet.google.com/..."
              />
            )}
            
            {ivData.mode === 'in_person' && (
              <TextField
                fullWidth label="Interview location" required
                value={ivData.location}
                onChange={(e) => {
                  setIvData({ ...ivData, location: e.target.value });
                  if (ivErrors.location) setIvErrors({ ...ivErrors, location: '' });
                }}
                size="small"
                className="iv-field"
                error={!!ivErrors.location}
                helperText={ivErrors.location}
                placeholder="Office address or meeting room"
              />
            )}
            
            <TextField
              fullWidth multiline rows={3} label="Notes for candidate (optional)"
              value={ivData.notes}
              onChange={(e) => setIvData({ ...ivData, notes: e.target.value })}
              size="small"
              className="iv-field"
            />
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ px: 3, py: 2.5, borderTop: '1px solid var(--border-muted)', backgroundColor: 'var(--bg)' }}>
          <Button
            onClick={() => setDialogOpen(false)}
            sx={{ 
              color: 'var(--text-3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              textTransform: 'none', fontSize: '0.875rem', px: 2, mr: 1, '&:hover': { background: 'var(--bg-raised)' }
            }}
          >
            Cancel
          </Button>
          <Button className="schedule-btn-primary" onClick={handleSchedule}
            disabled={scheduling}
            sx={{ 
              textTransform: 'none', fontSize: '0.875rem', px: 2.5, fontWeight: 600,
              background: 'var(--blue)', color: '#fff', borderRadius: 'var(--radius)',
              '&:hover': { background: 'var(--blue-hover)' },
              '&.Mui-disabled': { background: 'var(--border-muted)', color: 'var(--text-3)' }
            }}>
            {scheduling ? <CircularProgress size={20} sx={{ color: 'inherit' }} /> : 'Confirm Schedule'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ApplicationManagement;
