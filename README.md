<div align="center">

# Welp 🧾

### Invoicing that keeps the busywork out of the way.

A focused billing workspace for managing customers, preparing polished invoices, sending them by email, and keeping track of payment follow-up.

Welp also offers a public, no-account [one-time invoice tool](https://welp.co.in/quick-invoice). Visitors can prepare one invoice, download a PDF, or email it after verifying their own source email.

[Open Welp](https://welp.co.in) · [Source code](https://github.com/Aryankpoor/welp) · [AGPL-3.0 license](LICENSE) · [Help Center](https://welp.co.in/help) · [Policies](https://welp.co.in/legal/terms)

</div>

---

## Contents

- [What Welp does](#what-welp-does)
- [Product guide](#product-guide)
- [One-time invoice without an account](#one-time-invoice-without-an-account)
- [Invoice and payment lifecycle](#invoice-and-payment-lifecycle)
- [Privacy and account controls](#privacy-and-account-controls)
- [Security and abuse controls](#security-and-abuse-controls)
- [Technology and architecture](#technology-and-architecture)
- [Repository map](#repository-map)
- [Local development](#local-development)
- [Environment variables](#environment-variables)
- [Database workflow](#database-workflow)
- [Cloudflare R2 setup](#cloudflare-r2-setup)
- [Deployment](#deployment)
- [Known boundaries](#known-boundaries)
- [Contributing](#contributing)
- [License](#license)

## What Welp does

Welp brings together the everyday work around billing: save customer details, create itemized invoices, review and download them, email a formatted copy, and return later to update or remove an invoice. The workspace is designed for independent professionals and small teams that want a clear record without building a process from spreadsheets and email threads.

Welp can include payment instructions with an invoice. For eligible creators in India, it supports manual UPI instructions and a QR code. Welp does not act as a payment gateway, hold money, or verify that a transfer settled.

## Product guide

### Accounts and navigation

Create an account with your name, selected country, email, and password. Email verification is required. Once signed in, the fixed sidebar leads to the home page, invoice creation, invoice history, customers, settings, Help Center, documentation, and policy pages. The first-time walkthrough can be skipped and replayed from the Help Center.

The public landing page, legal pages, and documentation are separate from the private workspace. Account and workspace API requests require a valid Better Auth session.


### Customers

Add a customer's name, email address, and billing address once, then select that customer during invoice creation. From Customers, you can edit those details or remove the customer record. Renaming a customer also updates the saved customer name on their linked invoices so those invoices continue to resolve to the edited record.

### Create an invoice

1. Add your sender payment information in **Settings → Payment options**.
2. Open **Create invoice** and choose one of your saved customers.
3. Enter an invoice title and optional due date.
4. Add one or more line items. Each item has a name, unit cost, and whole-number quantity; Welp calculates the line price and invoice total.
5. If available, opt into manual UPI instructions and choose a suggested link expiry. The expiry is informational; the page remains available after that date.
6. Review the invoice, then download it or send it to the customer's email address.

Invoice numbers use the invoice's sequential database ID with a display prefix and zero padding, for example `INV-000017`. The invoice stores a currency snapshot at creation so later payment-option changes do not relabel an older invoice.

### Review, edit, and delete invoices

**Invoice history** lists saved invoices, their amounts and currencies, and the most relevant activity or payment state. Use **View** to open an invoice, **Edit** to change its customer, title, due date, or line items, and **Delete** to permanently remove it.

Editing is limited to unpaid invoices with no uploaded customer proof, so changes do not rewrite a recorded payment or the details associated with submitted proof. If a revised invoice had already been emailed, send it again after saving; Welp does not silently email revisions. A paid or partially paid invoice must first be returned to an editable unpaid state by correcting its payment status.

Deleting an invoice is permanent. The confirmation explains that the invoice and its attached payment proof files will be removed. Download a copy before deletion if you need one. The action also removes the invoice's private payment page.

### Send and download

The invoice view renders a printable invoice with issuer and customer information, line items, totals, optional due date, saved currency, and the configured invoice logo. **Download** uses the browser's print-to-PDF flow. **Send invoice** delivers a formatted email through Resend to the saved customer email. If a payment page is available, the email links to it; the sender's UPI ID is not printed directly in the email body.

### Payment options and manual UPI

Invoice creation and email delivery are not gated on country. The creator selects their country during registration and can change it in **Settings → Profile**. UPI setup is offered only when the selected country is India. Add a valid UPI ID in **Settings → Payment options** before enabling UPI on an invoice. The creator can choose whether the UPI ID appears on the invoice itself.

The recipient's private, unguessable payment page shows invoice details, payment status, and—when the creator is eligible—UPI instructions and a QR code. The recipient can upload up to five proof files (JPG, PNG, WEBP, or PDF, up to 10 MB each) and then report that they completed payment. For invoices without UPI, the page still supports proof upload and customer payment reporting, but it does not show UPI details or UPI link activity.

Customer-reported payment is not the same as a verified payment. The invoice creator must inspect the proof and check their own bank or UPI account before recording a full or partial payment. Welp does not move funds or confirm a transfer. Payment-link access can be recorded for eligible UPI invoices; a visit alone does not show that the customer paid.

### Record full, partial, and reversed payments

On an invoice view, the creator can record the invoice as paid in full or enter a partial amount received. A partial amount must be greater than zero and less than the invoice total; decimals are supported. Invoice history displays partial amounts with the saved currency. If a payment is reversed or recorded incorrectly, the creator can mark the invoice unpaid again and update the record.

Due dates are optional. An unpaid invoice past its due date is shown as overdue in history. The date does not disable the payment page or prevent a late payment.

## One-time invoice without an account

The homepage links to **Create a one-time invoice** at `/quick-invoice`. This flow is for someone who needs one invoice without opening a Welp workspace:

1. Enter the sender name and source email. Welp sends a short-lived code to that address and requires verification before delivery.
2. Enter customer name and email, optional billing address, invoice title, currency, optional due date, and up to 20 named items with unit prices and whole-number quantities.
3. Preview the invoice in the browser. **Download PDF** opens the browser print dialog, where the visitor can save it. The invoice is not added to account history.
4. To email it, confirm that the recipient is authorized to receive the invoice and send it to the chosen customer email. The recipient sees the sender name and verified source address; replies go to that address. Welp sends through its verified Resend sender.

Guest invoices are not inserted into the account, customer, or invoice tables and do not appear in invoice history. Guest mode has no saved customer management, saved bank/payment information, UPI settings, customer payment page, proof upload, payment tracking, or reusable invoice history. The visitor must save their own PDF if they need a copy later.

The guest endpoints validate and bound fields server-side, reject cross-origin requests, require source-email verification, and apply request limits. The existing limiter stores HMAC-derived bucket identifiers rather than raw IP addresses; these security identifiers are eligible for cleanup after 24 hours. Welp does not store guest invoice fields in its application database. The service processes customer and invoice information temporarily to render or send the document. It stores only an anonymous daily aggregate count of guest invoices prepared for preview; usage totals contain no invoice fields or visitor identifiers. Resend processes and retains email content and delivery metadata under its own policies; hosting providers may also retain operational metadata or logs. Welp cannot promise every transient provider-side copy is absent. Do not use guest mode to send unsolicited invoices or harass people.

### Custom invoice logo

Add or replace an invoice logo in **Settings → Payment options**. Welp accepts common image formats and serves the saved logo through the private invoice-payment context. Removing the logo stops it from appearing on newly rendered invoice views and emails.

### Help Center and documentation

The Help Center contains direct links to the feature guide, a replay control for the first-time walkthrough, a visible support form, and the support email address. Documentation is divided into short topic pages for onboarding, customers, invoices, payments, proof and status, settings, privacy controls, and developer setup.

### Settings

- **Profile:** manage the name, verified email, selected country, privacy settings, data export, and account deletion.
- **Payment options:** manage sender/account information, currency, UPI ID and invoice visibility, and the custom invoice logo.

## Invoice and payment lifecycle

The usual flow is:

```text
Create invoice → Review/download or email → Recipient opens payment page
                                      ↓
                     Optional proof upload and customer report
                                      ↓
                Creator verifies funds independently and records status
```

Typical invoice states include awaiting payment, customer-reported payment, partial payment, paid, and overdue. Opening a page, uploading proof, or submitting a customer report does not mark an invoice paid. Only the creator's authenticated payment-status action records full, partial, or unpaid status.

## Privacy and account controls

Welp publishes separate Terms, Privacy Notice, and Data Retention pages. Signup requires acceptance of the Terms and records the accepted policy version and timestamp.

Creators can choose an uploaded-proof retention period from 3 to 1,825 days, or choose no automatic expiry. The default is 365 days. A scheduled task checks proof expiry, removes eligible proof objects and records, and creates in-app notices and email notices when email delivery is configured. The retention setting applies to payment proof files; it is not a universal expiry policy for invoices, customer records, or account data.

The **Download my data** flow estimates bundle size and preparation time, then produces a ZIP containing a readable PDF summary, structured JSON, uploaded payment proofs, and the invoice logo when present. The online export has a 45 MB limit; contact support if a larger export is needed.

Account deletion removes active Welp account rows and associated private R2 files. Welp does not currently maintain a separate legal archive. Copies already delivered to recipients and data in infrastructure backups or provider logs may continue under their respective retention periods. Review the live policy pages before using the product for records that must be retained by law; the repository's policy text is product documentation, not legal advice.

## Security and abuse controls

- Authentication and session checks protect workspace API routes.
- Invoice actions are scoped to the authenticated owner. Public recipient pages use unguessable payment tokens rather than sequential invoice IDs.
- Proof files live in a private R2 bucket. Uploads use short-lived presigned URLs; upload confirmation checks declared size, content type, and file signature. Creator access checks invoice ownership.
- The contact form validates its origin, uses a honeypot field, limits message lengths, and applies a server-side request rate limit.
- Signup checks, invoice creation, customer creation/editing, invoice email sending, and payment/proof endpoints have server-side request limits. Rate-limit identifiers are stored as HMACs rather than raw IP addresses.
- [`src/app/robots.ts`](src/app/robots.ts) generates `/robots.txt` and asks compliant crawlers to avoid workspace routes, APIs, and tokenized payment pages. Robots rules are public guidance, not access control; malicious crawlers may ignore them.

For additional blocking against abusive bots, configure the hosting provider's firewall or a web application firewall. Keep credentials out of client-side code and repository history.

## Technology and architecture

| Concern | Technology |
| --- | --- |
| Web framework and server routes | Next.js 14 App Router |
| UI | React 18, TypeScript, Tailwind CSS, Radix UI |
| Database | Neon serverless PostgreSQL |
| Data access | Drizzle ORM and Drizzle Kit |
| Email | Resend and React Email templates |
| Private files | Cloudflare R2 using the S3-compatible API |
| Invoice PDF | Browser print flow via `react-to-print` |
| Payment QR | `qrcode` package |
| Hosting | Vercel (canonical domain) and Netlify (additional deployment) |

The Next.js server performs authentication, validation, ownership checks, database reads/writes, email delivery, and R2 signing. Neon stores users, sessions, customer records, invoice details, payment state, proof metadata, notifications, and retention preferences. R2 stores uploaded payment proof bytes and invoice logo files; it should remain private.

## Repository map

```text
src/app/
  api/                         Next.js API route handlers
    auth/                      Better Auth handler and signup email check
    invoices/                  Invoice CRUD, sending, status, proof access
    customers/                 Customer CRUD
    public/pay/[token]/         Recipient payment page data and uploads
    privacy/                   Export, retention, and account controls
    contact/                   Help Center support form delivery
    cron/retention/             Scheduled payment-proof expiry task
  components/                  Shared UI, dialogs, navigation, and walkthrough
  customers/                   Customer workspace page
  dashboard/                   Invoice creation workflow
  documentation/               User and developer guide pages
  help/                        Help Center and visible contact form
  history/                     Invoice history and actions
  invoices/[id]/               Invoice preview and payment follow-up
  legal/[document]/            Terms, Privacy Notice, Data Retention
  settings/                    Profile and payment-option settings
  db/
    schema.ts                  Drizzle schema
    actions.ts                 Shared database operations
    migrations/                SQL migrations
src/lib/                        Auth, invoice helpers, R2, rate limiting
src/app/emails/                 React Email invoice templates
docs/                           Operational guides, including R2 setup
```

### Important route map

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/sign-up`, `/sign-in` | Account entry and email verification |
| `/home` | Signed-in workspace landing page |
| `/dashboard` | Create an invoice |
| `/history` | Invoice history, edit links, deletion controls |
| `/invoices/[id]` | Invoice preview, sending, payment status, proof review |
| `/customers` | Manage saved customer records |
| `/settings/profile` | Profile and privacy/data controls |
| `/settings/payment-options` | Payment details and invoice logo |
| `/help` | Documentation links, guide replay, direct support form |
| `/documentation` | User guide and developer reference |
| `/legal/terms`, `/legal/privacy`, `/legal/data-retention` | Product policies |
| `/pay/[token]` | Public invoice-recipient payment and proof page |

## Local development

### Requirements

- Node.js compatible with the version in `.nvmrc`
- npm
- A Neon Postgres database
- Better Auth and Resend values for account verification and outbound email
- Cloudflare R2 credentials for proof uploads and invoice logos

### Install and run

```bash
git clone https://github.com/Aryankpoor/welp.git
cd welp
npm install
```

Copy `.env.example` to `.env.local`, then fill the required local values. Keep `.env.local` out of Git. Apply the Drizzle schema to the intended database and start the development server:

```bash
npm run db-create
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Before accepting a destructive Drizzle prompt, inspect the proposed change and confirm the selected database/branch. Back up data before schema changes that could drop or rewrite columns or tables.

Create a production build with:

```bash
npm run build
npm start
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEON_DATABASE_URL` | Yes | Runtime Postgres connection string; use a Neon serverless-compatible connection. |
| `BETTER_AUTH_SECRET` | Yes | Private signing/encryption secret for Better Auth and HMAC request buckets. Use a long random value. |
| `BETTER_AUTH_URL` | Yes | Canonical deployed origin used by Better Auth. Use the exact protocol and hostname. |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Recommended for multiple hosts | Comma-separated additional browser origins permitted by Better Auth. |
| `NEXT_PUBLIC_APP_URL` | Recommended | Public app base URL used by scheduled email links and client configuration. |
| `WELP_APP_URL` | Recommended | Canonical URL used in invoice email payment links. |
| `RESEND_API_KEY` | Yes for email features | Resend server-side key for verification, invoice delivery, and support email. |
| `RESEND_FROM_EMAIL` | Yes for production email | Verified sender, for example `Welp <invoices@welp.co.in>`. |
| `CRON_SECRET` | Yes for scheduled retention task | Secret bearer token used to protect `/api/cron/retention`. |
| `R2_ACCOUNT_ID` | Yes for private files | Cloudflare account ID. |
| `R2_BUCKET_NAME` | Yes for private files | Private R2 bucket name. |
| `R2_ACCESS_KEY_ID` | Yes for private files | Scoped S3-compatible access key. |
| `R2_SECRET_ACCESS_KEY` | Yes for private files | Matching private S3-compatible secret. |

Use real values only in local environment files and deployment secret settings. Do not add secrets to `NEXT_PUBLIC_*` variables, screenshots, logs, or commits. `.env.example` contains placeholders, not working credentials.


## Database workflow

The canonical schema is [`src/app/db/schema.ts`](src/app/db/schema.ts). Shared queries and mutations are in [`src/app/db/actions.ts`](src/app/db/actions.ts). SQL migration files are in [`src/app/db/migrations/`](src/app/db/migrations/).

`npm run db-create` invokes `drizzle-kit push`. It compares the TypeScript schema with the database selected by `NEON_DATABASE_URL` and may ask interactive questions about renames, constraints, or data loss. Do not confirm table truncation or dropping unless that data loss is intended. Check the Neon branch and database before applying changes. For production schema changes, prefer reviewed, additive SQL migrations and a backup/restore plan.

Core tables include Better Auth `user`, `session`, `account`, and `verification`; app tables `customers`, `invoices`, and `bank_info`; and supporting `payment_proofs`, `proof_retention_settings`, `user_notifications`, and `signup_email_check_limits`.

## Cloudflare R2 setup

R2 stores private proof files and custom invoice logos. Create a private bucket, issue credentials scoped to that bucket, and configure the variables above locally and in each hosting provider. The browser sends uploads directly to R2 using a short-lived signed URL; the server validates and confirms the object before it is linked to an invoice. Do not enable public bucket access.

Configure CORS for the exact origins that need to upload, including `https://welp.co.in` and `http://localhost:3000` during local development. Permit `PUT`, and allow the `Content-Type` header. Keep public reads disabled; creators access proof through authenticated Welp routes. Full setup instructions and a CORS example are in [`docs/r2-setup.md`](docs/r2-setup.md).

## Email setup

Keep RESEND_FROM_EMAIL configured while verifying new sender domains. Once notify.welp.co.in is verified and the transactional API key is authorized to send from it, optionally set RESEND_INVOICE_FROM_EMAIL and RESEND_ACCOUNT_FROM_EMAIL to the new sender addresses. Each falls back to RESEND_FROM_EMAIL when unset.

Once the receiving mailboxes are ready, set NEXT_PUBLIC_WELP_SUPPORT_EMAIL and NEXT_PUBLIC_WELP_PRIVACY_EMAIL. These are public contact addresses. The Help Center continues to send support form submissions to the configured support address.

For This Month on Welp, create a Resend Topic with an opt-out default and a newsletter Segment. Set RESEND_NEWSLETTER_TOPIC_ID and RESEND_NEWSLETTER_SEGMENT_ID. Set a separate server-side RESEND_MARKETING_API_KEY with Contacts access. The marketing workspace should be dedicated to Welp, since a user explicitly resubscribing can lift the global unsubscribe on their contact. Send each issue as a Broadcast with both this Segment and Topic and a visible unsubscribe link. Use updates@news.welp.co.in once that domain is verified. Keep recipients limited to subscribers, and use support@welp.co.in for replies.

## Deployment

Welp's canonical deployment is Vercel at `welp.co.in`; a Netlify deployment may also be maintained. Configure the environment variables separately in each provider and redeploy after changing them. Set `BETTER_AUTH_URL` to the origin serving the deployment, and include any additional supported origins in `BETTER_AUTH_TRUSTED_ORIGINS`.

The retention endpoint is scheduled daily through [`vercel.json`](vercel.json). Configure `CRON_SECRET`, Resend credentials, and R2 credentials in Vercel for the scheduled task. Ensure R2 CORS includes each browser origin that will upload files. Confirm the provider's function/runtime configuration is compatible with the Next.js App Router API routes.

## Known boundaries

- UPI is a manual instruction flow for creators who select India and configure an INR UPI ID. Welp does not initiate UPI transactions, charge a transaction fee, or receive or verify funds.
- Payment-page activity and customer payment reports are indicators only. The invoice creator verifies receipt independently and records the status.
- Proof retention currently applies to uploaded payment proof files. It does not automatically expire customer records, invoice records, or account profiles.
- Account deletion removes active account records and stored R2 objects but does not erase recipient copies, infrastructure backups, or provider logs. There is no separate legal archive implementation at this time.
- `robots.txt` asks well-behaved crawlers to avoid private and tokenized routes; it cannot block bots that ignore the standard.

Read the live [Terms](https://welp.co.in/legal/terms), [Privacy Notice](https://welp.co.in/legal/privacy), and [Data Retention Policy](https://welp.co.in/legal/data-retention) before using Welp with real financial records. Have qualified legal/accounting professionals validate obligations for your own business and jurisdiction.

## Contributing

Bug reports and pull requests are welcome. Include clear reproduction steps, expected behavior, and actual behavior. Remove customer details, payment proofs, credentials, and other private information from logs or screenshots before sharing them.

## License

Copyright © 2026 Aryan Kapoor and contributors.

Welp's own software is licensed under the **GNU Affero General Public License, version 3 only (AGPL-3.0-only)**. See the full [LICENSE](LICENSE). You may use, study, modify, self-host, and redistribute the software under that license, including for commercial purposes. If you modify the software and let users interact with it over a network, you must offer them the corresponding source under the AGPL, as specified in section 13.

The official hosted service is available at [welp.co.in](https://welp.co.in). The software license does not grant rights to use the Welp name or logo as a trademark or imply endorsement of independent deployments. Third-party software and assets remain subject to their respective licenses and notices.

Contributions are welcome under the same AGPL-3.0-only license; submit only changes you have the right to license.

## Links

- **Live application:** [welp.co.in](https://welp.co.in)
- **Repository:** [Aryankpoor/welp](https://github.com/Aryankpoor/welp)
- **Help Center:** [welp.co.in/help](https://welp.co.in/help)
- **Support:** [aryankap.hatbox791@simplelogin.fr](mailto:aryankap.hatbox791@simplelogin.fr)
