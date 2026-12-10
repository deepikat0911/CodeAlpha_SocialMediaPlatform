# ConnectSphere – Complete Full-Stack Social Media Platform

ConnectSphere is a production-ready, full-stack social media web application built with **React (Vite)**, **Node.js / Express**, and **PostgreSQL**. It features JWT authentication, profile customization with avatar/cover uploads, rich posts with media, likes, nested/editable comments, user follow graphs, real-time-style notifications, search & explore discovery, and Vercel-ready serverless deployment configurations.

---

## Table of Contents
1. [Architecture & Folder Structure](#1-architecture--folder-structure)
2. [Tech Stack](#2-tech-stack)
3. [Database Setup (PostgreSQL / Neon / Supabase)](#3-database-setup-postgresql--neon--supabase)
4. [Local Development Setup](#4-local-development-setup)
5. [Vercel Deployment Guide](#5-vercel-deployment-guide)
6. [Complete REST API Documentation](#6-complete-rest-api-documentation)
7. [Demo Credentials](#7-demo-credentials)

---

## 1. Architecture & Folder Structure

```text
connectsphere/
├── frontend/                  # React + Vite Single Page Application
│   ├── public/
│   ├── src/
│   │   ├── assets/            # Static SVGs & brand visuals
│   │   ├── components/        # Reusable UI (PostCard, Navbar, Sidebar, RightPanel, etc.)
│   │   ├── context/           # AuthContext & Theme/Toast state
│   │   ├── hooks/             # Custom hooks (useDebounce, useIntersectionObserver)
│   │   ├── layouts/           # MainLayout (3-column responsive social shell)
│   │   ├── pages/             # All 12 core application pages
│   │   ├── services/          # Axios API client & endpoint wrappers
│   │   ├── styles/            # Design system tokens & responsive CSS
│   │   ├── App.jsx            # Route definitions & ProtectedRoute guards
│   │   └── main.jsx           # React entry point
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json            # SPA rewrite rules
│   └── vite.config.js
├── backend/                   # Express.js REST API (Serverless & Standalone ready)
│   ├── config/                # PostgreSQL connection pool (SSL ready)
│   ├── controllers/           # Business logic for Auth, Users, Posts, Comments, Notifications, Search
│   ├── middleware/            # JWT Auth, Optional Auth, Multer Upload, Error Handler
│   ├── routes/                # Express modular routers
│   ├── services/              # Notification & feed query helpers
│   ├── uploads/               # Local media storage (auto-falls back to /tmp in serverless)
│   ├── utils/                 # Validators, JWT helpers, asyncHandler
│   ├── app.js                 # Express application configuration & CORS
│   ├── server.js              # Local HTTP listener & Vercel serverless handler export
│   ├── .env.example
│   ├── package.json
│   └── vercel.json            # Vercel Node serverless routing
├── database/
│   ├── schema.sql             # Complete relational PostgreSQL schema, triggers & indexes
│   └── seed.sql               # Realistic sample users, posts, likes, comments & notifications
├── .gitignore
└── README.md
```

---

## 2. Tech Stack

- **Frontend:** React 18, Vite 5, React Router v6, Axios, CSS3 Custom Properties (Responsive Desktop/Tablet/Mobile 3-column layout).
- **Backend:** Node.js, Express.js, `pg` (node-postgres), `jsonwebtoken`, `bcryptjs`, `multer`, `cors`, `helmet`, `morgan`.
- **Database:** PostgreSQL 15+ (Neon Serverless PostgreSQL, Supabase, or local PostgreSQL).
- **Deployment:** Vercel (separate frontend & backend projects, or monorepo deployment).

---

## 3. Database Setup (PostgreSQL / Neon / Supabase)

### Option A: Neon PostgreSQL (Recommended for Vercel)
1. Go to [neon.tech](https://neon.tech) and create a free account.
2. Click **Create a project**, name it `connectsphere`, and select a region close to your Vercel deployment region.
3. Copy your connection string from the Neon Dashboard (it looks like:
   `postgresql://neondb_owner:password@ep-cool-rain-123456.us-east-2.aws.neon.tech/neondb?sslmode=require`).
4. Open the **Neon SQL Editor** in your browser (or use `psql` locally):
   - Copy and run the entire contents of `database/schema.sql` to create all 6 tables (`users`, `posts`, `likes`, `comments`, `followers`, `notifications`), indexes, foreign keys, and `updated_at` triggers.
   - Copy and run `database/seed.sql` to populate 6 realistic users, 10 posts, likes, comments, follow relationships, and sample notifications.

### Option B: Local PostgreSQL via CLI
```bash
# 1. Create database
createdb connectsphere

# 2. Apply schema
psql -d connectsphere -f database/schema.sql

# 3. Seed realistic sample data
psql -d connectsphere -f database/seed.sql
```

---

## 4. Local Development Setup

### Prerequisites
- **Node.js** v18.0 or higher
- **npm** v9.0 or higher
- **PostgreSQL** connection string (`DATABASE_URL`)

### Step 1: Configure & Start the Backend
```bash
cd connectsphere/backend
npm install
cp .env.example .env
```
Edit `backend/.env` and configure:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/connectsphere
JWT_SECRET=replace_with_a_long_random_64_char_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
Start the backend server:
```bash
npm run dev
```
The API will run at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### Step 2: Configure & Start the Frontend
Open a second terminal:
```bash
cd connectsphere/frontend
npm install
cp .env.example .env
```
Verify `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the Vite development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 5. Vercel Deployment Guide

> **Note:** Deployment requires connecting your own GitHub repository and Vercel + Neon accounts.

### Step 1: Deploy Backend API on Vercel
1. Push the `connectsphere` repository to GitHub.
2. In [Vercel](https://vercel.com), click **Add New → Project** and import your repository.
3. Set the **Root Directory** to `backend`.
4. Add the following **Environment Variables** in Vercel Project Settings:
   - `DATABASE_URL`: Your Neon/Supabase PostgreSQL connection string (`?sslmode=require`).
   - `JWT_SECRET`: A strong random string (e.g., `openssl rand -hex 32`).
   - `JWT_EXPIRES_IN`: `7d`
   - `CLIENT_URL`: Your deployed frontend URL (e.g., `https://connectsphere-app.vercel.app`) — you can add this after deploying the frontend and redeploy.
   - `NODE_ENV`: `production`
5. Click **Deploy**. Copy the resulting backend URL (e.g., `https://connectsphere-api.vercel.app`).

> **Important Note on Serverless File Uploads:** Vercel Serverless Functions have an ephemeral, read-only filesystem outside `/tmp`. Our Multer configuration automatically detects Vercel (`process.env.VERCEL === '1'`) and writes temporary uploads to `/tmp/uploads` while also accepting external image URLs. For permanent production image hosting across cold starts, plug in Cloudinary or AWS S3 in `backend/middleware/uploadMiddleware.js`.

### Step 2: Deploy Frontend on Vercel
1. In Vercel, click **Add New → Project** and import the same repository again.
2. Set the **Root Directory** to `frontend`.
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. Add **Environment Variable**:
   - `VITE_API_URL`: `https://connectsphere-api.vercel.app/api` (replace with your actual backend Vercel URL).
5. Click **Deploy**.
6. Go back to your Backend Vercel project → **Settings → Environment Variables**, update `CLIENT_URL` to your frontend domain (`https://connectsphere-app.vercel.app`), and trigger a redeploy so CORS permits requests from your live frontend.

---

## 6. Complete REST API Documentation

All protected endpoints require header: `Authorization: Bearer <jwt_token>`.

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`username`, `full_name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email` or `username`, `password`) & return JWT |
| `GET` | `/api/auth/me` | Required | Get current authenticated user profile & unread notification count |

### Users (`/api/users`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | Optional | List users / suggested users (`?limit=10&excludeSelf=true`) |
| `GET` | `/api/users/:id` | Optional | Get user profile by numeric ID or `@username` |
| `PUT` | `/api/users/profile` | Required | Update profile (`multipart/form-data` or JSON: `full_name`, `username`, `bio`, `location`, `website`, `avatar`, `cover_image`) |
| `PUT` | `/api/users/password` | Required | Update account password (`current_password`, `new_password`) |
| `DELETE` | `/api/users/account` | Required | Delete authenticated user's account |
| `GET` | `/api/users/:id/followers` | Optional | Get list of followers for user `:id` |
| `GET` | `/api/users/:id/following` | Optional | Get list of users followed by `:id` |
| `POST` | `/api/users/:id/follow` | Required | Follow user `:id` (creates notification) |
| `DELETE` | `/api/users/:id/follow` | Required | Unfollow user `:id` |

### Posts & Likes (`/api/posts`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/posts` | Optional | Fetch paginated feed (`?page=1&limit=10&feed=all|following|explore&userId=`) |
| `GET` | `/api/posts/:id` | Optional | Get single post details with author metadata & like status |
| `POST` | `/api/posts` | Required | Create post (`multipart/form-data` with `caption` and optional `image` or `image_url`) |
| `PUT` | `/api/posts/:id` | Required | Edit own post (`caption`, optional `image`/`image_url`) |
| `DELETE` | `/api/posts/:id` | Required | Delete own post |
| `POST` | `/api/posts/:id/like` | Required | Like post `:id` (prevents duplicates, triggers notification) |
| `DELETE` | `/api/posts/:id/like` | Required | Unlike post `:id` |

### Comments (`/api/posts/:id/comments` & `/api/comments`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/posts/:id/comments` | Optional | Get all comments for post `:id` ordered chronologically |
| `POST` | `/api/posts/:id/comments` | Required | Add a comment (`content`) to post `:id` (triggers notification) |
| `PUT` | `/api/comments/:id` | Required | Edit own comment (`content`) |
| `DELETE` | `/api/comments/:id` | Required | Delete own comment |

### Notifications (`/api/notifications`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Required | Fetch user's notifications + `unreadCount` |
| `PUT` | `/api/notifications/:id/read` | Required | Mark a specific notification as read |
| `PUT` | `/api/notifications/read-all` | Required | Mark all notifications as read |

### Search (`/api/search`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/search?q=<query>` | Optional | Search users (by username/full_name/bio) and posts (by caption) |

---

## 7. Demo Credentials

After running `database/seed.sql`, you can log in immediately with any seeded account (all use password `Password123!`):

- **Email:** `alex.rivera@connectsphere.io` | **Password:** `Password123!`
- **Email:** `maya.lin@connectsphere.io` | **Password:** `Password123!`
- **Email:** `marcus.vance@connectsphere.io` | **Password:** `Password123!`
