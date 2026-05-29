# FlowDesk — Project Management System

A modern, production-ready project management system built for small software teams.

![Tech Stack](https://img.shields.io/badge/React-18-blue) ![Node](https://img.shields.io/badge/Node.js-20-green) ![MongoDB](https://img.shields.io/badge/MongoDB-7-brightgreen) ![Tailwind](https://img.shields.io/badge/Tailwind-3-cyan)

---

## Features

- **Role-based auth** — Admin and Employee roles with JWT
- **Admin Dashboard** — Project stats, team productivity, activity feed
- **Employee Dashboard** — Personal tasks, deadlines, progress
- **Project Management** — Full CRUD, file uploads, team assignment
- **Task Management** — Kanban board, status updates, work notes
- **Auto Task Generator** — Auto-creates phased tasks when a project is created
- **Daily Reports** — Employees submit EOD reports; admin sees all
- **Notifications** — Real-time alerts for assignments, deadlines, completions
- **Dark/Light Mode** — Persistent theme toggle
- **Mobile Responsive** — Works on all screen sizes

---

## Folder Structure

```
project-mgmt/
├── backend/
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Auth middleware
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routes
│   ├── uploads/            # File uploads (gitignored)
│   │   ├── projects/
│   │   └── tasks/
│   ├── utils/
│   │   ├── autoTaskGenerator.js
│   │   └── seed.js
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── notifications/
│   │   │   │   └── NotificationBadge.jsx
│   │   │   └── ui/
│   │   │       ├── Layout.jsx
│   │   │       └── components.jsx
│   │   ├── contexts/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── EmployeeDashboard.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotificationsPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── ProjectDetailPage.jsx
│   │   │   ├── ProjectsPage.jsx
│   │   │   ├── ReportsPage.jsx
│   │   │   ├── TasksPage.jsx
│   │   │   └── TeamPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── helpers.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── index.js
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── tailwind.config.js
│
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## Quick Start (Local Development)

### Prerequisites

- Node.js v18+ 
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com))
- npm or yarn

---

### 1. Clone & Install

```bash
# Clone the repo
git clone <your-repo-url>
cd project-mgmt

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

### 2. Configure Environment Variables

**Backend:**
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/flowdesk
JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

**Frontend:**
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

---

### 3. Seed the Database

```bash
cd backend
node utils/seed.js
```

This creates:
- **Admin:** `admin@company.com` / `admin123`
- **6 Employees:** `rahul@company.com` / `emp123` (and 5 others)
- 1 sample project with 5 tasks

---

### 4. Start Development Servers

**Backend** (Terminal 1):
```bash
cd backend
npm run dev
# Runs on http://localhost:5000
```

**Frontend** (Terminal 2):
```bash
cd frontend
npm start
# Runs on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) and log in!

---

## Demo Credentials

| Role     | Email                  | Password |
|----------|------------------------|----------|
| Admin    | admin@company.com      | admin123 |
| Employee | rahul@company.com      | emp123   |
| Employee | priya@company.com      | emp123   |
| Employee | amit@company.com       | emp123   |
| Employee | neha@company.com       | emp123   |
| Employee | arjun@company.com      | emp123   |
| Employee | kavya@company.com      | emp123   |

---

## API Reference

### Auth
| Method | Endpoint                    | Access    | Description           |
|--------|-----------------------------|-----------|-----------------------|
| POST   | /api/auth/login             | Public    | Login                 |
| GET    | /api/auth/me                | All       | Get current user      |
| PUT    | /api/auth/profile           | All       | Update profile        |
| PUT    | /api/auth/change-password   | All       | Change password       |

### Users (Admin only)
| Method | Endpoint            | Description        |
|--------|---------------------|--------------------|
| GET    | /api/users          | List all users     |
| POST   | /api/users          | Create user        |
| PUT    | /api/users/:id      | Update user        |
| DELETE | /api/users/:id      | Deactivate user    |

### Projects
| Method | Endpoint                      | Access    | Description           |
|--------|-------------------------------|-----------|-----------------------|
| GET    | /api/projects                 | All       | List projects         |
| POST   | /api/projects                 | Admin     | Create project        |
| GET    | /api/projects/:id             | All       | Get project           |
| PUT    | /api/projects/:id             | Admin     | Update project        |
| DELETE | /api/projects/:id             | Admin     | Delete project        |
| POST   | /api/projects/:id/upload      | Admin     | Upload file           |

### Tasks
| Method | Endpoint                    | Access    | Description           |
|--------|-----------------------------|-----------|-----------------------|
| GET    | /api/tasks                  | All       | List tasks            |
| POST   | /api/tasks                  | Admin     | Create task           |
| GET    | /api/tasks/:id              | All       | Get task              |
| PUT    | /api/tasks/:id              | All       | Update task           |
| DELETE | /api/tasks/:id              | Admin     | Delete task           |
| POST   | /api/tasks/:id/notes        | All       | Add work note         |

### Dashboard
| Method | Endpoint               | Access    | Description           |
|--------|------------------------|-----------|-----------------------|
| GET    | /api/dashboard/admin   | Admin     | Admin dashboard data  |
| GET    | /api/dashboard/employee| Employee  | Employee dashboard    |

### Reports
| Method | Endpoint           | Access    | Description           |
|--------|--------------------|-----------|-----------------------|
| GET    | /api/reports       | Admin     | All reports           |
| GET    | /api/reports/today | Admin     | Today's reports       |
| POST   | /api/reports       | Employee  | Submit daily report   |

### Notifications
| Method | Endpoint                        | Access | Description          |
|--------|---------------------------------|--------|----------------------|
| GET    | /api/notifications              | All    | Get notifications    |
| PUT    | /api/notifications/:id/read     | All    | Mark as read         |
| PUT    | /api/notifications/read-all     | All    | Mark all read        |

---

## Deployment

### Option A: Docker Compose (Recommended)

```bash
# At the root of the project
docker-compose up -d

# Seed the database (first time only)
docker exec flowdesk_backend node utils/seed.js
```

Access at [http://localhost:3000](http://localhost:3000)

---

### Option B: Manual VPS Deployment (Ubuntu)

#### Backend with PM2

```bash
# Install PM2 globally
npm install -g pm2

cd backend
cp .env.example .env
# Edit .env with production values (MongoDB Atlas URI, strong JWT_SECRET)
npm install --only=production

# Start with PM2
pm2 start server.js --name flowdesk-backend
pm2 save
pm2 startup   # Follow the printed command to enable on reboot
```

#### Frontend Build

```bash
cd frontend
cp .env.example .env
# Edit .env — set REACT_APP_API_URL to your backend domain
npm install
npm run build
# /build folder is ready to serve
```

#### Nginx for Frontend (Ubuntu)

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /var/www/flowdesk;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Copy build files
sudo cp -r frontend/build/* /var/www/flowdesk/

# Restart nginx
sudo systemctl restart nginx
```

#### SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

### Option C: MongoDB Atlas (Cloud Database)

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Whitelist your server IP in Network Access
3. Create a DB user and copy the connection string
4. Set `MONGODB_URI` in your backend `.env`:
   ```
   MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/flowdesk
   ```

---

## Environment Variables Reference

### Backend `.env`

| Variable       | Required | Default     | Description                         |
|----------------|----------|-------------|-------------------------------------|
| PORT           | No       | 5000        | Server port                         |
| MONGODB_URI    | Yes      | —           | MongoDB connection string           |
| JWT_SECRET     | Yes      | —           | Secret key for JWT signing          |
| JWT_EXPIRE     | No       | 7d          | Token expiry (e.g. 1d, 7d, 30d)     |
| FRONTEND_URL   | No       | *           | CORS allowed origin                 |

---

## Tech Stack

| Layer       | Technology                              |
|-------------|-----------------------------------------|
| Frontend    | React 18, Tailwind CSS, Framer Motion   |
| Charts      | Recharts                                |
| Icons       | Lucide React                            |
| HTTP Client | Axios                                   |
| Backend     | Node.js, Express                        |
| Database    | MongoDB, Mongoose                       |
| Auth        | JWT, bcryptjs                           |
| File Upload | Multer                                  |
| Realtime    | Socket.io (notifications)               |
| Deployment  | Docker, Nginx, PM2                      |

---

## License

MIT — free for personal and commercial use.
