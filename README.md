# TaskProof RBAC

TaskProof RBAC is a MERN web application for assigning work to registered members, tracking deadlines, collecting image proof, and allowing an admin to verify or reject submitted work.

## Project Overview

The application has two role-based workspaces:

- Admins can view members, assign tasks, set deadlines, review image proof, approve submissions, and reject submissions with a note.
- Members can view assigned tasks, track task status, upload image proof before the deadline, and resubmit if a task is rejected.

The project uses MongoDB for user records, task records, and proof image storage. The React client is built with Vite and served by the Express server in production, which makes it suitable for single-service deployment on Railway.

## Features

- User registration and login
- JWT-based authentication
- Role-based access control for admin and member users
- Admin task assignment with deadlines
- Member task submission with image proof
- Admin verification workflow with approve/reject actions
- Deadline status tracking
- Authenticated proof image viewing
- Responsive modern dashboard UI
- Railway-ready build and start configuration

## Tech Stack

- MongoDB
- Express.js
- React
- Node.js
- Mongoose
- JWT
- Multer
- Vite
- Railway

## Folder Structure

```txt
.
├── client
│   └── src
│       ├── components
│       ├── context
│       └── pages
├── server
│   ├── middleware
│   ├── models
│   ├── routes
│   └── src
├── railway.json
├── package.json
└── README.md
```

## Environment Variables

Create `server/.env` using `server/.env.example`.

```txt
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
NODE_ENV=development
```

For Railway deployment, add these variables in the Railway service settings:

```txt
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
NODE_ENV=production
```

## Local Setup

Install root dependencies:

```bash
npm install
```

Install client and server dependencies:

```bash
npm run install-all
```

Start the development servers:

```bash
npm run dev
```

The client runs on Vite and proxies API requests to the Express server.

## Login Flow

New users can register from the register screen.

During registration, users can select:

- `Admin`
- `Member`

For evaluation, create one admin account and at least one member account. Then log in as the admin, assign a task to the member, log in as the member, submit proof, and return to the admin account to verify it.

## Core Workflow For Evaluation

1. Register an admin account.
2. Register a member account.
3. Log in as the admin.
4. Assign a task to the member with a future deadline.
5. Log in as the member.
6. Upload an image as proof and submit the task.
7. Log in as the admin again.
8. Open the submitted proof.
9. Approve or reject the task.

## Railway Deployment

This project includes `railway.json`, which tells Railway how to build and start the app.

Railway build command:

```bash
npm run build
```

Railway start command:

```bash
npm start
```

The production build works as follows:

- Railway installs dependencies.
- The React frontend is built into `client/dist`.
- The Express server starts.
- In production, Express serves both the API and the built React frontend.

Because of this, only one Railway service is required.

## Purpose Of `railway.json`

`railway.json` prevents Railway from guessing the deployment commands. It explicitly defines:

- The build command: `npm run build`
- The start command: `npm start`
- The restart behavior if the service fails

This makes deployment more predictable for evaluation.

## Verification

The project was checked with:

```bash
npm run build
```

Server JavaScript files were also checked with Node syntax validation.

## Notes

Proof images are stored in MongoDB through the task document and served through an authenticated API route. This avoids relying on Railway's temporary filesystem for uploaded files.

For stricter production security, the admin registration option can be removed after creating the first admin account.
