# Jia — Agile Project Tracker

**Jia** is a full-stack MERN application for Agile project management — inspired by [Atlassian Jira](https://www.atlassian.com/software/jira) workflows (sprints, Kanban boards, issue tracking, and team collaboration). Built from scratch for the Isaii AI MERN Stack Developer Intern technical assessment.

> This is an original implementation. It is **not** a copy of Jira's codebase or UI assets.

## Features

- **Authentication** — JWT-based register/login
- **Role-based access** — Project `admin` and `member` roles
- **Projects** — Create projects with unique keys (e.g. `WEB-1`)
- **Issues** — Task, Bug, Story types with priority and status
- **Kanban board** — Drag-and-drop columns (To Do → In Progress → In Review → Done)
- **Backlog** — Unscheduled work; assign issues to sprints
- **Sprints** — Create, start, and complete Agile sprints
- **Comments** — Collaborate on issues
- **Team management** — Admins invite members by email

## Tech stack

| Layer    | Technology                          |
|----------|-------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, @dnd-kit |
| Backend  | Node.js, Express.js                 |
| Database | MongoDB, Mongoose                   |
| Auth     | JWT, bcryptjs                       |

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) running locally **or** a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string

## Project structure

```
jia/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── api/
├── server/          # Express API
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   └── middleware/
├── package.json     # Root scripts (run both apps)
└── README.md
```

## Environment variables

### Server (`server/.env`)

Copy `server/.env.example` to `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/jia
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

| Variable      | Description                    |
|---------------|--------------------------------|
| `PORT`        | API server port                |
| `MONGODB_URI` | MongoDB connection string      |
| `JWT_SECRET`  | Secret for signing JWT tokens  |
| `JWT_EXPIRE`  | Token expiry (e.g. `7d`)       |
| `CLIENT_URL`  | Frontend URL for CORS          |

### Client (`client/.env`) — optional

```env
VITE_API_URL=/api
```

When using Vite dev server, `/api` is proxied to `http://localhost:5000` (see `client/vite.config.js`).

## Local setup

### 1. Install dependencies

```bash
cd jia
npm install
npm run install:all
```

### 2. Configure environment

```bash
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI and JWT secret
```

### 3. Seed demo data (optional)

```bash
cd server
node seed.js
```

Demo accounts:

| Role   | Email           | Password |
|--------|-----------------|----------|
| Admin  | admin@jia.dev   | demo123  |
| Member | member@jia.dev  | demo123  |

### 4. Run the application

From the project root:

```bash
npm run dev
```

- Frontend: http://localhost:5173  
- API: http://localhost:5000  
- Health check: http://localhost:5000/api/health  

Or run separately:

```bash
npm run server   # API only
npm run client   # Frontend only
```

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/projects` | List user's projects |
| POST | `/api/projects` | Create project |
| GET | `/api/issues/project/:id` | List issues |
| PATCH | `/api/issues/:id/status` | Update status (Kanban) |
| GET | `/api/sprints/project/:id` | List sprints |
| POST | `/api/sprints/:id/start` | Start sprint |
| POST | `/api/comments/issue/:id` | Add comment |

All routes except auth require `Authorization: Bearer <token>`.

## Deployment

### MongoDB Atlas

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Set `MONGODB_URI` in your server environment

### Backend (Render / Railway)

- Root directory: `server`
- Start command: `npm start`
- Set all `server/.env` variables

### Frontend (Vercel / Netlify)

- Root directory: `client`
- Build: `npm run build`
- Set `VITE_API_URL` to your deployed API URL (e.g. `https://your-api.onrender.com/api`)

## Assessment compliance

- Built from scratch with MERN stack
- Jira-inspired Agile workflows (reference only)
- Clean folder structure and reusable React components
- Role-based project permissions
- README with setup and environment configuration

## Author

Developed for the **Isaii AI — MERN Stack Developer Intern** technical assessment.

## License

MIT
