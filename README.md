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

- **Demo Authentication**: Time-bound credentials issued through Supabase service role helpers
- **Protected Routes**: Cookie-based route protection for dashboard and authenticated areas
- **Waitlist Capture**: Lead generation through waitlist signup flows
- **Demo Requests**: Interactive demo request forms for sales engagement
- **Responsive Design**: Mobile-first UI with smooth animations

## Authentication

ROTA uses Supabase as a secure credential store for demo access with the following features:

- **Issued Demo Credentials**: The go-to-market team provisions credentials manually—there is no public signup
- **Session Tokens**: Successful logins receive a signed cookie backed by hashed records in `demo_sessions`
- **Protected Routes**: The `/dashboard` route validates the demo session before rendering any content
- **Service Role Access**: All credential operations happen on the server using the Supabase service role key

### Authentication Components

- `src/components/auth/LoginForm.tsx` - Demo credential sign-in dialog
- `src/components/layout/Header.tsx` - Launches login and handles sign-out UI
- `src/lib/demo-auth.ts` - Server-only helpers for hashing and session management
- `src/app/actions/auth.ts` - Server actions for login, logout, and issuing credentials

### Protected Routes

Routes can be protected by adding them to the middleware matcher in `middleware.ts`.

Currently protected:

- `/dashboard` - Requires authentication

## Key Components

### Authentication Flow

1. A team member issues a credential with `issueDemoAccount` (or via SQL) and shares it with the prospect
2. The recipient signs in via the header login dialog using the provided username or email plus password
3. A secure `demo_session` cookie is created and the hashed token is stored in Supabase
4. Subsequent server renders validate the session before showing protected content
5. Sessions expire automatically based on account and session TTL or can be revoked manually

### Authentication Architecture

- **Server**: Uses Supabase service role helpers in `demo-auth.ts` for reads/writes
- **Client**: Invokes server actions for sign-in/sign-out; session state is tracked via a cookie
- **Route Guarding**: Server components and middleware validate the `demo_session` cookie
- **Session Storage**: Tokens are hashed and persisted inside `demo_sessions`

## Supabase Setup

### Environment Variables

Create a `.env.local` file with the following variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
# Optional: override default 24h session lifetime
DEMO_SESSION_TTL_HOURS=24
```

### Database Migrations

The project includes SQL migration files in `supabase/migrations/`. To set up your database:

#### Option 1: Using Supabase Dashboard (Easiest)

1. Open your Supabase project
2. Go to **SQL Editor**
3. Copy and paste the contents of each migration file in order:
   - `supabase/migrations/20240101000000_create_leads_table.sql`
   - `supabase/migrations/20240101000001_create_demo_requests_table.sql`
   - `supabase/migrations/20250215000000_create_demo_auth_tables.sql`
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

**demo_accounts** - Provisioned demo credentials

- id (uuid, primary key)
- email (text, unique)
- username (text, unique)
- password_hash (text)
- expires_at (timestamptz)
- issued_to (text, optional)
- status (text enum: active, inactive, expired)
- metadata (jsonb, optional)
- created_at (timestamptz)

**demo_sessions** - Short-lived demo access tokens

- id (uuid, primary key)
- account_id (uuid, references demo_accounts)
- token_hash (text, unique)
- expires_at (timestamptz)
- created_at (timestamptz)
- ip_address (inet, optional)
- user_agent (text, optional)

All tables are created by running the migration files in `supabase/migrations/`.

Demo authentication relies on the Supabase service role—never expose that key to the client.

For detailed migration instructions, see `supabase/migrations/README.md`.

## Project Structure

```
rota/
├── src/
│   ├── app/
│   │   ├── actions/           # Server actions (forms, auth)
│   │   ├── dashboard/         # Protected demo dashboard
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

- **Can't sign in**: Verify the demo account is active, not expired, and that the service role key is set
- **Session not persisting**: Confirm the `demo_session` cookie is being set (secure cookies require HTTPS in production)
- **Redirect loops**: Ensure the middleware matcher is correctly configured and that `demo_session` cookie is present

### Environment Variables

Make sure all required environment variables are set in `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DEMO_SESSION_TTL_HOURS` (optional)

## License

This project is licensed under the MIT License. See `LICENSE` for details.

## Contributing

Issues and pull requests are welcome! Please open a discussion before large structural changes.

## Contact

will be updated

---

ROTA — bringing verifiable transparency to the global supply chain.
