import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Typography, Button, Box,
  CircularProgress, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Alert,
} from '@mui/material';
import {
  LocationOn, Work, AttachMoney, CalendarToday,
  ArrowBack, CloudUpload, CheckCircle,
} from '@mui/icons-material';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './JobDetail.css';

const TYPE_LABELS = {
  full_time: 'Full Time', part_time: 'Part Time',
  contract: 'Contract', internship: 'Internship',
};

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isCandidate } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [fileError, setFileError] = useState('');

  useEffect(() => { fetchJob(); }, [id]);

  const fetchJob = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await jobService.getJobById(id);
      setJob(res.data);
    } catch (err) {
      setError('Failed to load job details. Please try again.');
      toast.error('Failed to load job');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFileError('');
    
    if (!file) return;
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      setFileError('Please upload a PDF, DOC, or DOCX file');
      return;
    }
    
    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setFileError('File size must be less than 5MB');
      return;
    }
    
    setResume(file);
  };

  const handleApply = async () => {
    if (!resume) { 
      setFileError('Please select your resume file');
      return; 
    }
    
    setApplying(true);
    try {
      await applicationService.createApplication({ job: id, resume, cover_letter: coverLetter });
      toast.success('Application submitted successfully!');
      setDialogOpen(false);
      navigate('/my-applications');
    } catch (err) {
      const errorMsg = err.response?.data?.job?.[0] || err.response?.data?.detail || 'Failed to submit application';
      toast.error(errorMsg);
    } finally {
      setApplying(false);
    }
  };

  if (loading) return (
    <Box className="jobdetail-loading">
      <CircularProgress size={32} />
      <Typography sx={{ mt: 2, color: 'var(--text-3)', fontSize: '0.875rem' }}>
        Loading job details...
      </Typography>
    </Box>
  );

  if (error) return (
    <Container maxWidth="md" className="jobdetail-page">
      <Box className="loading-center">
        <Typography sx={{ color: 'var(--text-2)', mb: 2 }}>{error}</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button onClick={() => fetchJob()} variant="outlined">
            Try Again
          </Button>
          <Button onClick={() => navigate('/jobs')} variant="text">
            Back to Jobs
          </Button>
        </Box>
      </Box>
    </Container>
  );
  
  if (!job) return null;

  const company = job.employer_details?.company_name || job.employer_details?.username;

  return (
    <Container maxWidth="md" className="jobdetail-page">
      <button className="jobdetail-back" onClick={() => navigate('/jobs')}>
        <ArrowBack /> Back to jobs
      </button>

      <Box className="jobdetail-main">
        <Typography className="jobdetail-eyebrow">{company}</Typography>
        <Typography className="jobdetail-title">{job.title}</Typography>

        <Box className="jobdetail-meta">
          <span className="jd-meta-item"><LocationOn />{job.location}</span>
          <span className="jd-meta-item"><Work />{TYPE_LABELS[job.job_type]}</span>
          {(job.salary_min || job.salary_max) && (
            <span className="jd-meta-item">
              <AttachMoney />
              <span className="jd-salary">
                {job.salary_min && `₹${Number(job.salary_min).toLocaleString()}`}
                {job.salary_min && job.salary_max && ' – '}
                {job.salary_max && `₹${Number(job.salary_max).toLocaleString()}`}
              </span>
            </span>
          )}
          <span className="jd-meta-item">
            <CalendarToday />
            Posted {new Date(job.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </span>
        </Box>

        <Typography className="jobdetail-section-eye">About the role</Typography>
        <Typography className="jobdetail-description">{job.description}</Typography>

        <hr className="jobdetail-divider" />

        <Typography className="jobdetail-section-eye">Required skills</Typography>
        <Box className="jobdetail-skills">
          {job.skills_list?.map((s, i) => <span key={i} className="jd-skill">{s}</span>)}
        </Box>
      </Box>

      {/* Apply panel */}
      {isCandidate && (
        <Box className="jobdetail-apply-panel">
          <Box className="jobdetail-apply-text">
            <Typography className="title">Interested in this role?</Typography>
            <Typography className="sub">Submit your resume and a short cover letter</Typography>
          </Box>
          <Button className="jobdetail-apply-btn" onClick={() => setDialogOpen(true)}>
            Apply Now
          </Button>
        </Box>
      )}

      {!user && (
        <Box className="jobdetail-apply-panel">
          <Box className="jobdetail-apply-text">
            <Typography className="title">Sign in to apply</Typography>
            <Typography className="sub">Create a candidate account to submit your application</Typography>
          </Box>
          <Button className="jobdetail-apply-btn" onClick={() => navigate('/login')}>
            Sign In
          </Button>
        </Box>
      )}

      {/* Apply Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
          },
        }}
      >
        <DialogTitle sx={{ color: 'var(--text-1)', fontWeight: 700, fontSize: '1rem', borderBottom: '1px solid var(--border-muted)', pb: 2 }}>
          Apply for {job.title}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {fileError && <Alert severity="error" sx={{ mb: 2 }}>{fileError}</Alert>}
          
          <label htmlFor="resume-file">
            <Box className="upload-zone">
              <CloudUpload className="upload-zone-icon" />
              <Typography className="upload-zone-text">
                {resume ? 'Change resume' : 'Click to select your resume'}
              </Typography>
              <Typography className="upload-zone-hint">PDF, DOC, or DOCX · Max 5 MB</Typography>
            </Box>
          </label>
          <input
            id="resume-file" type="file" hidden
            accept=".pdf,.doc,.docx"
            onChange={handleFileChange}
          />
          {resume && (
            <Box className="upload-chosen">
              <CheckCircle />
              {resume.name}
              <Typography component="span" sx={{ ml: 1, color: 'var(--text-3)', fontSize: '0.75rem' }}>
                ({(resume.size / 1024).toFixed(0)} KB)
              </Typography>
            </Box>
          )}
          <TextField
            fullWidth multiline rows={4}
            label="Cover Letter (optional)"
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Tell the employer why you're a great fit for this role..."
            helperText={`${coverLetter.length} characters`}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid var(--border-muted)' }}>
          <Button
            onClick={() => {
              setDialogOpen(false);
              setResume(null);
              setCoverLetter('');
              setFileError('');
            }}
            disabled={applying}
            sx={{ color: 'var(--text-3)', textTransform: 'none', fontSize: '0.875rem' }}
          >
            Cancel
          </Button>
          <Button
            className="jobdetail-apply-btn"
            onClick={handleApply}
            disabled={applying || !resume}
          >
            {applying ? <><CircularProgress size={16} sx={{ mr: 1 }} /> Submitting…</> : 'Submit Application'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default JobDetail;
