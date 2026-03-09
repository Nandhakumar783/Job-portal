import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Paper, TextField, Button, Typography, Box, Alert, CircularProgress } from '@mui/material';
import { Work } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './Login.css';

const Login = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (error) setError('');
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateForm = () => {
    const errors = {};
    if (!form.username.trim()) errors.username = 'Username is required';
    if (!form.password) errors.password = 'Password is required';
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      const user = await login(form.username, form.password);
      toast.success('Signed in successfully');
      if (user.role === 'employer') navigate('/employer/jobs');
      else if (user.role === 'candidate') navigate('/jobs');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="auth-page">
      <Paper className="auth-card" elevation={0}>
        <Box className="auth-icon-wrap">
          <Work className="auth-icon" />
        </Box>

        <Typography className="auth-title">Sign in</Typography>
        <Typography className="auth-subtitle">Enter your credentials to access your account</Typography>

        {error && <Alert severity="error" className="auth-error">{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth 
            label="Username or Email" 
            name="username"
            value={form.username} 
            onChange={handleChange}
            required 
            autoComplete="username" 
            className="auth-field"
            error={!!fieldErrors.username}
            helperText={fieldErrors.username}
            disabled={loading}
          />
          <TextField
            fullWidth 
            label="Password" 
            name="password" 
            type="password"
            value={form.password} 
            onChange={handleChange}
            required 
            autoComplete="current-password" 
            className="auth-field"
            error={!!fieldErrors.password}
            helperText={fieldErrors.password}
            disabled={loading}
          />
          <Button type="submit" className="auth-submit" disabled={loading}>
            {loading ? <><CircularProgress size={16} sx={{ mr: 1, color: 'inherit' }} /> Signing in…</> : 'Sign in'}
          </Button>
        </form>

        <Typography className="auth-footer-text">
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">Create one</Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;
