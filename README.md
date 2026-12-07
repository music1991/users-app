# Users App

User management web app built with **React 19 and TypeScript** as a coding challenge.
It consumes the [User Management API](https://github.com/music1991/UserManagementAPI) (ASP.NET Core)
and covers authentication, profile management and an admin area.

## Features

- Login and registration with form validation (React Hook Form + Yup)
- JWT session with **automatic refresh token** through Axios interceptors
- Session expiration warning after inactivity
- Public, protected and **role-based routes** (user / admin)
- Profile: update email and password, manage addresses and education history (create, edit, delete)
- Admin area: user list, user detail, role changes and management of each user's addresses and studies

## Tech stack

React 19, TypeScript, React Router, Axios, React Hook Form, Yup, jwt-decode, Tailwind CSS,
Lucide icons and React Toastify.

## Project structure

```
src/
├── api/        # Axios instance (JWT + refresh interceptors) and API services
├── context/    # authentication state
├── hooks/      # business logic per domain (profile, users, addresses, studies, session timeout)
├── components/ # reusable UI: modals, tables, section cards
├── layouts/    # main layout with navbar
├── pages/      # Login, Register, Profile, Users, UserDetail
├── routes/     # public, protected and role guards
└── utils/      # validation schemas, session and date helpers
```

## Getting started

Requirements: Node.js 18+ and the [User Management API](https://github.com/music1991/UserManagementAPI) running.

```bash
npm install
```

Create `.env.local` in the project root:

```
REACT_APP_BASE_URL_USERS_MANAGEMENT_API=https://localhost:<api-port>/api
```

```bash
npm start   # http://localhost:3000
```
