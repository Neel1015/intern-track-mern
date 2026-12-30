# InternTrack MERN

A full-stack internship and job application tracker built with **MongoDB Atlas, Express.js, React (Vite), and Node.js** as part of the Frigga Cloud Labs Software Developer Intern practical challenge.

## 1. Overview
InternTrack MERN lets students and job seekers log internship applications, track their status across the hiring pipeline (`Applied`, `Interview`, `Offer`, `Rejected`), filter by stage, and keep everything persisted in the cloud via MongoDB Atlas.

## 2. Tech Stack
- **Frontend:** React (Vite), Fetch API
- **Backend:** Node.js, Express.js (ES Modules)
- **Database:** MongoDB Atlas with Mongoose ODM
- **Tooling:** Nodemon, dotenv, CORS, VS Code

## 3. Features
- **Create** new internship applications (Company & Role)
- **Read** all saved applications with live total and interview counts
- **Filter** applications by status (`All`, `Applied`, `Interview`, `Offer`, `Rejected`)
- **Update** an application's status directly from the dropdown (persisted to MongoDB)
- **Delete** applications cleanly
- Centralized backend error handling middleware and modular folder structure

## 4. Folder Structure
```text
intern-track-mern/
├── backend/
│   ├── config/db.js              # MongoDB Atlas connection
│   ├── middleware/errorHandler.js# Global Express error handler
│   ├── models/Application.js     # Mongoose schema & model
│   ├── routes/applications.js    # REST CRUD endpoints
│   ├── .env.example              # Environment variable template
│   ├── package.json
│   └── server.js                 # Express app entry point
├── frontend/
│   ├── src/App.jsx               # Main React UI & API integration
│   └── package.json
├── .gitignore
└── README.md