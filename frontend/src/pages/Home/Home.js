import { useNavigate, Link } from 'react-router-dom';
import { Container, Typography, Button, Box } from '@mui/material';
import {
  LocationOn, AttachMoney, CheckCircle, WorkOutline,
  PersonOutline, ApartmentOutlined, TrendingUp,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import './Home.css';

/* Static preview data shown on hero */
const PREVIEW_JOBS = [
  { title: 'Senior React Developer', company: 'TechCorp India · Bangalore', type: 'Full Time', loc: 'Bangalore', salary: '₹18–28 LPA' },
  { title: 'Product Designer', company: 'Nimbus Labs · Remote', type: 'Remote', loc: 'Remote', salary: '₹12–18 LPA' },
  { title: 'Backend Engineer (Node)', company: 'DataFlow · Chennai', type: 'Full Time', loc: 'Chennai', salary: '₹20–32 LPA' },
  { title: 'Marketing Manager', company: 'GrowthHQ · Mumbai', type: 'Contract', loc: 'Mumbai', salary: '₹8–14 LPA' },
];

const HOW_STEPS_CANDIDATE = [
  { step: '01', title: 'Create your profile', desc: 'Sign up as a candidate, fill in your details, and set your job preferences.' },
  { step: '02', title: 'Browse & apply', desc: 'Search open positions and submit your resume with a one-click application.' },
  { step: '03', title: 'Track progress', desc: 'Monitor every application\'s status in real-time — from applied to offer.' },
];

const HOW_STEPS_EMPLOYER = [
  { step: '01', title: 'Create your company account', desc: 'Register as an employer and set up your company profile.' },
  { step: '02', title: 'Post job listings', desc: 'Publish detailed job postings and reach thousands of qualified candidates.' },
  { step: '03', title: 'Manage your pipeline', desc: 'Review applications, shortlist candidates, and schedule interviews — all in one place.' },
];

const CANDIDATE_FEATURES = [
  'Browse thousands of active job listings',
  'Upload and manage your resume',
  'Track all applications in one dashboard',
  'Receive real-time status notifications',
];

const EMPLOYER_FEATURES = [
  'Post unlimited job listings',
  'Review and filter applicants',
  'Schedule interviews with built-in scheduler',
  'Update candidate statuses with one click',
];

const Home = () => {
  const navigate = useNavigate();
  const { user, isCandidate, isEmployer } = useAuth();

  return (
    <Box className="home-wrap">

      {/* HERO */}
      <Box className="hero">
        <Container maxWidth="lg">
          <Box className="hero-grid">

            {/* Left — Text */}
            <Box>
              <Box className="hero-eyebrow">
                <span className="hero-eyebrow-dot" />
                Applicant Tracking System
              </Box>

              <Typography variant="h1" className="hero-title">
                Find the right job.<br />Hire the right talent.
              </Typography>

              <Typography className="hero-desc">
                Job Portal ATS gives candidates a transparent view of every
                application, and employers a full hiring pipeline — from posting
                to final offer.
              </Typography>

              <Box className="hero-actions">
                {!user && (
                  <>
                    <Button className="btn-primary" onClick={() => navigate('/register')}>
                      Get started free
                    </Button>
                    <Button className="btn-secondary" onClick={() => navigate('/jobs')}>
                      Browse open jobs
                    </Button>
                  </>
                )}
                {isCandidate && (
                  <>
                    <Button className="btn-primary" onClick={() => navigate('/jobs')}>Explore jobs</Button>
                    <Button className="btn-secondary" onClick={() => navigate('/my-applications')}>My applications</Button>
                  </>
                )}
                {isEmployer && (
                  <>
                    <Button className="btn-primary" onClick={() => navigate('/employer/jobs/create')}>Post a job</Button>
                    <Button className="btn-secondary" onClick={() => navigate('/employer/applications')}>View candidates</Button>
                  </>
                )}
              </Box>

              <Box className="hero-trust">
                <span className="hero-trust-item"><CheckCircle /> Free to join</span>
                <span className="hero-trust-item"><CheckCircle /> No spam</span>
                <span className="hero-trust-item"><CheckCircle /> Resume protected</span>
              </Box>
            </Box>

            {/* Right — Preview card */}
            <Box className="hero-preview">
              <Box className="preview-header">
                <Typography className="preview-header-title">Open Positions</Typography>
                <span className="preview-header-count">1,000+ listings</span>
              </Box>

              {PREVIEW_JOBS.map((j, i) => (
                <Box key={i} className="preview-job" onClick={() => navigate('/jobs')}>
                  <Box className="preview-job-top">
                    <Typography className="preview-job-title">{j.title}</Typography>
                    <span className="preview-job-type">{j.type}</span>
                  </Box>
                  <Typography className="preview-job-company">{j.company}</Typography>
                  <Box className="preview-job-meta">
                    <span className="preview-job-meta-item">
                      <LocationOn /> {j.loc}
                    </span>
                    <span className="preview-job-meta-item">
                      <AttachMoney />
                      <Typography component="span" className="preview-salary">{j.salary}</Typography>
                    </span>
                  </Box>
                </Box>
              ))}

              <Box className="preview-footer">
                <button className="preview-footer-link" onClick={() => navigate('/jobs')}>
                  View all open positions →
                </button>
              </Box>
            </Box>

          </Box>
        </Container>
      </Box>

      {/* STATS */}
      <Box className="stats-section">
        <Container maxWidth="lg">
          <Box className="stats-grid">
            {[
              { num: '1,000+', label: 'Active job listings' },
              { num: '500+', label: 'Registered employers' },
              { num: '10,000+', label: 'Job seekers' },
            ].map((s, i) => (
              <Box key={i} className="stat-item">
                <Typography className="stat-number">{s.num}</Typography>
                <Typography className="stat-label">{s.label}</Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      {/* HOW IT WORKS */}
      <Box className="how-section">
        <Container maxWidth="lg">
          <Typography className="section-eyebrow">How it works</Typography>
          <Typography className="section-title">Simple. Transparent. Fast.</Typography>
          <Typography className="section-desc" style={{ maxWidth: 520 }}>
            Whether you're looking for a job or looking to hire, the process takes minutes — not days.
          </Typography>

          <Box>
            <Typography style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-3)', margin: '48px 0 16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              For Candidates
            </Typography>
            <Box className="how-grid">
              {HOW_STEPS_CANDIDATE.map((s) => (
                <Box key={s.step} className="how-step">
                  <Box className="how-step-num">{s.step}</Box>
                  <Typography className="how-step-title">{s.title}</Typography>
                  <Typography className="how-step-desc">{s.desc}</Typography>
                </Box>
              ))}
            </Box>

            <Typography style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-3)', margin: '40px 0 16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              For Employers
            </Typography>
            <Box className="how-grid">
              {HOW_STEPS_EMPLOYER.map((s) => (
                <Box key={s.step} className="how-step">
                  <Box className="how-step-num">{s.step}</Box>
                  <Typography className="how-step-title">{s.title}</Typography>
                  <Typography className="how-step-desc">{s.desc}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* ROLE CARDS */}
      <Box className="roles-section">
        <Container maxWidth="lg">
          <Typography className="section-eyebrow">Built for everyone</Typography>
          <Typography className="section-title">Choose how you want to use Job Portal</Typography>

          <Box className="roles-grid">
            {/* Candidate */}
            <Box className="role-card">
              <Box className="role-card-icon role-card-icon-candidate">
                <PersonOutline />
              </Box>
              <Typography className="role-card-title">For Candidates</Typography>
              <Typography className="role-card-desc">
                Discover opportunities, manage your applications, and get hired — all from one dashboard.
              </Typography>
              <ul className="role-card-features">
                {CANDIDATE_FEATURES.map((f, i) => (
                  <li key={i}><CheckCircle /> {f}</li>
                ))}
              </ul>
              {!user && (
                <Button className="btn-primary" onClick={() => navigate('/register')}>
                  Sign up as candidate
                </Button>
              )}
            </Box>

            {/* Employer */}
            <Box className="role-card">
              <Box className="role-card-icon role-card-icon-employer">
                <ApartmentOutlined />
              </Box>
              <Typography className="role-card-title">For Employers</Typography>
              <Typography className="role-card-desc">
                Post jobs, manage applicants, and build your team with our streamlined ATS platform.
              </Typography>
              <ul className="role-card-features">
                {EMPLOYER_FEATURES.map((f, i) => (
                  <li key={i}><CheckCircle /> {f}</li>
                ))}
              </ul>
              {!user && (
                <Button className="btn-secondary" onClick={() => navigate('/register')}>
                  Sign up as employer
                </Button>
              )}
            </Box>
          </Box>
        </Container>
      </Box>

      {/* CTA */}
      {!user && (
        <Box className="cta-section">
          <Container maxWidth="lg">
            <Box className="cta-inner">
              <Box>
                <Typography className="cta-title">Ready to get started?</Typography>
                <Typography className="cta-desc">
                  Join thousands of professionals using Job Portal ATS today.
                </Typography>
              </Box>
              <Box className="hero-actions">
                <Button className="btn-primary" onClick={() => navigate('/register')}>Create free account</Button>
                <Button className="btn-secondary" onClick={() => navigate('/login')}>Sign in</Button>
              </Box>
            </Box>
          </Container>
        </Box>
      )}

      {/* FOOTER */}
      <Box className="home-footer">
        <Container maxWidth="lg">
          <Box className="home-footer-content">
            <Typography className="footer-brand">Job Portal ATS</Typography>
            <Typography className="footer-copy">© 2026 Job Portal ATS. All rights reserved.</Typography>
          </Box>
        </Container>
      </Box>

    </Box>
  );
};

export default Home;
