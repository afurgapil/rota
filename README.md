# ROTA - Reliable On-Chain Trace & Audit

<div align="center">
  <img src="public/logo.png" alt="ROTA Illustration" width="400" height="240"/>
  
  <h3>Supply chain truth recorded on-chain with automated audit readiness</h3>
  
  <a href="https://nextjs.org/">
    <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  </a>
  <a href="https://www.typescriptlang.org/">
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  </a>
  <a href="https://tailwindcss.com/">
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  </a>
  <a href="https://supabase.com/">
    <img src="https://img.shields.io/badge/Supabase-Postgres-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white&labelColor=202020" alt="Supabase" />
  </a>
  <a href="https://www.framer.com/motion/">
    <img src="https://img.shields.io/badge/Framer%20Motion-Animation-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion" />
  </a>
</div>

## Overview

ROTA is a landing experience for a blockchain-powered supply chain traceability platform. The site showcases the product vision with animated storytelling, captures demand through waitlist and demo request flows, and persists leads inside Supabase for follow-up by the go-to-market team.

### Key Features

- **User Authentication**: Secure sign up, sign in, and user management with Supabase Auth
- **Protected Routes**: Middleware-based route protection for dashboard and authenticated areas
- **Waitlist Capture**: Lead generation through waitlist signup flows
- **Demo Requests**: Interactive demo request forms for sales engagement
- **Responsive Design**: Mobile-first UI with smooth animations

## Authentication

ROTA uses Supabase for authentication with the following features:

- **Email/Password Authentication**: Users can sign up and sign in with email and password
- **Protected Routes**: The `/dashboard` route is protected and requires authentication
- **Session Management**: Automatic session handling with cookie-based auth
- **User Menu**: Access user account info and sign out functionality

### Authentication Components

- `src/components/auth/LoginForm.tsx` - Sign in dialog
- `src/components/auth/SignupForm.tsx` - Sign up dialog
- `src/components/auth/UserMenu.tsx` - User account menu
- `src/app/actions/auth.ts` - Server actions for auth operations

### Protected Routes

Routes can be protected by adding them to the middleware matcher in `middleware.ts`.

Currently protected:

- `/dashboard` - Requires authentication

## Key Components

### Authentication Flow

1. Users can sign up via the Sign Up button in the header
2. Email verification is required (configured in Supabase)
3. Users sign in to access their dashboard
4. Authentication state is managed via Supabase client
5. Protected routes automatically redirect unauthenticated users

### Authentication Architecture

- **Client**: Uses `@supabase/supabase-js` for browser-side auth
- **Server**: Uses `createServerClient()` for server components and actions
- **Middleware**: Handles cookie management and route protection
- **SSR**: Auth state is synced across server and client

## Supabase Setup

### Environment Variables

Create a `.env.local` file with the following variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Database Migrations

The project includes SQL migration files in `supabase/migrations/`. To set up your database:

#### Option 1: Using Supabase Dashboard (Easiest)

1. Open your Supabase project
2. Go to **SQL Editor**
3. Copy and paste the contents of each migration file in order:
   - `supabase/migrations/20240101000000_create_leads_table.sql`
   - `supabase/migrations/20240101000001_create_demo_requests_table.sql`
4. Execute each migration

#### Option 2: Using Supabase CLI

```bash
# Link to your project
supabase link --project-ref <your-project-ref>

# Run migrations
supabase db push
```

### Database Schema

The project requires the following tables in Supabase:

**leads** - Waitlist signups

- id (uuid, primary key)
- email (text)
- name (text)
- company (text, optional)
- role (text, optional)
- industry (text, optional)
- country (text, optional)
- message (text, optional)
- locale (text, optional)
- created_at (timestamp)

**demo_requests** - Demo form submissions

- All fields from leads table
- timezone (text, optional)
- use_case (text, optional)
- notes (text, optional)

All tables are created by running the migration files in `supabase/migrations/`.

Supabase Auth is automatically configured by Supabase for user authentication.

For detailed migration instructions, see `supabase/migrations/README.md`.

## Project Structure

```
rota/
├── src/
│   ├── app/
│   │   ├── actions/           # Server actions (forms, auth)
│   │   ├── auth/              # Auth pages (signup, login)
│   │   ├── dashboard/          # Protected dashboard page
│   │   ├── privacy/           # Privacy policy page
│   │   ├── terms/             # Terms of service page
│   │   ├── thank-you/         # Thank you page
│   │   ├── layout.tsx         # Root layout (html/body shell)
│   │   ├── page.tsx           # Landing page composition
│   │   └── globals.css        # Tailwind + custom styles
│   ├── components/            # Reusable UI + sections
│   │   ├── auth/              # Auth components (Login, Signup, UserMenu)
│   │   ├── forms/             # Waitlist & demo dialogs
│   │   ├── layout/            # Header, Footer
│   │   ├── sections/          # Hero, Solution, Benefits...
│   │   └── ui/                # shadcn/ui building blocks
│   ├── config/                # Site metadata / navigation
│   ├── lib/                   # Supabase client, utils, validations
├── middleware.ts              # Route protection and auth handling
├── public/                    # SVGs and static assets
└── package.json
```

## Troubleshooting

### Authentication Issues

- **Can't sign in/sign up**: Make sure Supabase environment variables are properly configured
- **Session not persisting**: Check that middleware is properly handling cookies
- **Redirect loops**: Ensure the middleware matcher is correctly configured

### Environment Variables

Make sure all required environment variables are set in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`

## License

This project is licensed under the MIT License. See `LICENSE` for details.

## Contributing

Issues and pull requests are welcome! Please open a discussion before large structural changes.

## Contact

will be updated

---

ROTA — bringing verifiable transparency to the global supply chain.
