# Welp

> A focused workspace for managing customers and creating, saving, and sending polished invoices.

Welp brings everyday billing into one place. Keep customer records organized, create itemized invoices, and return to invoice history to review or resend a bill.

## What it does

- **Home dashboard:** Start from a dedicated landing page with direct links to the main workspace areas.
- **Customer records:** Add, review, and manage the people and organizations you bill.
- **Itemized invoices:** Include named line items, quantities, rates, and a clearly presented total.
- **Invoice history:** Reopen saved invoices and manage them from one place.
- **Download and email:** Preview and download invoices, or email a formatted invoice to its recipient.
- **Account settings:** Maintain account and payment details used in the billing workflow.
- **Authentication:** Sign in with Better Auth using email and password.

## Interface

Welp has a dark, high-contrast interface with crisp edges and a persistent left sidebar. The home page provides a quick starting point, and in-app dialogs provide feedback for important actions.

## Built with

- [Next.js](https://nextjs.org/) 14 and React
- TypeScript and Tailwind CSS
- [Better Auth](https://www.better-auth.com/)
- [Neon](https://neon.tech/) Postgres and [Drizzle ORM](https://orm.drizzle.team/)
- React Email and Resend for invoice email delivery

## Data and authentication

Welp stores application data in PostgreSQL. Drizzle provides the schema and database access layer; Better Auth stores authentication users and sessions in the same database. Customer and invoice records are associated with their owning account.

## Run locally

1. Install dependencies: `npm install`.
2. Create `.env.local` with the values listed in `.env.example`.
3. Apply the database schema: `npm run db-create`.
4. Start the development server: `npm run dev`.
5. Open [http://localhost:3000](http://localhost:3000).

Never commit local environment files or production secrets. Configure deployment variables in your hosting provider and set Better Auth's public URL to the deployment's origin.

## Project

- Live application: [welp.co.in](https://welp.co.in)
- Source code: [github.com/Aryankpoor/welp](https://github.com/Aryankpoor/welp)
