# BookNook
write by ai

BookNook is a small online book library built with Next.js App Router. It provides a simple interface for browsing books, authentication screens, and account-focused pages like profile and book management.

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/) (strict mode)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/) with Base UI primitives
- [better-auth](https://www.better-auth.com/) for authentication
- [MongoDB](https://www.mongodb.com/) adapter setup for auth data

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root (this file is gitignored; set the same values in your host's environment for production) and add the values required by your auth/database setup:

```env
MONGODB_URL=                    # MongoDB connection string (required)
MONGODB_DB=BookLibrary          # optional; database name
BETTER_AUTH_SECRET=             # secret used to sign auth sessions/JWTs
BETTER_AUTH_URL=                # public base URL of this app, e.g. https://example.com
NEXT_PUBLIC_BETTER_AUTH_URL=    # optional; auth client base URL (defaults to same origin)
NEXT_PUBLIC_SERVER_URI=         # base URL of the external book API (separate backend)
GOOGLE_CLIENT_ID=               # Google OAuth client id
GOOGLE_CLIENT_SECRET=           # Google OAuth client secret
```

> Note: The repository currently includes auth/database wiring, but you must provide valid environment values before those features work.

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

- `npm run dev` - Start the development server
- `npm run build` - Create a production build
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint

## Project Structure

```text
src/
  app/                  # App Router routes and layouts
    add-Books/          # Add book page
    login/              # Login page
    profile/            # User profile page
    signup/             # Signup page
  components/
    home/               # Home/navbar/profile/footer/banner components
    login/              # Login form
    signup/             # Signup form
    ui/                 # Shared UI primitives
  lib/                  # Auth and utility helpers
```

## Current Features

- Responsive navigation bar with theme toggle
- Authentication UI (login/signup) using `better-auth` client
- User menu with profile navigation and logout
- Profile page showing signed-in user details
- Add Book form UI
- Shared UI component library under `src/components/ui`

## Notes

- Some routes/folders may be scaffolded and still evolving.
- There is no automated test suite configured in this project yet.
- Before finishing changes, run:

```bash
npm run lint
npx tsc --noEmit
npm run build
```
