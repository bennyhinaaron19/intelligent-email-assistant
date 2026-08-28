# Intelligent Email Assistant — Software Design Document

## 1. Project Overview & Tech Stack

### Project Overview

Build a beginner-friendly full-stack web application called **Intelligent Email Assistant**.

The application connects to a user's Gmail account using **Google OAuth 2.0** and the **Gmail API**. After connecting Gmail, users can view, search, read, organize, compose, and send emails from a single dashboard.

The application also provides AI-powered features using the **Google Gemini API**:

* Summarize long emails
* Generate reply suggestions
* Allow users to edit AI-generated replies before sending

The main goal is to create a simple but practical email assistant without using unnecessarily complex technologies.

### Example Workflow

```text
User
  ↓
Open Application
  ↓
Google OAuth Login
  ↓
Connect Gmail
  ↓
Gmail API
  ↓
Fetch Emails
  ↓
Email Dashboard
  ↓
Read Email
  ↓
AI Summarization
  ↓
Generate Reply
  ↓
Edit Reply
  ↓
Send Email
```

### Tech Stack

#### Frontend

* React
* Vite
* Tailwind CSS
* React Router
* Axios
* Lucide React icons

#### Backend

* Node.js
* Express.js
* Mongoose
* Axios
* Google OAuth 2.0

#### Database

* MongoDB Atlas
* Mongoose ODM

#### AI

* Google Gemini API

#### Email Service

* Gmail API
* Google OAuth 2.0

#### Deployment

* Frontend: Vercel
* Backend: Render
* Database: MongoDB Atlas

### Why This Stack?

The application should avoid unnecessary complexity.

React provides the user interface, Express provides the backend API, MongoDB stores application data, Gmail API handles email operations, and Gemini provides AI features.

Redis, queues, WebSockets, LangChain, LangGraph, and multi-agent orchestration are intentionally excluded from the initial version.

---

# 2. Authentication & Gmail OAuth

## 2.1 Google Authentication

Users must be able to securely sign in using their Google account.

The application must use **Google OAuth 2.0**.

Users must never enter their Gmail password into the application.

### Authentication Flow

```text
User clicks "Sign in with Google"
        ↓
Google Login Page
        ↓
User grants permissions
        ↓
Google redirects to backend callback
        ↓
Backend receives OAuth authorization code
        ↓
Backend exchanges code for tokens
        ↓
Backend creates/finds user
        ↓
Backend creates application session/JWT
        ↓
User is redirected to dashboard
```

## 2.2 Gmail Permission

The application should request only the Gmail permissions required for its features.

Required Gmail capabilities:

* Read emails
* Search emails
* Modify email status
* Send emails

The application should not request unnecessary Google permissions.

## 2.3 Security Requirements

The following information must never be exposed in frontend code:

* Google Client Secret
* Gmail access tokens
* Gmail refresh tokens
* Gemini API key
* JWT secret
* MongoDB connection string

All secrets must be stored in environment variables.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=your_google_redirect_uri
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

The `.env` file must be added to `.gitignore`.

---

# 3. Email Dashboard

After successful authentication, the user should be redirected to the main dashboard.

The dashboard should contain:

* Sidebar
* Inbox
* Search bar
* Compose button
* Email list
* User profile
* Logout button

### Sidebar

The sidebar should contain:

* Inbox
* Starred
* Sent
* Drafts
* Archived
* Trash

### Email List

Each email item should display:

* Sender
* Subject
* Short preview
* Date/time
* Read/unread status
* Star status
* Attachment indicator if available

Unread emails should be visually different from read emails.

---

# 4. Email Reading

Users must be able to open an email from the dashboard.

The email page should display:

* Sender name
* Sender email
* Recipient
* Subject
* Date
* Email body
* Attachments if available
* Star button
* Archive button
* Delete button
* Mark read/unread button
* Reply button
* AI Summary button

When an email is opened, the application should mark it as read through the Gmail API.

---

# 5. Email Threads

The application should support Gmail email threads.

When multiple messages belong to the same Gmail conversation, they should be displayed together.

Example:

```text
Conversation

John
  ↓
Original email

You
  ↓
Your reply

John
  ↓
Follow-up email
```

The user should be able to read all messages in the thread.

The application should use Gmail's thread information rather than creating its own complicated thread system.

---

# 6. Email Search

Users must be able to search their Gmail messages.

Example searches:

```text
invoice
```

```text
meeting tomorrow
```

```text
from:john@gmail.com
```

```text
subject:project
```

The frontend sends the search request to the backend.

```text
Frontend
   ↓
GET /api/emails/search?q=invoice
   ↓
Express Backend
   ↓
Gmail API
   ↓
Search Results
   ↓
Frontend
```

The backend must communicate with Gmail instead of exposing Gmail API credentials to the frontend.

---

# 7. Basic Email Management

Users must be able to perform basic Gmail actions.

## 7.1 Mark as Read

User can mark an email as read.

## 7.2 Mark as Unread

User can mark an email as unread.

## 7.3 Star Email

Users can add or remove a star.

## 7.4 Archive

Users can archive an email.

## 7.5 Delete

Users can move an email to the Gmail trash.

All these actions should be performed through the backend and Gmail API.

---

# 8. AI Email Summarization

The application must provide an AI summarization feature.

When the user opens a long email and clicks:

```text
Summarize with AI
```

the frontend sends the email content to the backend.

```text
User
 ↓
Click Summarize
 ↓
Frontend
 ↓
Backend
 ↓
Gemini API
 ↓
AI Summary
 ↓
Frontend
```

The AI should produce a short and useful summary.

Example:

```text
Summary

John is requesting the project report by Friday.
He also wants the updated budget included in the report.
```

The summary should be displayed separately from the original email.

## 8.1 AI Safety

The application must not automatically send AI-generated content.

The user must always review AI-generated content before sending.

---

# 9. AI-Generated Replies

The application should allow users to generate a reply using AI.

Example:

```text
Original Email:

Hi Aaron,

Could you please send me the project report by Friday?

Thanks,
John
```

User clicks:

```text
Generate Reply
```

Gemini generates something like:

```text
Hi John,

Sure, I will send the project report by Friday.

Thanks,
Aaron
```

The generated reply must appear inside an editable text box.

---

# 10. Reply Editing

AI-generated replies must never be sent automatically.

The user should be able to:

* Edit the reply
* Delete the generated reply
* Regenerate the reply
* Send the reply

Example interface:

```text
AI Generated Reply

┌──────────────────────────────────────┐
│ Hi John,                             │
│                                      │
│ Sure, I will send the report by      │
│ Friday.                              │
│                                      │
│ Thanks,                              │
│ Aaron                                │
└──────────────────────────────────────┘

[ Regenerate ]       [ Send Reply ]
```

The user remains in control of the final message.

---

# 11. Email Composition

Users must be able to compose a new email.

The compose window should contain:

* To
* Cc
* Bcc
* Subject
* Message
* Send button
* Close button

Example:

```text
To: john@example.com

Subject: Project Update

Message:
Hello John,

Here is the latest project update.

Thanks,
Aaron

[ Send ]
```

The email should be sent through the Gmail API.

---

# 12. Email Sending

When the user clicks Send:

```text
Frontend
   ↓
POST /api/emails/send
   ↓
Backend
   ↓
Gmail API
   ↓
Email Sent
   ↓
Frontend Success Message
```

The backend must verify that the user has a valid Gmail connection before attempting to send.

If Gmail authentication has expired, the application should display a clear message asking the user to reconnect their Google account.

---

# 13. Email History / Activity

The application should provide a simple activity/history page.

It should display important actions performed by the user.

Example:

```text
Activity

Today

2:30 PM
AI summary generated
Email: Project Update

2:35 PM
Reply generated
Email: Project Update

2:40 PM
Email sent
To: john@example.com

3:10 PM
Email archived
Email: Meeting Reminder
```

This history should be stored in MongoDB.

The history does not need to store the complete contents of every email.

---

# 14. Backend API

The backend should provide REST APIs.

## Health

```text
GET /api/health
```

Returns backend status.

## Authentication

```text
GET /api/auth/google
```

Starts Google OAuth.

```text
GET /api/auth/google/callback
```

Handles Google OAuth callback.

```text
GET /api/auth/me
```

Returns the currently authenticated user.

```text
POST /api/auth/logout
```

Logs the user out.

## Emails

```text
GET /api/emails
```

Fetches inbox emails.

```text
GET /api/emails/:id
```

Fetches a specific email.

```text
GET /api/emails/search?q=
```

Searches Gmail messages.

```text
POST /api/emails/:id/read
```

Marks an email as read.

```text
POST /api/emails/:id/unread
```

Marks an email as unread.

```text
POST /api/emails/:id/star
```

Stars an email.

```text
POST /api/emails/:id/archive
```

Archives an email.

```text
DELETE /api/emails/:id
```

Moves an email to trash.

```text
POST /api/emails/send
```

Sends a new email.

```text
POST /api/emails/:id/reply
```

Sends a reply.

## AI

```text
POST /api/ai/summarize
```

Generates an email summary.

```text
POST /api/ai/generate-reply
```

Generates an AI reply.

## Activity

```text
GET /api/activity
```

Returns user activity/history.

---

# 15. Database Design

MongoDB Atlas should be used as the database.

The initial application only needs a small number of collections.

## 15.1 Users Collection

Stores application user information.

Example:

```text
User
├── _id
├── googleId
├── name
├── email
├── profilePicture
├── createdAt
└── updatedAt
```

## 15.2 GmailConnections Collection

Stores Gmail connection information.

Example:

```text
GmailConnection
├── _id
├── userId
├── googleId
├── accessToken
├── refreshToken
├── expiryDate
├── scopes
├── createdAt
└── updatedAt
```

OAuth tokens must be protected and must never be returned to the frontend.

## 15.3 Activity Collection

Stores user activity.

Example:

```text
Activity
├── _id
├── userId
├── action
├── emailId
├── description
├── createdAt
```

Possible actions:

```text
EMAIL_READ
EMAIL_SENT
EMAIL_REPLIED
EMAIL_ARCHIVED
EMAIL_DELETED
EMAIL_STARRED
AI_SUMMARY
AI_REPLY
```

---

# 16. Frontend Pages

The application should use React Router.

## `/`

Landing page.

Contains:

* Application name
* Short description
* AI feature explanation
* Sign in button

## `/login`

Google login page.

Contains:

```text
Intelligent Email Assistant

[ Continue with Google ]
```

## `/dashboard`

Main email dashboard.

Contains:

* Sidebar
* Search
* Inbox
* Email list
* Compose button

## `/email/:id`

Email reading page.

Contains:

* Email content
* Email actions
* AI summary
* Reply section

## `/compose`

Email composition page/modal.

Contains:

* Recipient
* Subject
* Message
* Send button

## `/activity`

Activity/history page.

Contains:

* User actions
* AI actions
* Email actions

## `/settings`

Basic settings page.

Contains:

* User information
* Connected Gmail account
* Disconnect Gmail
* Logout

---

# 17. Frontend Folder Structure

```text
client/
└── src/
    ├── components/
    │   ├── Navbar.jsx
    │   ├── Sidebar.jsx
    │   ├── EmailList.jsx
    │   ├── EmailItem.jsx
    │   ├── EmailViewer.jsx
    │   ├── ComposeEmail.jsx
    │   ├── SearchBar.jsx
    │   ├── AISummary.jsx
    │   └── AIReply.jsx
    │
    ├── pages/
    │   ├── Login.jsx
    │   ├── Dashboard.jsx
    │   ├── Email.jsx
    │   ├── Activity.jsx
    │   └── Settings.jsx
    │
    ├── services/
    │   └── api.js
    │
    ├── context/
    │   └── AuthContext.jsx
    │
    ├── App.jsx
    ├── main.jsx
    └── index.css
```

---

# 18. Backend Folder Structure

```text
server/
└── src/
    ├── config/
    │   ├── db.js
    │   └── env.js
    │
    ├── routes/
    │   ├── authRoutes.js
    │   ├── emailRoutes.js
    │   ├── aiRoutes.js
    │   └── activityRoutes.js
    │
    ├── controllers/
    │   ├── authController.js
    │   ├── emailController.js
    │   ├── aiController.js
    │   └── activityController.js
    │
    ├── services/
    │   ├── gmailService.js
    │   ├── aiService.js
    │   └── activityService.js
    │
    ├── middleware/
    │   └── authMiddleware.js
    │
    ├── models/
    │   ├── User.js
    │   ├── GmailConnection.js
    │   └── Activity.js
    │
    └── server.js
```

---

# 19. Backend Architecture

The backend should follow a simple layered structure.

### Routes

Routes receive HTTP requests and send them to controllers.

### Controllers

Controllers handle request and response logic.

Controllers should not contain large amounts of business logic.

### Services

Services contain the main application logic.

Examples:

```text
gmailService.js
```

Handles Gmail API operations.

```text
aiService.js
```

Handles Gemini API operations.

```text
activityService.js
```

Handles activity logging.

### Models

Mongoose models define MongoDB collections.

### Middleware

Authentication middleware verifies the user's application session.

---

# 20. Gmail Service

All Gmail API communication should happen inside:

```text
gmailService.js
```

The frontend must never directly call the Gmail API.

The service should provide functions such as:

```text
getInboxEmails()
getEmailById()
searchEmails()
markAsRead()
markAsUnread()
starEmail()
archiveEmail()
deleteEmail()
sendEmail()
replyToEmail()
```

This keeps Gmail-specific code in one place.

---

# 21. AI Service

All Gemini API communication should happen inside:

```text
aiService.js
```

The service should provide:

```text
summarizeEmail()
generateReply()
```

The Gemini API key must remain on the backend.

The frontend should communicate only with:

```text
/api/ai/summarize
```

and

```text
/api/ai/generate-reply
```

---

# 22. AI Prompt Design

The AI should receive the relevant email content and a clear instruction.

### Summarization

The prompt should request:

* Short summary
* Important points
* Required actions
* Important dates if present

Example output structure:

```text
Summary:
...

Important Points:
- ...
- ...

Action Required:
...
```

### Reply Generation

The prompt should request a professional reply based on the email.

The generated reply should not include unnecessary explanations outside the reply itself.

The application should allow the user to modify the generated text.

---

# 23. Error Handling

The application should show understandable error messages.

Examples:

### Gmail Not Connected

```text
Your Gmail account is not connected.
Please connect your Google account to continue.
```

### Gmail Authentication Expired

```text
Your Gmail connection has expired.
Please reconnect your Google account.
```

### AI Error

```text
We couldn't generate the AI response.
Please try again.
```

### Email Sending Error

```text
The email could not be sent.
Please check the recipient and try again.
```

### Backend Error

```text
Something went wrong.
Please try again later.
```

The backend should return appropriate HTTP status codes.

---

# 24. Security Requirements

The application must follow basic security practices.

### OAuth

* Use Google OAuth 2.0.
* Never request Gmail passwords.
* Never store Gmail passwords.
* Request only required Gmail permissions.

### API Keys

Gemini API keys must exist only on the backend.

### OAuth Tokens

Gmail access and refresh tokens must never be returned to the frontend.

For a production deployment, OAuth tokens should be encrypted before being stored in MongoDB.

### Environment Variables

Secrets must be stored in `.env`.

The following must never be committed to GitHub:

```text
.env
OAuth credentials
API keys
JWT secrets
MongoDB connection strings
Access tokens
Refresh tokens
```

### HTTP Security

The Express backend should use:

```text
helmet
```

for basic HTTP security headers.

CORS should allow requests only from the configured frontend URL.

---

# 25. UI/UX Requirements

The interface should have a clean and modern email-client design.

### General Requirements

* Responsive design
* Desktop support
* Mobile-friendly layout
* Loading indicators
* Error messages
* Empty states
* Confirmation messages
* Clean navigation

### Email Dashboard

The dashboard should resemble a simple email client.

```text
┌───────────────────────────────────────────────┐
│ Intelligent Email Assistant       👤 Aaron    │
├──────────────┬────────────────────────────────┤
│              │ 🔍 Search emails...            │
│ Inbox        ├────────────────────────────────┤
│ Starred      │ John                            │
│ Sent         │ Project Update                  │
│ Drafts       │ Here is the latest update...   │
│ Archived     │ Today                           │
│ Trash        ├────────────────────────────────┤
│              │ Sarah                           │
│ + Compose    │ Meeting Tomorrow               │
│              │ Are you available...            │
└──────────────┴────────────────────────────────┘
```

### AI Features

AI features should be clearly separated from normal email actions.

For example:

```text
[ Summarize with AI ]

[ Generate AI Reply ]
```

The user should always know when AI is being used.

---

# 26. Development Phases

The project should be built gradually.

## Phase 1 — Project Setup

Set up:

* React + Vite
* Tailwind CSS
* Node.js
* Express
* MongoDB Atlas
* Basic folder structure
* Environment variables

Expected result:

Frontend and backend run successfully.

---

## Phase 2 — Google Authentication

Implement:

* Google OAuth
* User creation
* Login
* Logout
* Authentication middleware
* Protected routes

Expected result:

A user can sign in using Google.

---

## Phase 3 — Gmail Connection

Implement:

* Gmail OAuth permissions
* Gmail token storage
* Gmail connection
* Gmail API setup

Expected result:

The application can access the user's Gmail account.

---

## Phase 4 — Email Dashboard

Implement:

* Inbox
* Email list
* Email viewer
* Loading states
* Error handling

Expected result:

Users can view their Gmail inbox.

---

## Phase 5 — Email Management

Implement:

* Read/unread
* Star/unstar
* Archive
* Delete
* Search
* Threads

Expected result:

Users can perform basic email-management operations.

---

## Phase 6 — Email Composition

Implement:

* Compose email
* Recipient
* Subject
* Message
* Send email
* Reply

Expected result:

Users can send emails through Gmail.

---

## Phase 7 — AI Features

Implement:

* Gemini API
* Email summarization
* AI reply generation
* Reply editing
* Regeneration

Expected result:

Users can summarize emails and generate reply suggestions.

---

## Phase 8 — Activity History

Implement:

* Activity model
* Activity logging
* Activity page

Expected result:

Users can see important actions performed in the application.

---

## Phase 9 — Security & Testing

Check:

* Environment variables
* CORS
* Helmet
* Authentication
* OAuth token protection
* API error handling
* Input validation
* `.gitignore`

Test all major features.

---

## Phase 10 — Deployment

Deploy:

```text
React Frontend → Vercel
Express Backend → Render
MongoDB → MongoDB Atlas
```

Configure production environment variables.

Update Google OAuth redirect URLs for production.

Test the complete deployed workflow.

---

# 27. Testing Requirements

The application should be manually tested for the following scenarios.

### Authentication

* Google login works
* Logout works
* Unauthenticated users cannot access protected pages

### Gmail

* Gmail connection works
* Inbox loads
* Email opens
* Search works
* Read/unread works
* Star works
* Archive works
* Delete works
* Sending works
* Reply works

### AI

* Email summarization works
* Reply generation works
* Generated reply can be edited
* AI errors are handled

### Security

* `.env` is not committed
* API keys are not visible in frontend source
* OAuth tokens are not returned to frontend
* Unauthorized API requests are rejected

### Deployment

* Frontend loads
* Backend responds
* Database connects
* Google OAuth works in production
* Gmail API works in production
* Gemini API works in production

---

# 28. Final Expected Outcome

The completed application should allow a user to:

```text
Sign in with Google
       ↓
Connect Gmail
       ↓
View Inbox
       ↓
Search Emails
       ↓
Open Email
       ↓
Summarize with AI
       ↓
Generate Reply
       ↓
Edit Reply
       ↓
Send Email
```

The final product should feel like a **simple AI-enhanced Gmail client**, rather than a complicated automation platform.

The application should demonstrate:

* Full-stack development
* React frontend development
* Express backend development
* MongoDB database usage
* Google OAuth
* Gmail API integration
* REST API development
* AI API integration
* Secure environment-variable usage
* Frontend/backend communication
* Deployment

The primary goal is to build a **working, understandable, and deployable application** that a beginner can maintain and explain during a project demonstration.

---

# 29. AI Coding Agent Instructions

If an AI coding assistant is used to build the application, it should follow these rules:

1. Build the project phase by phase.
2. Keep the technology stack simple.
3. Do not introduce Redis unless explicitly required.
4. Do not introduce LangChain or LangGraph.
5. Do not introduce a multi-agent architecture.
6. Do not introduce unnecessary microservices.
7. Keep controllers simple.
8. Put Gmail API logic inside `gmailService.js`.
9. Put Gemini API logic inside `aiService.js`.
10. Never expose API keys in frontend code.
11. Never expose Gmail OAuth tokens to the frontend.
12. Never ask users for Gmail passwords.
13. Store secrets in environment variables.
14. Never commit `.env` to GitHub.
15. Use MongoDB through Mongoose models.
16. Validate API requests.
17. Handle Gmail authentication errors clearly.
18. Always require the user to review AI-generated replies before sending.
19. Keep the UI responsive.
20. Test every phase before moving to the next phase.
21. Do not rewrite working parts of the application unnecessarily.
22. At the end of every development phase, report:

    * Files created
    * Files modified
    * Features completed
    * How to test the phase

# 30. Project Success Criteria

The project is considered complete when all of the following work:

* [ ] Google OAuth login
* [ ] Gmail account connection
* [ ] Inbox display
* [ ] Email reading
* [ ] Email threads
* [ ] Email search
* [ ] Mark read/unread
* [ ] Star/unstar
* [ ] Archive
* [ ] Delete
* [ ] Compose email
* [ ] Send email
* [ ] Reply to email
* [ ] AI email summarization
* [ ] AI reply generation
* [ ] Reply editing
* [ ] Activity/history
* [ ] MongoDB persistence
* [ ] Secure environment variables
* [ ] Backend API
* [ ] Frontend/backend integration
* [ ] Responsive UI
* [ ] Production deployment

The final application should provide a practical demonstration of how AI can be combined with a real email service to improve everyday email management while keeping the architecture simple enough for a beginner to understand.

