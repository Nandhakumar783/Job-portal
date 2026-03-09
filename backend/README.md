# Job Portal — Backend API

Django REST API for the **Job Portal Applicant Tracking System (ATS)**.  
Handles authentication, job postings, applications, interview scheduling, and email notifications.

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Backend Framework | Django | 4.2.x |
| REST API | Django REST Framework | 3.14.x |
| Authentication | djangorestframework-simplejwt | 5.3.x |
| Database | MySQL | 5.7+ / 8.x |
| Async Task Queue | Celery | 5.3.x |
| Message Broker | Redis | — |
| CORS | django-cors-headers | 4.3.x |
| Env Config | python-decouple | 3.8.x |
| File Uploads | Django FileField + Pillow | — |

---

## User Roles

| Role | Permissions |
|---|---|
| **Candidate** | Browse jobs, apply with resume, track own applications |
| **Employer** | Post and manage jobs, review applications, schedule interviews |
| **Admin** | Full access to all data via Django admin panel |

---

## Project Structure

```
backend/
├── job_portal/                 # Main project configuration
│   ├── settings.py             # Django settings (reads from .env)
│   ├── urls.py                 # Root URL configuration
│   └── celery.py               # Celery configuration
│
├── authentication/             # Custom User model & auth endpoints
│   ├── models.py               # CustomUser (extends AbstractUser)
│   ├── serializers.py          # Register, Login, Profile serializers
│   ├── views.py                # Auth API views
│   └── urls.py                 # /api/auth/ routes
│
├── jobs/                       # Job posting management
│   ├── models.py               # Job model
│   ├── serializers.py
│   ├── views.py                # CRUD + my_jobs action
│   └── urls.py                 # /api/jobs/ routes
│
├── applications/               # Application submissions
│   ├── models.py               # Application model (with resume FileField)
│   ├── serializers.py
│   ├── views.py                # Apply, list, update_status action
│   └── urls.py                 # /api/applications/ routes
│
├── interviews/                 # Interview scheduling
│   ├── models.py               # Interview model
│   ├── serializers.py
│   ├── views.py
│   └── urls.py                 # /api/interviews/ routes
│
├── notifications/              # Async email tasks
│   └── tasks.py                # Celery tasks for email notifications
│
├── manage.py
├── requirements.txt
└── .env                        # Environment variables (DO NOT commit to Git)
```

---

## Setup Instructions

Follow these steps **in order** to get the backend running from scratch.

---

### Step 1 — Create & activate a virtual environment

```bash
# Navigate to the backend folder
cd e:\JobPortal\backend

# Create virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Activate it (Mac / Linux)
source venv/bin/activate
```

> You should see `(venv)` at the start of your terminal prompt.

---

### Step 2 — Install dependencies

```bash
pip install -r requirements.txt
```

Packages installed:

| Package | Purpose |
|---|---|
| `Django==4.2.9` | Core framework |
| `djangorestframework==3.14.0` | REST API |
| `djangorestframework-simplejwt==5.3.1` | JWT authentication |
| `django-cors-headers==4.3.1` | Allow React frontend requests |
| `django-filter==23.5` | Query parameter filtering |
| `PyMySQL==1.1.0` | MySQL database driver |
| `python-decouple==3.8` | Read settings from `.env` |
| `celery==5.3.6` | Async task queue |
| `redis==5.0.1` | Redis client for Celery |
| `Pillow==10.4.0` | Image processing |

---

### Step 3 — Create the MySQL database

Open **MySQL Workbench** or your MySQL terminal and run:

```sql
CREATE DATABASE job_portal_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### Step 4 — Configure environment variables

Open the `.env` file in the `backend/` folder and fill in your values:

```env
# Django Core
SECRET_KEY=your-very-long-random-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# MySQL Database
DB_NAME=job_portal_db
DB_USER=root
DB_PASSWORD=your-mysql-password
DB_HOST=localhost
DB_PORT=3306

# Email — use your Gmail with an App Password
# How to get App Password:
#   Google Account → Security → 2-Step Verification → App Passwords
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-gmail@gmail.com
EMAIL_HOST_PASSWORD=your-16-char-app-password
DEFAULT_FROM_EMAIL=your-gmail@gmail.com

# Redis / Celery (required only for email notifications)
CELERY_BROKER_URL=redis://localhost:6379/0
CELERY_RESULT_BACKEND=redis://localhost:6379/0
```

> **SECRET_KEY** — generate a unique one:
> ```bash
> python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
> ```

> **Email is optional for basic use** — if you don't set it up, the API still works fully, only email notifications won't be sent.

---

### Step 5 — Run database migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

---

### Step 6 — Create an admin account

```bash
python manage.py createsuperuser
```

Follow the prompts to set a username, email, and password.

After creation, log in to `http://localhost:8000/admin/` → go to **Users** → find your superuser → set the `role` field to **admin** → Save.

---

### Step 7 — Start the development server

```bash
python manage.py runserver
```

The API is now available at **`http://localhost:8000`**

- API root: `http://localhost:8000/api/`
- Admin panel: `http://localhost:8000/admin/`

---

### Step 8 — (Optional) Start Redis + Celery for email notifications

If you want email notifications to work, you need Redis and Celery running.

**Start Redis** (in a separate terminal):
```bash
redis-server
```

**Start Celery worker** (in another terminal, with venv activated):
```bash
venv\Scripts\activate
celery -A job_portal worker --loglevel=info
```

---

## API Reference

### Authentication — `/api/auth/`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register/` | Register a new user | ❌ Public |
| `POST` | `/api/auth/login/` | Login — returns `access` + `refresh` tokens | ❌ Public |
| `POST` | `/api/auth/refresh/` | Refresh expired access token | ❌ Public |
| `GET` | `/api/auth/me/` | Get current user profile | ✅ Any |
| `PUT/PATCH` | `/api/auth/profile/` | Update profile | ✅ Any |
| `POST` | `/api/auth/change-password/` | Change account password | ✅ Any |

---

### Jobs — `/api/jobs/`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/jobs/` | List active jobs | ✅ Any |
| `POST` | `/api/jobs/` | Create a new job | ✅ Employer only |
| `GET` | `/api/jobs/{id}/` | Get a job's full details | ✅ Any |
| `PUT/PATCH` | `/api/jobs/{id}/` | Update a job | ✅ Employer (owner) |
| `DELETE` | `/api/jobs/{id}/` | Delete a job | ✅ Employer (owner) |
| `GET` | `/api/jobs/my_jobs/` | Get employer's own job postings | ✅ Employer only |
| `GET` | `/api/jobs/{id}/applications/` | List applications for a job | ✅ Employer only |

**Supported query parameters for `GET /api/jobs/`:**

| Parameter | Example | Description |
|---|---|---|
| `search` | `?search=react` | Search in title, description, skills |
| `location` | `?location=Chennai` | Filter by location |
| `job_type` | `?job_type=full_time` | Filter by type |
| `is_active` | `?is_active=true` | Show only active listings |

**Job type values:** `full_time`, `part_time`, `contract`, `internship`

---

### Applications — `/api/applications/`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/applications/` | List applications (role-filtered) | ✅ Any |
| `POST` | `/api/applications/` | Apply for a job | ✅ Candidate only |
| `GET` | `/api/applications/{id}/` | Get application details | ✅ Any |
| `PATCH` | `/api/applications/{id}/update_status/` | Update candidate status | ✅ Employer only |
| `GET` | `/api/applications/statistics/` | Get application stats | ✅ Any |

**Status workflow:**

```
applied  →  shortlisted  →  interview_scheduled  →  selected
                                                  ↘  rejected
```

> Submitting an application requires `Content-Type: multipart/form-data`  
> (to upload the resume PDF file along with other fields).

---

### Interviews — `/api/interviews/`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/interviews/` | List interviews (role-filtered) | ✅ Any |
| `POST` | `/api/interviews/` | Schedule an interview | ✅ Employer only |
| `GET` | `/api/interviews/{id}/` | Get interview details | ✅ Any |
| `PUT/PATCH` | `/api/interviews/{id}/` | Update interview | ✅ Employer only |
| `GET` | `/api/interviews/upcoming/` | Get upcoming interviews | ✅ Any |

**Interview mode values:** `online`, `in_person`

> Scheduling an interview **automatically sets** the application status to `interview_scheduled`.

---

## Example API Requests

### Register as Employer

```http
POST /api/auth/register/
Content-Type: application/json

{
  "username": "techcorp",
  "email": "hr@techcorp.com",
  "first_name": "Tech",
  "last_name": "Corp",
  "role": "employer",
  "company_name": "Tech Corp Pvt Ltd",
  "password": "securepass123",
  "password2": "securepass123"
}
```

### Register as Candidate

```http
POST /api/auth/register/
Content-Type: application/json

{
  "username": "john_dev",
  "email": "john@email.com",
  "first_name": "John",
  "last_name": "Doe",
  "role": "candidate",
  "password": "securepass123",
  "password2": "securepass123"
}
```

### Login

```http
POST /api/auth/login/
Content-Type: application/json

{
  "username": "john_dev",
  "password": "securepass123"
}
```

Response:
```json
{
  "access": "<JWT_ACCESS_TOKEN>",
  "refresh": "<JWT_REFRESH_TOKEN>",
  "user": { "id": 1, "username": "john_dev", "role": "candidate", ... }
}
```

### Post a Job (Employer)

```http
POST /api/jobs/
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Senior React Developer",
  "description": "We need an experienced React engineer...",
  "skills": "React, TypeScript, Redux, REST APIs",
  "location": "Chennai",
  "job_type": "full_time",
  "salary_min": 800000,
  "salary_max": 1500000
}
```

### Apply for a Job (Candidate)

```http
POST /api/applications/
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

job=1
resume=<PDF file>
cover_letter=I am very interested in this role...
```

### Schedule an Interview (Employer)

```http
POST /api/interviews/
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "application": 5,
  "scheduled_date": "2026-03-20T10:00:00",
  "mode": "online",
  "meeting_link": "https://meet.google.com/abc-defg-hij",
  "notes": "Please join 5 minutes early."
}
```

---

## Admin Panel

Visit `http://localhost:8000/admin/` — log in with your superuser credentials.

Models registered in admin:

| Model | What you can do |
|---|---|
| **Users** | View / edit all users, change roles (candidate / employer / admin) |
| **Jobs** | View, create, edit, deactivate job postings |
| **Applications** | View all applications, change status |
| **Interviews** | View and manage all scheduled interviews |

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `SECRET_KEY` | ✅ Yes | Django secret key — must be long and random |
| `DEBUG` | ✅ Yes | `True` for development, `False` for production |
| `ALLOWED_HOSTS` | ✅ Yes | Comma-separated hostnames, e.g. `localhost,127.0.0.1` |
| `DB_NAME` | ✅ Yes | MySQL database name (e.g. `job_portal_db`) |
| `DB_USER` | ✅ Yes | MySQL username (e.g. `root`) |
| `DB_PASSWORD` | ✅ Yes | MySQL password |
| `DB_HOST` | ✅ Yes | MySQL host (e.g. `localhost`) |
| `DB_PORT` | ✅ Yes | MySQL port (default `3306`) |
| `EMAIL_HOST_USER` | ⚠️ Optional | Gmail address for sending notifications |
| `EMAIL_HOST_PASSWORD` | ⚠️ Optional | Gmail App Password (16 characters) |
| `CELERY_BROKER_URL` | ⚠️ Optional | Redis URL (e.g. `redis://localhost:6379/0`) |
| `CELERY_RESULT_BACKEND` | ⚠️ Optional | Same as broker URL |

---

## Key Notes

- **JWT Tokens** — Access token expires in **5 hours**, refresh token in **7 days**
- **Resume uploads** — Accept PDF, DOC, DOCX only; max size **5 MB**
- **Email notifications** — Sent asynchronously; Redis + Celery must be running
- **CORS** — `http://localhost:3000` is allowed by default for local React development
- **PyMySQL** — Used instead of `mysqlclient`; no C build tools required on Windows

---

## Troubleshooting

### `ModuleNotFoundError: No module named 'MySQLdb'`

Add this at the top of `job_portal/settings.py` (if not already there):
```python
import pymysql
pymysql.install_as_MySQLdb()
```

### `django.db.utils.OperationalError: (1049, "Unknown database 'job_portal_db'")`

The MySQL database doesn't exist yet. Run:
```sql
CREATE DATABASE job_portal_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### `Access denied for user 'root'@'localhost'`

Double-check `DB_PASSWORD` in your `.env` file matches your MySQL root password.

### Emails not sending

- Email settings in `.env` are optional — if not configured, the API still works
- If configured, ensure you're using a **Gmail App Password** (not your regular Gmail password)
- Enable 2-Step Verification on your Google account first, then generate an App Password at:
  `myaccount.google.com → Security → App Passwords`

### Celery not connecting

Ensure Redis is running (`redis-server` in a separate terminal) before starting Celery.

---

## License

MIT
