import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box, Typography, TextField, Button, Grid,
  FormControl, InputLabel, Select, MenuItem, Alert, CircularProgress,
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { jobService } from '../../../services/jobService';
import { toast } from 'react-toastify';
import './JobForm.css';

const JobForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    title: '', description: '', skills: '', location: '',
    job_type: 'full_time', salary_min: '', salary_max: '', is_active: true,
  });
  const [loading, setLoading] = useState(false);
  const [fetchingJob, setFetchingJob] = useState(isEdit);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => { if (isEdit) fetchJob(); }, [id]);

  const fetchJob = async () => {
    setFetchingJob(true);
    try {
      const res = await jobService.getJobById(id);
      setForm(res.data);
    } catch (err) {
      toast.error('Failed to load job');
      navigate('/employer/jobs');
    } finally {
      setFetchingJob(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (error) setError('');
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const errors = {};
    if (!form.title.trim()) errors.title = 'Job title is required';
    if (!form.description.trim()) errors.description = 'Job description is required';
    if (!form.skills.trim()) errors.skills = 'Required skills are required';
    if (!form.location.trim()) errors.location = 'Location is required';
    
    if (form.salary_min && form.salary_max) {
      if (Number(form.salary_min) > Number(form.salary_max)) {
        errors.salary_min = 'Minimum salary cannot be greater than maximum';
      }
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      if (isEdit) {
        await jobService.updateJob(id, form);
        toast.success('Job updated successfully');
      } else {
        await jobService.createJob(form);
        toast.success('Job posted successfully');
      }
      navigate('/employer/jobs');
    } catch (err) {
      const data = err.response?.data;
      if (typeof data === 'object') {
        const first = Object.values(data)[0];
        setError(Array.isArray(first) ? first[0] : String(first));
      } else {
        setError('Failed to save job');
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetchingJob) return (
    <Box className="loading-center">
      <CircularProgress size={32} />
      <Typography sx={{ mt: 2, color: 'var(--text-3)', fontSize: '0.875rem' }}>
        Loading job details...
      </Typography>
    </Box>
  );

  return (
    <Box className="jobform-page">
      <Button 
        startIcon={<ArrowBack />}
        onClick={() => navigate('/employer/jobs')}
        sx={{ mb: 2, color: 'var(--text-3)', textTransform: 'none' }}
      >
        Back to jobs
      </Button>
      
      <Box className="jobform-card">
        <Typography className="jobform-title">{isEdit ? 'Edit Job Posting' : 'New Job Posting'}</Typography>

        {error && <Alert severity="error" className="jobform-alert">{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                label="Job title" 
                name="title"
                value={form.title} 
                onChange={handleChange} 
                required 
                className="jobform-field"
                error={!!fieldErrors.title}
                helperText={fieldErrors.title}
                placeholder="e.g. Senior React Developer"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                multiline 
                rows={6} 
                label="Job description" 
                name="description"
                value={form.description} 
                onChange={handleChange} 
                required 
                className="jobform-field"
                error={!!fieldErrors.description}
                helperText={fieldErrors.description || `${form.description.length} characters`}
                placeholder="Describe the role, responsibilities, and requirements..."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth label="Required skills" name="skills"
                value={form.skills} onChange={handleChange} required
                placeholder="e.g. React, Node.js, MySQL"
                helperText={fieldErrors.skills || "Separate skills with commas"}
                error={!!fieldErrors.skills}
                className="jobform-field"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField 
                fullWidth 
                label="Location" 
                name="location"
                value={form.location} 
                onChange={handleChange} 
                required 
                className="jobform-field"
                error={!!fieldErrors.location}
                helperText={fieldErrors.location}
                placeholder="e.g. Bangalore, Remote"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required className="jobform-field">
                <InputLabel>Job type</InputLabel>
                <Select name="job_type" value={form.job_type} onChange={handleChange} label="Job type">
                  <MenuItem value="full_time">Full Time</MenuItem>
                  <MenuItem value="part_time">Part Time</MenuItem>
                  <MenuItem value="contract">Contract</MenuItem>
                  <MenuItem value="internship">Internship</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <TextField 
                fullWidth 
                label="Min salary (₹)" 
                name="salary_min" 
                type="number"
                value={form.salary_min} 
                onChange={handleChange} 
                className="jobform-field"
                error={!!fieldErrors.salary_min}
                helperText={fieldErrors.salary_min}
                placeholder="e.g. 500000"
              />
            </Grid>
            <Grid item xs={6}>
              <TextField 
                fullWidth 
                label="Max salary (₹)" 
                name="salary_max" 
                type="number"
                value={form.salary_max} 
                onChange={handleChange} 
                className="jobform-field"
                placeholder="e.g. 1000000"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth className="jobform-field">
                <InputLabel>Status</InputLabel>
                <Select name="is_active" value={form.is_active} onChange={handleChange} label="Status">
                  <MenuItem value={true}>Active (visible to candidates)</MenuItem>
                  <MenuItem value={false}>Draft (hidden)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Box className="jobform-actions">
            <Button type="submit" className="employer-btn-primary" disabled={loading}>
              {loading ? <><CircularProgress size={16} sx={{ mr: 1 }} /> Saving…</> : isEdit ? 'Update Job' : 'Post Job'}
            </Button>
            <Button className="jobform-cancel" onClick={() => navigate('/employer/jobs')} disabled={loading}>
              Cancel
            </Button>
          </Box>
        </form>
      </Box>
    </Box>
  );
};

export default JobForm;
