import { useState, useEffect } from 'react';
import { Box, Typography, TextField, Button, Grid, Alert, CircularProgress } from '@mui/material';
import { CheckCircle } from '@mui/icons-material';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './Profile.css';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({ first_name: '', last_name: '', email: '', phone: '', company_name: '' });
  const [pwData, setPwData] = useState({ old_password: '', new_password: '', new_password2: '' });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [error, setError] = useState('');
  const [pwError, setPwError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [pwFieldErrors, setPwFieldErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (user) setProfile({
      first_name: user.first_name || '', last_name: user.last_name || '',
      email: user.email || '', phone: user.phone || '', company_name: user.company_name || '',
    });
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile(p => ({ ...p, [name]: value }));
    if (fieldErrors[name]) setFieldErrors(prev => ({ ...prev, [name]: '' }));
    if (error) setError('');
  };
  
  const handlePwChange = (e) => {
    const { name, value } = e.target;
    setPwData(p => ({ ...p, [name]: value }));
    if (pwFieldErrors[name]) setPwFieldErrors(prev => ({ ...prev, [name]: '' }));
    if (pwError) setPwError('');
  };

  const extractError = (err) => {
    const data = err.response?.data;
    if (typeof data === 'object') {
      const first = Object.values(data)[0];
      return Array.isArray(first) ? first[0] : String(first);
    }
    return 'An error occurred';
  };

  const validateProfile = () => {
    const errors = {};
    if (!profile.first_name.trim()) errors.first_name = 'First name is required';
    if (!profile.last_name.trim()) errors.last_name = 'Last name is required';
    if (!profile.email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) errors.email = 'Invalid email format';
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePassword = () => {
    const errors = {};
    if (!pwData.old_password) errors.old_password = 'Current password is required';
    if (!pwData.new_password) errors.new_password = 'New password is required';
    else if (pwData.new_password.length < 8) errors.new_password = 'Password must be at least 8 characters';
    if (!pwData.new_password2) errors.new_password2 = 'Please confirm your password';
    else if (pwData.new_password !== pwData.new_password2) errors.new_password2 = 'Passwords do not match';
    
    setPwFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!validateProfile()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccessMessage('');
    try {
      const res = await authService.updateProfile(profile);
      updateUser(res.data);
      setSuccessMessage('Profile updated successfully');
      toast.success('Profile updated successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setPwLoading(true);
    setPwError('');
    try {
      await authService.changePassword(pwData);
      toast.success('Password changed successfully');
      setPwData({ old_password: '', new_password: '', new_password2: '' });
    } catch (err) {
      setPwError(extractError(err));
    } finally {
      setPwLoading(false);
    }
  };

  const initial = (user?.first_name?.[0] || user?.username?.[0] || 'U').toUpperCase();

  return (
    <Box className="profile-page">
      {/* Avatar row */}
      <Box className="profile-avatar-row">
        <Box className="profile-avatar">{initial}</Box>
        <Box>
          <Typography className="profile-user-name">
            {user?.first_name} {user?.last_name}
          </Typography>
          <Typography className="profile-user-email">{user?.email}</Typography>
          <span className="profile-role-tag">{user?.role}</span>
        </Box>
      </Box>

      {error && <Alert severity="error" className="profile-alert">{error}</Alert>}
      {successMessage && (
        <Alert severity="success" className="profile-alert" icon={<CheckCircle />}>
          {successMessage}
        </Alert>
      )}

      {/* Personal info */}
      <Box className="profile-section">
        <Typography className="profile-section-title">Personal Information</Typography>
        <form onSubmit={handleProfileSubmit}>
          <Grid container spacing={1.5}>
            <Grid item xs={6}>
              <TextField 
                fullWidth 
                label="First name" 
                name="first_name"
                value={profile.first_name} 
                onChange={handleProfileChange} 
                required 
                className="profile-field"
                error={!!fieldErrors.first_name}
                helperText={fieldErrors.first_name}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField 
                fullWidth 
                label="Last name" 
                name="last_name"
                value={profile.last_name} 
                onChange={handleProfileChange} 
                required 
                className="profile-field"
                error={!!fieldErrors.last_name}
                helperText={fieldErrors.last_name}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                label="Email" 
                name="email" 
                type="email"
                value={profile.email} 
                onChange={handleProfileChange} 
                required 
                className="profile-field"
                error={!!fieldErrors.email}
                helperText={fieldErrors.email}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField 
                fullWidth 
                label="Phone" 
                name="phone"
                value={profile.phone} 
                onChange={handleProfileChange} 
                className="profile-field"
                placeholder="+91 1234567890"
              />
            </Grid>
            {user?.role === 'employer' && (
              <Grid item xs={12}>
                <TextField 
                  fullWidth 
                  label="Company name" 
                  name="company_name"
                  value={profile.company_name} 
                  onChange={handleProfileChange} 
                  className="profile-field"
                />
              </Grid>
            )}
          </Grid>
          <Button type="submit" className="profile-save-btn" disabled={loading}>
            {loading ? <><CircularProgress size={16} sx={{ mr: 1 }} /> Saving…</> : 'Save changes'}
          </Button>
        </form>
      </Box>

      {/* Change password */}
      <Box className="profile-section">
        <Typography className="profile-section-title">Change Password</Typography>
        {pwError && <Alert severity="error" className="profile-alert" sx={{ mb: 2 }}>{pwError}</Alert>}
        <form onSubmit={handlePwSubmit}>
          <TextField 
            fullWidth 
            label="Current password" 
            name="old_password" 
            type="password"
            value={pwData.old_password} 
            onChange={handlePwChange} 
            required 
            className="profile-field"
            error={!!pwFieldErrors.old_password}
            helperText={pwFieldErrors.old_password}
          />
          <TextField 
            fullWidth 
            label="New password" 
            name="new_password" 
            type="password"
            value={pwData.new_password} 
            onChange={handlePwChange} 
            required 
            className="profile-field"
            error={!!pwFieldErrors.new_password}
            helperText={pwFieldErrors.new_password || 'At least 8 characters'}
          />
          <TextField 
            fullWidth 
            label="Confirm new password" 
            name="new_password2" 
            type="password"
            value={pwData.new_password2} 
            onChange={handlePwChange} 
            required 
            className="profile-field"
            error={!!pwFieldErrors.new_password2}
            helperText={pwFieldErrors.new_password2}
          />
          <Button type="submit" className="profile-save-btn" disabled={pwLoading}>
            {pwLoading ? <><CircularProgress size={16} sx={{ mr: 1 }} /> Updating…</> : 'Update password'}
          </Button>
        </form>
      </Box>
    </Box>
  );
};

export default Profile;
