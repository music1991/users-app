# Users App

User management web app built with **React 19 and TypeScript**.
It consumes the [User Management API](https://github.com/music1991/UserManagementAPI) (ASP.NET Core)
and covers authentication, profile management with a profile photo editor, an admin area and a
UI available in three languages.

## Features

- Login and registration with form validation (React Hook Form + Yup)
- JWT session with **automatic refresh token** through Axios interceptors
- Session expiration warning after inactivity
- Public, protected and **role-based routes** (user / admin)
- Profile: update email and password, manage addresses and education history (create, edit, delete)
- **Profile photo editor**: upload an image or take one with the camera, crop and zoom it, or pick a
  generated avatar (cartoon, pixel art or robot, powered by DiceBear). The photo shows up in the
  navbar, the users table and the user detail page
- Admin area: user list, user detail, role changes and management of each user's addresses and studies
- **Internationalization**: Spanish, English and German, switchable from the login, register and
  navbar. Validation messages, errors and notifications are translated too, and the chosen language
  is remembered

## Tech stack

React 19, TypeScript, React Router, Axios, React Hook Form, Yup, jwt-decode, Tailwind CSS,
DiceBear, react-easy-crop, Lucide icons and React Toastify. Tests with Jest and React Testing Library.

## Project structure

```
src/
├── api/            # Axios instance (JWT + refresh interceptors) and API services
├── context/        # authentication state
├── features/
│   └── avatar/     # profile photo: per-user store, avatar generator, crop helper, editor and UserAvatar
├── i18n/           # I18nProvider, language selector and es / en / de dictionaries
├── hooks/          # business logic per domain (profile, users, addresses, studies, session timeout)
├── components/     # reusable UI: modals, tables, section cards
├── layouts/        # main layout with navbar
├── pages/          # Login, Register, Profile, Users, UserDetail
├── routes/         # public, protected and role guards
└── utils/          # validation schemas, session and date helpers
```

### Design notes

- **Translations are type-checked.** The Spanish dictionary defines the keys; the English and German
  ones must provide every key, so a missing translation breaks the build.
- **Validation schemas store translation keys** as messages, and forms translate them when they are
  displayed, so switching language also updates errors already on screen.
- **Profile photos live in the browser** (`localStorage`, one entry per user email) so the feature
  works without changing the API. The store is injected, which keeps it testable, and the photo
  follows the user when their email changes.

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
npm test    # unit and screen tests
```

## Tests

- Avatar store: save, read, remove and move a photo per user
- Avatar generator: count, uniqueness and reproducible seeds
- Profile screen: picking an avatar in the profile updates the navbar; removing it falls back to the initial
- Login screen: switching ES / EN / DE changes the texts and validation messages, and the choice is remembered

The HTTP API is mocked at the Axios boundary; everything else runs real code.
