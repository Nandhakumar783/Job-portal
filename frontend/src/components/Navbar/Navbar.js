import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Button, Box,
  IconButton, Menu, MenuItem, Avatar, Container, Divider,
} from '@mui/material';
import { Work } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isEmployer, isCandidate } = useAuth();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);

  const handleMenu  = (e) => setAnchor(e.currentTarget);
  const handleClose = () => setAnchor(null);
  const handleLogout = () => { logout(); navigate('/login'); handleClose(); };

  const initial = (user?.first_name?.[0] || user?.username?.[0] || 'U').toUpperCase();

  return (
    <AppBar position="sticky" className="navbar" elevation={0}>
      <Container className="navbar-container">
        <Toolbar className="navbar-toolbar" disableGutters>

          {/* Logo */}
          <Box component={Link} to="/" className="navbar-logo">
            <Work className="navbar-logo-icon" />
            <Typography className="navbar-brand">Job Portal</Typography>
          </Box>

          {/* Right side */}
          {user ? (
            <Box className="navbar-links">
              {isCandidate && (
                <>
                  <Button className="nav-link" component={Link} to="/jobs">Browse Jobs</Button>
                  <Button className="nav-link" component={Link} to="/my-applications">Applications</Button>
                </>
              )}
              {isEmployer && (
                <>
                  <Button className="nav-link" component={Link} to="/employer/jobs">Jobs</Button>
                  <Button className="nav-link" component={Link} to="/employer/applications">Candidates</Button>
                </>
              )}

              <span className="nav-role-tag">{user.role}</span>

              <IconButton className="nav-avatar-btn" onClick={handleMenu} disableRipple>
                <Avatar className="nav-avatar">{initial}</Avatar>
              </IconButton>

              <Menu
                anchorEl={anchor}
                open={Boolean(anchor)}
                onClose={handleClose}
                PaperProps={{ className: 'nav-menu-paper' }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              >
                {/* User info header */}
                <Box className="nav-menu-header">
                  <Typography className="nav-menu-name">
                    {user.first_name ? `${user.first_name} ${user.last_name}` : user.username}
                  </Typography>
                  <Typography className="nav-menu-email">{user.email}</Typography>
                </Box>

                <MenuItem className="nav-menu-item" onClick={() => { navigate('/profile'); handleClose(); }}>
                  Profile & Settings
                </MenuItem>

                <Divider className="nav-divider" />

                <MenuItem className="nav-menu-item nav-menu-danger" onClick={handleLogout}>
                  Sign Out
                </MenuItem>
              </Menu>
            </Box>
          ) : (
            <Box className="nav-auth">
              <Button className="nav-signin" component={Link} to="/login">Sign in</Button>
              <Button className="nav-signup" component={Link} to="/register">Sign up</Button>
            </Box>
          )}

        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
