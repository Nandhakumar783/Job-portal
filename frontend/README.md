# Job Portal — Frontend

React frontend for the **Job Portal Applicant Tracking System (ATS)**.  
Built with React 19 and Material UI, targeting the Django REST API backend.

---

## Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 19.x | UI framework |
| Material UI (MUI) | 7.x | Component library |
| React Router DOM | 7.x | Client-side routing |
| Axios | 1.x | HTTP API client |
| React Toastify | 11.x | Toast notifications |
| Inter (Google Fonts) | — | Typography |

---

## Prerequisites

- **Node.js** v16 or higher — [download](https://nodejs.org)
- **npm** (comes with Node)
- **Backend API** running at `http://localhost:8000` (see backend README)

---

## Quick Start

### 1. Navigate to the frontend directory

```bash
cd e:\JobPortal\frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the environment file

Create a `.env` file in the `frontend/` directory:

```env
REACT_APP_API_URL=http://localhost:8000/api
```

### 4. Start the development server

```bash
npm start
```

The app opens automatically at **http://localhost:3000**

> Make sure the Django backend is running before starting the frontend.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm start` | Start development server (hot reload) |
| `npm run build` | Create optimized production build in `/build` |
| `npm test` | Run the test suite |
| `npm run eject` | Eject from Create React App (irreversible) |

---

## Project Structure

```
frontend/
├── public/                     # Static assets (index.html, favicon)
├── src/
│   ├── components/
│   │   ├── Navbar/
│   │   │   ├── Navbar.js       # Top navigation bar
│   │   │   └── Navbar.css
│   │   └── PrivateRoute/
│   │       └── PrivateRoute.js # Role-based route protection
│   │
│   ├── config/
│   │   └── api.js              # Axios instance with JWT interceptors
│   │
│   ├── context/
│   │   └── AuthContext.js      # Global auth state (login/logout/user)
│   │
│   ├── pages/
│   │   ├── Home/               # Landing page with hero + features
│   │   ├── Login/              # Sign-in form
│   │   ├── Register/           # Registration with role selector
│   │   ├── Profile/            # Profile & password management
│   │   ├── JobList/            # Browse and search job listings
│   │   ├── JobDetail/          # Job details + apply form
│   │   ├── MyApplications/     # Candidate: track applications
│   │   └── employer/
│   │       ├── EmployerJobs/           # Employer: manage job postings
│   │       ├── JobForm/                # Create / edit a job posting
│   │       └── ApplicationManagement/  # Employer: review candidates
│   │
│   ├── services/
│   │   ├── authService.js       # Auth API calls (profile, password)
│   │   ├── jobService.js        # Jobs API calls
│   │   ├── applicationService.js# Applications API calls
│   │   └── interviewService.js  # Interviews API calls
│   │
│   ├── App.js                   # Root component — routes + MUI theme
│   ├── index.css                # Global design tokens + MUI overrides
│   └── index.js                 # React entry point
│
├── .env                         # Environment variables (create this)
└── package.json
```

---

## User Roles & Access

### Candidate

| Feature | Route |
|---|---|
| Browse all jobs | `/jobs` |
| View job detail | `/jobs/:id` |
| My applications | `/my-applications` |
| Profile settings | `/profile` |

### Employer

| Feature | Route |
|---|---|
| Manage job postings | `/employer/jobs` |
| Create new job | `/employer/jobs/create` |
| Edit a job | `/employer/jobs/edit/:id` |
| Review candidates | `/employer/applications` |
| Profile settings | `/profile` |

### Admin

Admins log in at the **frontend** `/login` page using their credentials.  
They can also access the full Django admin panel at `http://localhost:8000/admin/`.

> **How to create an admin account:**
> ```bash
> venv\Scripts\python manage.py createsuperuser
> ```
> Then log in to `http://localhost:8000/admin/` → Users → set `role = admin`.

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `REACT_APP_API_URL` | Base URL of the Django API | `http://localhost:8000/api` |

---

## API Endpoints Consumed

### Authentication (`/api/auth/`)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login/` | Sign in — returns JWT access + refresh tokens |
| `POST` | `/api/auth/register/` | Register new user (candidate or employer) |
| `POST` | `/api/auth/refresh/` | Refresh expired access token |
| `GET` | `/api/auth/me/` | Get logged-in user details |
| `PUT/PATCH` | `/api/auth/profile/` | Update profile information |
| `POST` | `/api/auth/change-password/` | Change account password |

### Jobs (`/api/jobs/`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/jobs/` | List all active jobs (supports `search`, `location`, `job_type`) |
| `GET` | `/api/jobs/{id}/` | Get full details of a single job |
| `POST` | `/api/jobs/` | Create a job posting (employer only) |
| `PUT/PATCH` | `/api/jobs/{id}/` | Update a job (employer, owner only) |
| `DELETE` | `/api/jobs/{id}/` | Delete a job (employer, owner only) |
| `GET` | `/api/jobs/my_jobs/` | Get jobs posted by the logged-in employer |

### Applications (`/api/applications/`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/applications/` | List applications (candidates see own; employers see all) |
| `POST` | `/api/applications/` | Apply for a job (`multipart/form-data` with resume file) |
| `PATCH` | `/api/applications/{id}/update_status/` | Update status (employer only) |
| `GET` | `/api/applications/statistics/` | Get statistics summary |

**Status values:** `applied` → `shortlisted` → `interview_scheduled` → `selected` / `rejected`

### Interviews (`/api/interviews/`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/interviews/` | List interviews for the logged-in user |
| `POST` | `/api/interviews/` | Schedule a new interview (employer only) |
| `PUT/PATCH` | `/api/interviews/{id}/` | Update interview details |
| `GET` | `/api/interviews/upcoming/` | Get upcoming interviews |

---

## How Authentication Works

1. On login, the API returns an **access token** (valid 5 hours) and a **refresh token** (valid 7 days).
2. Tokens are stored in **localStorage**.
3. Every API request automatically includes the access token via an Axios request interceptor.
4. On a `401 Unauthorized` response, the token is automatically refreshed using the refresh token.
5. If the refresh also fails (expired), the user is logged out and redirected to `/login`.

---

## Design System

All styles use **CSS custom properties (variables)** defined in `src/index.css`.

| Token | Value | Used for |
|---|---|---|
| `--bg` | `#0d1117` | Page background |
| `--bg-card` | `#161b22` | Card surfaces |
| `--bg-raised` | `#21262d` | Elevated elements, hover |
| `--border` | `#30363d` | Component borders |
| `--text-1` | `#e6edf3` | Primary text |
| `--text-2` | `#8b949e` | Secondary text |
| `--blue` | `#388bfd` | Primary action / buttons |
| `--green` | `#3fb950` | Salary / success states |

---

## Building for Production

```bash
npm run build
```

Output goes to `/build`. This folder can be deployed to:
- **Nginx / Apache** (serve as static files)
- **Netlify** / **Vercel** (drag-and-drop the `/build` folder)
- **AWS S3 + CloudFront**

---

## Troubleshooting

### Blank page / Network Error
- Confirm the backend is running: `http://localhost:8000/api/`
- Check `.env` has `REACT_APP_API_URL=http://localhost:8000/api`
- Restart the dev server after editing `.env`

### CORS Error in browser console
- Ensure `CORS_ALLOWED_ORIGINS` in the backend `settings.py` includes `http://localhost:3000`

### Login succeeds but pages don't load
- Clear `localStorage` in the browser (DevTools → Application → Local Storage → Clear)
- Try logging in again

### Port 3000 already in use
- React will ask to use another port — press `Y` to accept, or kill the process using port 3000

---

## License

MIT
