import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './index.css';

import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import JobList from './pages/JobList';
import JobDetail from './pages/JobDetail';
import MyApplications from './pages/MyApplications';

import EmployerJobs from './pages/employer/EmployerJobs';
import JobForm from './pages/employer/JobForm';
import ApplicationManagement from './pages/employer/ApplicationManagement';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#388bfd',
      dark: '#1f6feb',
      contrastText: '#fff',
    },
    background: {
      default: '#0d1117',
      paper:   '#161b22',
    },
    text: {
      primary:   '#e6edf3',
      secondary: '#8b949e',
    },
    divider: '#30363d',
  },
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 6 },
  components: {
    MuiButton:  { styleOverrides: { root: { textTransform: 'none', fontFamily: '"Inter", sans-serif' } } },
    MuiPaper:   { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard:    { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <Navbar />
          <Routes>
            <Route path="/"         element={<Home />} />
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/jobs"     element={<JobList />} />
            <Route path="/jobs/:id" element={<JobDetail />} />

            <Route path="/profile"
              element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/my-applications"
              element={<PrivateRoute allowedRoles={['candidate']}><MyApplications /></PrivateRoute>} />
            <Route path="/employer/jobs"
              element={<PrivateRoute allowedRoles={['employer']}><EmployerJobs /></PrivateRoute>} />
            <Route path="/employer/jobs/create"
              element={<PrivateRoute allowedRoles={['employer']}><JobForm /></PrivateRoute>} />
            <Route path="/employer/jobs/edit/:id"
              element={<PrivateRoute allowedRoles={['employer']}><JobForm /></PrivateRoute>} />
            <Route path="/employer/applications"
              element={<PrivateRoute allowedRoles={['employer']}><ApplicationManagement /></PrivateRoute>} />

            <Route path="/unauthorized" element={
              <div className="empty-state loading-screen">
                <h2 style={{ fontSize: '1.1rem', color: 'var(--text-1)', marginBottom: 6 }}>Access Denied</h2>
                <p style={{ color: 'var(--text-3)', fontSize: '0.875rem' }}>
                  You don't have permission to view this page.
                </p>
              </div>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <ToastContainer
            position="top-right"
            autoClose={3500}
            theme="dark"
            toastStyle={{
              background: '#161b22',
              color: '#e6edf3',
              border: '1px solid #30363d',
              fontSize: '0.875rem',
              fontFamily: 'Inter, sans-serif',
            }}
          />
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
