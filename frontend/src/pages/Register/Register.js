import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Paper, TextField, Button, Typography, Box, Alert, Grid, CircularProgress } from '@mui/material';
import { Work, Person, Apartment } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import '../Login/Login.css';

const Register = () => {
  const [form, setForm] = useState({
    username: '', email: '', password: '', password2: '',
    first_name: '', last_name: '', role: 'candidate', phone: '', company_name: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    if (fieldErrors[key]) setFieldErrors(prev => ({ ...prev, [key]: '' }));
    if (error) setError('');
  };

  const handleChange = (e) => {
    set(e.target.name, e.target.value);
  };

  const validateForm = () => {
    const errors = {};
    if (!form.first_name.trim()) errors.first_name = 'First name is required';
    if (!form.last_name.trim()) errors.last_name = 'Last name is required';
    if (!form.username.trim()) errors.username = 'Username is required';
    else if (form.username.length < 3) errors.username = 'Username must be at least 3 characters';
    if (!form.email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Invalid email format';
    if (!form.password) errors.password = 'Password is required';
    else if (form.password.length < 8) errors.password = 'Password must be at least 8 characters';
    if (!form.password2) errors.password2 = 'Please confirm your password';
    else if (form.password !== form.password2) errors.password2 = 'Passwords do not match';
    if (form.role === 'employer' && !form.company_name.trim()) errors.company_name = 'Company name is required for employers';
    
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
      await register(form);
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      const data = err.response?.data;
      if (typeof data === 'object') {
        const first = Object.values(data)[0];
        setError(Array.isArray(first) ? first[0] : String(first));
      } else {
        setError('Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="auth-page">
      <Paper className="auth-card auth-card-lg" elevation={0}>
        <Box className="auth-icon-box">
          <Work className="auth-icon" />
        </Box>

        <Typography className="auth-title">Create an account</Typography>
        <Typography className="auth-sub">Choose your role to get started</Typography>

        {error && <Alert severity="error" className="auth-err">{error}</Alert>}

        {/* Role selector */}
        <Box className="role-picker">
          <Button
            className={`role-option ${form.role === 'candidate' ? 'selected' : ''}`}
            onClick={() => set('role', 'candidate')}
          >
            <Person style={{ fontSize: '1.1rem', marginBottom: 4 }} />
            <span className="role-option-name">Candidate</span>
            <span className="role-option-hint">Looking for a job</span>
          </Button>
          <Button
            className={`role-option ${form.role === 'employer' ? 'selected' : ''}`}
            onClick={() => set('role', 'employer')}
          >
            <Apartment style={{ fontSize: '1.1rem', marginBottom: 4 }} />
            <span className="role-option-name">Employer</span>
            <span className="role-option-hint">Hiring talent</span>
          </Button>
        </Box>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={1.5}>
            <Grid item xs={6}>
              <TextField 
                fullWidth 
                label="First name" 
                name="first_name" 
                size="small"
                value={form.first_name} 
                onChange={handleChange} 
                required 
                className="auth-field"
                error={!!fieldErrors.first_name}
                helperText={fieldErrors.first_name}
                disabled={loading}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField 
                fullWidth 
                label="Last name" 
                name="last_name" 
                size="small"
                value={form.last_name} 
                onChange={handleChange} 
                required 
                className="auth-field"
                error={!!fieldErrors.last_name}
                helperText={fieldErrors.last_name}
                disabled={loading}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                label="Username" 
                name="username" 
                size="small"
                value={form.username} 
                onChange={handleChange} 
                required 
                className="auth-field"
                error={!!fieldErrors.username}
                helperText={fieldErrors.username || 'At least 3 characters'}
                disabled={loading}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                label="Email address" 
                name="email" 
                type="email" 
                size="small"
                value={form.email} 
                onChange={handleChange} 
                required 
                className="auth-field"
                error={!!fieldErrors.email}
                helperText={fieldErrors.email}
                disabled={loading}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                label="Phone number (optional)" 
                name="phone" 
                size="small"
                value={form.phone} 
                onChange={handleChange} 
                className="auth-field"
                placeholder="+91 1234567890"
                disabled={loading}
              />
            </Grid>
            {form.role === 'employer' && (
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="Company name" 
                  name="company_name" 
                  size="small"
                  value={form.company_name} 
                  onChange={handleChange} 
                  required 
                  className="auth-field"
                  error={!!fieldErrors.company_name}
                  helperText={fieldErrors.company_name}
                  disabled={loading}
                />
              </Grid>
            )}
            <Grid item xs={6}>
              <TextField 
                fullWidth 
                label="Password" 
                name="password" 
                type="password" 
                size="small"
                value={form.password} 
                onChange={handleChange} 
                required 
                className="auth-field"
                error={!!fieldErrors.password}
                helperText={fieldErrors.password || 'At least 8 characters'}
                disabled={loading}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField 
                fullWidth 
                label="Confirm password" 
                name="password2" 
                type="password" 
                size="small"
                value={form.password2} 
                onChange={handleChange} 
                required 
                className="auth-field"
                error={!!fieldErrors.password2}
                helperText={fieldErrors.password2}
                disabled={loading}
              />
            </Grid>
          </Grid>

          <Button type="submit" className="auth-submit" disabled={loading}>
            {loading ? <><CircularProgress size={16} sx={{ mr: 1, color: 'inherit' }} /> Creating account…</> : 'Create account'}
          </Button>
        </form>

        <Typography className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in</Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Register;
