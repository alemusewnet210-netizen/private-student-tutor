# Student Tutor & Training Center System

A React and TypeScript frontend with an Express and MongoDB API for students,
tutors, training centers, and administrators.

## Requirements

- Node.js and npm
- MongoDB, running locally or available through a connection URI

## Setup

Install the frontend and backend dependencies from the workspace root:

```powershell
npm --prefix client install
npm --prefix server install
```

Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and a private
`JWT_SECRET` as needed. The `.env` file is local-only and must not be committed.

Start the API and frontend in separate terminals:

```powershell
npm --prefix server start
```

```powershell
npm --prefix client run dev
```

The frontend is served by Vite at `http://localhost:5173`; the API listens on
port `5000` by default. See [server/README.md](server/README.md) for API and
database details.