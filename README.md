# Intelligent Email Assistant

> A modern, AI-enhanced Gmail client built with **React + Vite**, **Express.js**, **MongoDB**, the **Gmail API**, and **Google Gemini AI**.  
> Summarize long emails, generate context-aware replies, compose & send — all from a single premium dashboard.

---

## Table of Contents

1. [Quick Start (Zero-Config Demo Mode)](#1-quick-start-zero-config-demo-mode)
2. [Full Setup with Real Gmail & Gemini AI](#2-full-setup-with-real-gmail--gemini-ai)
3. [Environment Variables Reference](#3-environment-variables-reference)
4. [Google Cloud Console Setup](#4-google-cloud-console-setup)
5. [Google Gemini API Key Setup](#5-google-gemini-api-key-setup)
6. [MongoDB Atlas Setup](#6-mongodb-atlas-setup)
7. [Project Architecture](#7-project-architecture)
8. [API Endpoints](#8-api-endpoints)
9. [Features](#9-features)
10. [Tech Stack](#10-tech-stack)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Quick Start (Zero-Config Demo Mode)

You can run the entire application **immediately** without any external API keys, Google Cloud configuration, or MongoDB Atlas account. The app includes:

- **Automatic in-memory MongoDB** (via `mongodb-memory-server`) — no installation needed.
- **Rich demo email data** — 5 realistic emails with threads, attachments, and labels.
- **AI fallback engine** — summaries and reply drafts work without a Gemini key.

### Prerequisites

| Tool    | Version  | Check Command      |
|---------|----------|--------------------|
| Node.js | ≥ 18.x   | `node --version`   |
| npm     | ≥ 9.x    | `npm --version`    |

### Steps

```bash
# 1. Clone / navigate to the project directory
cd "Intelligent Email Assistant"

# 2. Install ALL dependencies (root + server + client)
npm run install:all

# 3. Start both backend (port 5000) and frontend (port 5173) simultaneously
npm run dev
```

### What happens

- **Backend** starts at `http://localhost:5000` with an in-memory MongoDB.
- **Frontend** starts at `http://localhost:5173` and proxies `/api` requests to the backend.
- Open `http://localhost:5173` in your browser.
- Click **"Instant Demo Mode"** on the login page — no Google account required.
- You'll land on a fully functional dashboard with sample emails, AI summarization, and reply drafting.

---

## 2. Full Setup with Real Gmail & Gemini AI

To connect your **actual Gmail inbox** and use **live Google Gemini AI**, follow these additional steps:

### Step 1 — Create `server/.env`

Copy the example file and fill in your credentials:

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

# MongoDB Atlas connection string (leave empty for local in-memory)
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/email-assistant?retryWrites=true&w=majority

# JWT Secret (change this for production!)
JWT_SECRET=your_strong_random_jwt_secret_here

# Google OAuth 2.0 (see Section 4 below)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback

# Google Gemini AI (see Section 5 below)
GEMINI_API_KEY=your_gemini_api_key_here

# Encryption key for storing OAuth tokens at rest
ENCRYPTION_SECRET=a_strong_32_character_secret_key
```

### Step 2 — Install & Run

```bash
npm run install:all
npm run dev
```

### Step 3 — Open & Sign In

1. Open `http://localhost:5173`
2. Click **"Continue with Google"**
3. Grant the requested Gmail permissions
4. You'll be redirected to the dashboard with your **real Gmail inbox**

---

## 3. Environment Variables Reference

| Variable              | Required | Default                                 | Description                                         |
|-----------------------|----------|-----------------------------------------|-----------------------------------------------------|
| `PORT`                | No       | `5000`                                  | Backend server port                                 |
| `CLIENT_URL`          | No       | `http://localhost:5173`                  | Frontend origin for CORS and OAuth redirects        |
| `MONGODB_URI`         | No       | *(in-memory fallback)*                  | MongoDB Atlas connection string                     |
| `JWT_SECRET`          | No       | Auto-generated default                  | Secret for signing JWT session tokens               |
| `GOOGLE_CLIENT_ID`    | No*      | *(Demo mode if empty)*                  | Google Cloud OAuth 2.0 Client ID                    |
| `GOOGLE_CLIENT_SECRET`| No*      | *(Demo mode if empty)*                  | Google Cloud OAuth 2.0 Client Secret                |
| `GOOGLE_REDIRECT_URI` | No       | `http://localhost:5000/api/auth/google/callback` | OAuth callback URL                         |
| `GEMINI_API_KEY`      | No*      | *(Fallback AI engine)*                  | Google Gemini API key for AI features               |
| `ENCRYPTION_SECRET`   | No       | Auto-generated default                  | AES-256 key for encrypting stored OAuth tokens      |

> \* These are optional for **Demo Mode** but required for **real Gmail and AI** functionality.

---

## 4. Google Cloud Console Setup

> Required only if you want to connect a **real Gmail account**.

### Step 1 — Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click **"Select a project" → "New Project"**
3. Name it `intelligent-email-assistant` and create it

### Step 2 — Enable Required APIs

In **APIs & Services → Library**, enable:

- **Gmail API**
- **Google People API** (optional, for profile info)

### Step 3 — Configure OAuth Consent Screen

1. Go to **APIs & Services → OAuth consent screen**
2. Choose **External** user type
3. Fill in the app name: `Intelligent Email Assistant`
4. Add your email as the support email
5. Add scopes:
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/gmail.modify`
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/gmail.compose`
   - `https://www.googleapis.com/auth/userinfo.email`
   - `https://www.googleapis.com/auth/userinfo.profile`
6. Add yourself as a **Test User**

### Step 4 — Create OAuth 2.0 Credentials

1. Go to **APIs & Services → Credentials**
2. Click **"Create Credentials" → "OAuth client ID"**
3. Application type: **Web application**
4. Name: `Email Assistant Web Client`
5. **Authorized redirect URIs**: Add `http://localhost:5000/api/auth/google/callback`
6. Click **Create** and copy the **Client ID** and **Client Secret**
7. Paste them into your `server/.env` file

---

## 5. Google Gemini API Key Setup

> Required only for **real AI** email summarization and reply generation.

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Click **"Create API Key"**
3. Copy the API key
4. Paste it into `GEMINI_API_KEY` in your `server/.env` file

> **Note:** Without this key, the app uses an intelligent fallback engine that generates structured summaries and contextual replies deterministically.

---

## 6. MongoDB Atlas Setup

> Required only for **persistent data** across server restarts. Without it, the app uses automatic in-memory MongoDB.

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free **M0 Shared Cluster**
3. Create a database user with a password
4. Whitelist your IP address (or use `0.0.0.0/0` for development)
5. Click **"Connect" → "Connect your application"**
6. Copy the connection string and paste into `MONGODB_URI` in `server/.env`

---

## 7. Project Architecture

```text
Intelligent Email Assistant/
├── package.json                # Root workspace orchestration
├── README.md                   # This file
├── specs.md                    # Software design specification
│
├── server/                     # Express.js Backend
│   ├── package.json
│   ├── .env                    # Environment variables (git-ignored)
│   ├── .env.example            # Template for env configuration
│   └── src/
│       ├── server.js           # Express app entry point
│       ├── config/
│       │   ├── db.js           # MongoDB + MongoMemoryServer fallback
│       │   └── env.js          # Validated environment config
│       ├── models/
│       │   ├── User.js         # User schema
│       │   ├── GmailConnection.js  # Encrypted OAuth tokens
│       │   └── Activity.js     # Activity log schema
│       ├── middleware/
│       │   ├── authMiddleware.js    # JWT verification
│       │   └── errorHandler.js     # Global error handler
│       ├── services/
│       │   ├── gmailService.js     # Gmail API + demo store
│       │   ├── aiService.js        # Gemini AI + fallback engine
│       │   └── activityService.js  # Activity logging
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── emailController.js
│       │   ├── aiController.js
│       │   └── activityController.js
│       └── routes/
│           ├── authRoutes.js
│           ├── emailRoutes.js
│           ├── aiRoutes.js
│           └── activityRoutes.js
│
└── client/                     # React + Vite Frontend
    ├── package.json
    ├── vite.config.js          # Dev server proxy config
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── main.jsx            # React entry point
        ├── App.jsx             # Router & protected routes
        ├── index.css           # Tailwind + custom styles
        ├── context/
        │   └── AuthContext.jsx # Auth state management
        ├── services/
        │   └── api.js          # Axios client with JWT interceptor
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx
        │   ├── SearchBar.jsx
        │   ├── EmailList.jsx
        │   ├── EmailItem.jsx
        │   ├── EmailViewer.jsx
        │   ├── ComposeEmail.jsx
        │   ├── AISummary.jsx
        │   └── AIReply.jsx
        └── pages/
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── Email.jsx
            ├── Activity.jsx
            └── Settings.jsx
```

---

## 8. API Endpoints

### Health

| Method | Endpoint          | Description             |
|--------|-------------------|-------------------------|
| GET    | `/api/health`     | Returns server status   |

### Authentication

| Method | Endpoint                      | Auth | Description                    |
|--------|-------------------------------|------|--------------------------------|
| GET    | `/api/auth/google`            | No   | Get Google OAuth URL           |
| GET    | `/api/auth/google/callback`   | No   | Google OAuth callback handler  |
| POST   | `/api/auth/demo-login`        | No   | Instant demo session login     |
| GET    | `/api/auth/me`                | Yes  | Get current user profile       |
| POST   | `/api/auth/logout`            | No   | Logout user                    |
| POST   | `/api/auth/disconnect-gmail`  | Yes  | Disconnect Gmail account       |

### Emails

| Method | Endpoint                  | Auth | Description                |
|--------|---------------------------|------|----------------------------|
| GET    | `/api/emails`             | Yes  | List emails by folder      |
| GET    | `/api/emails/search?q=`   | Yes  | Search Gmail messages      |
| GET    | `/api/emails/:id`         | Yes  | Get email with thread      |
| POST   | `/api/emails/:id/read`    | Yes  | Mark email as read         |
| POST   | `/api/emails/:id/unread`  | Yes  | Mark email as unread       |
| POST   | `/api/emails/:id/star`    | Yes  | Star/unstar email          |
| POST   | `/api/emails/:id/archive` | Yes  | Archive email              |
| DELETE | `/api/emails/:id`         | Yes  | Move email to trash        |
| POST   | `/api/emails/send`        | Yes  | Send new email             |
| POST   | `/api/emails/:id/reply`   | Yes  | Reply to email             |

### AI (Google Gemini)

| Method | Endpoint                  | Auth | Description                   |
|--------|---------------------------|------|-------------------------------|
| POST   | `/api/ai/summarize`       | Yes  | Generate AI email summary     |
| POST   | `/api/ai/generate-reply`  | Yes  | Generate AI reply draft       |

### Activity

| Method | Endpoint        | Auth | Description              |
|--------|-----------------|------|--------------------------|
| GET    | `/api/activity` | Yes  | Get user activity log    |

---

## 9. Features

| Feature                     | Status | Description                                                  |
|-----------------------------|--------|--------------------------------------------------------------|
| Google OAuth 2.0 Login      | ✅     | Secure sign-in without password handling                     |
| Demo Mode                   | ✅     | Instant access with sample data, no setup needed             |
| Gmail Inbox Display         | ✅     | View emails across Inbox, Starred, Sent, Drafts, Trash       |
| Email Reading & Threads     | ✅     | Full thread view with conversation ordering                  |
| Email Search                | ✅     | Query-based search across Gmail messages                     |
| Mark Read / Unread          | ✅     | Toggle read status via Gmail API                             |
| Star / Unstar               | ✅     | Toggle starred label                                         |
| Archive                     | ✅     | Remove from inbox                                            |
| Delete (Trash)              | ✅     | Move emails to Gmail trash                                   |
| Compose New Email           | ✅     | Full composer with To, CC, BCC, Subject, Body                |
| Send Email                  | ✅     | Send through Gmail API                                       |
| Reply to Email              | ✅     | Thread-aware reply via Gmail API                             |
| AI Email Summarization      | ✅     | Gemini-powered structured summary with action items          |
| AI Reply Generation         | ✅     | Tone-customizable reply drafts (Professional/Friendly/etc.)  |
| Reply Editing               | ✅     | Full user control — edit, regenerate, or discard before send  |
| AI Draft Assist in Compose  | ✅     | Describe what to say, AI drafts the email body               |
| Activity / History Log      | ✅     | Timeline of all user and AI actions stored in MongoDB        |
| Responsive Design           | ✅     | Desktop master-detail and mobile single-pane layout          |
| In-Memory MongoDB Fallback  | ✅     | Works offline without external database                      |
| OAuth Token Encryption      | ✅     | AES-256-CBC encrypted token storage                          |

---

## 10. Tech Stack

| Layer      | Technology                                          |
|------------|-----------------------------------------------------|
| Frontend   | React 18, Vite 5, Tailwind CSS 3, React Router 6   |
| Icons      | Lucide React                                        |
| Backend    | Node.js, Express.js 4                               |
| Database   | MongoDB Atlas / mongoose / mongodb-memory-server    |
| Auth       | Google OAuth 2.0, JWT                               |
| Email      | Gmail API v1 (googleapis)                           |
| AI         | Google Gemini API (@google/generative-ai)           |
| Security   | Helmet, CORS, AES-256-CBC token encryption          |

---

## 11. Troubleshooting

### `npm run install:all` fails

- Make sure you are using **Node.js ≥ 18**. Run `node --version` to check.
- Delete all `node_modules` folders and `package-lock.json` files, then retry:
  ```bash
  rm -rf node_modules server/node_modules client/node_modules
  rm -f package-lock.json server/package-lock.json client/package-lock.json
  npm run install:all
  ```

### Backend can't connect to MongoDB

- If `MONGODB_URI` is empty or the connection fails, the app **automatically falls back** to an in-memory MongoDB — you should see a log message like:
  ```
  ℹ️  No MONGODB_URI provided. Initializing local in-memory MongoDB server...
  ✅ In-memory MongoDB server started successfully
  ```
- If you're using MongoDB Atlas, ensure your IP is whitelisted and credentials are correct.

### Google OAuth returns an error

- Verify that `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI` are correctly set in `server/.env`.
- Ensure `http://localhost:5000/api/auth/google/callback` is added as an **Authorized redirect URI** in Google Cloud Console.
- Make sure your email is listed as a **Test User** in the OAuth consent screen.

### AI features return fallback responses

- If you see `modelUsed: "deterministic-fallback"`, it means the `GEMINI_API_KEY` is not set or the Gemini API is unreachable.
- Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey) and add it to `server/.env`.

### Port already in use

- If port 5000 or 5173 is busy, change the port in `server/.env` (`PORT=5001`) or `client/vite.config.js` (`server.port`).

---

## License

MIT
