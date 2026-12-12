<div align="center">

# Welp 🧾

### Invoicing that keeps the busywork out of the way.

A clean workspace for customer records, itemized invoices, and the follow-up that comes with getting paid.

[Open Welp](https://welp.co.in) · [View source](https://github.com/Aryankpoor/welp)

</div>

---

## The idea

Small businesses, independent makers, and freelancers often end up stitching billing together from spreadsheets, notes, and old email threads. Welp brings the recurring parts of that workflow together: remember who you bill, describe what you did, produce a readable invoice, and find it again later.

The goal is a workspace that feels focused. A user should be able to move from the home page to a customer or invoice without hunting through menus, and an invoice should be understandable both on screen and in the recipient's inbox.

## A tour of the workspace

### Home

After signing in, users land on a dedicated home page rather than being dropped into invoice creation. It acts as a launch point into the workspace's main areas. A persistent, fixed left sidebar keeps those destinations available while moving around the app.

### Customers

Customer records keep the information needed for repeat billing together. Users can add and review customer details, then select an existing customer while preparing an invoice instead of entering the same information repeatedly.

### Invoices

The invoice workflow collects a title, a customer, and line items. Each line item has a name, quantity, and rate; the interface presents the line values and total in a clear hierarchy. Saved invoices remain available in the invoice history for later review.

From there, an invoice can be previewed, downloaded, or sent by email. The email delivery includes a formatted invoice rather than a plain-text summary. Eligible creators who selected India, saved a UPI ID, and invoice in INR can add a manual UPI payment page with a QR code and a suggested expiry.

Recipients can open the UPI app or scan the QR, upload up to five JPG, PNG, WEBP, or PDF proof files (10 MB each), and mark that they completed payment. Proof uploads use short-lived presigned URLs to a private Cloudflare R2 bucket. The invoice creator sees link access, the customer's claim, and the attached files, then must independently verify their bank or UPI account and mark the invoice paid or delayed. A payment-link expiry is informational: the link remains usable after it passes.

### Settings

Account settings provide a place for account details and the billing information used on invoices. Keep this information current so newly prepared invoices carry the right sender details.

### Interaction details

The interface uses a dark, high-contrast visual system with square corners and restrained borders. Important actions provide in-app dialog or status feedback instead of default browser alert boxes. The navigation is intentionally persistent and non-collapsible so the workspace stays predictable.

## Typical workflow

1. Create an account or sign in at [welp.co.in](https://welp.co.in).
2. Add the customer you are billing, including the details needed for the invoice.
3. Open invoice creation and select that customer.
4. Add a title and one or more named line items with quantities and rates.
5. Review the invoice and its calculated total.
6. Save it, download a copy, or email it to the customer.
7. Find the saved invoice later in the invoice history.

## Technology

| Area | Technology |
| --- | --- |
| Web application | Next.js 14, React 18, TypeScript |
| Authentication | Better Auth |
| Relational database | Neon Postgres |
| Schema and queries | Drizzle ORM |
| UI styling | Tailwind CSS, Radix UI |
| Email templates | React Email |
| Email delivery | Resend |
| Private proof-file storage | Cloudflare R2 (S3-compatible API) |
| Payment QR | `qrcode` |
| Hosting | Vercel and Netlify deployments |

The application uses Better Auth for email-and-password accounts and sessions. Drizzle defines and queries the PostgreSQL data stored in Neon. Keeping auth and application data on the same database platform simplifies the server-side data layer while the hosting platform serves the Next.js app.

## Run it locally

### Requirements

- Node.js version specified in `.nvmrc`
- npm
- A Neon PostgreSQL database
- Authentication and email environment values for the features you want to run

### Setup

```bash
git clone https://github.com/Aryankpoor/welp.git
cd welp
npm install
```

Create a local `.env.local` using the variable names documented in `.env.example`. Set the database connection, Better Auth secret and public URL, plus email delivery configuration. Never commit this file or paste production secrets into source control.

Apply the schema and start the app:

```bash
npm run db-create
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

For a production build:

```bash
npm run build
npm start
```

### Deployment notes

Welp can be deployed to Vercel or Netlify. Configure the required environment variables in each provider's project settings. The Better Auth public URL must match the origin used for that deployment; if the application is served from more than one domain, list the trusted origins in the corresponding environment configuration. Use the appropriate Neon pooled connection for runtime and the direct connection when a migration workflow requires it.

## Data and privacy

Customer, invoice, UPI, and proof information is workspace data. Treat database credentials, Better Auth secrets, R2 keys, and email provider keys as secrets: store them in local environment files and deployment settings, never in commits. Test with dummy customer, bank, and proof details when experimenting. Proof files are private and are only retrieved through invoice-owner checked routes. The current product does not yet provide automatic proof expiry; see [Data Retention](https://welp.co.in/legal/data-retention) before uploading real evidence.

## Current scope

Welp supports manual UPI payment instructions for eligible Indian creators. It does not use a payment gateway, collect a transaction fee, receive or settle funds, or verify bank transfers. Creator nationality is self-declared. Payment-link visits and customer-submitted proofs are signals only, not proof that funds arrived. Automated proof analysis and user-configurable retention controls are not available yet.

## Cloudflare R2 setup

Create a **private Standard** bucket and an API token scoped to that bucket with object read/write permissions. Add the values in `.env.example` to your local `.env.local` and to the production environment variables for each hosting provider. Configure the bucket CORS rule for your app origins so browser uploads can use the short-lived signed `PUT` URLs. Full instructions and the CORS JSON are in [`docs/r2-setup.md`](docs/r2-setup.md).

## Contributing

Issues and pull requests are welcome. For a useful bug report, include the steps to reproduce, the expected behavior, and the actual behavior. Remove real customer information, credentials, and other private data from screenshots and logs.

## Links

- **Live app:** [welp.co.in](https://welp.co.in)
- **Repository:** [Aryankpoor/welp](https://github.com/Aryankpoor/welp)
