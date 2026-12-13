# Cloudflare R2 setup for Welp

Welp uses R2 only for payment-proof files. Neon stores the invoice and file metadata; proof bytes stay in a private R2 bucket. The application creates a five-minute, single-object upload URL on the server, then serves downloads through an invoice-owner checked API route. No public bucket or custom domain is needed.

## 1. Create the bucket

1. In Cloudflare, open **R2 Object Storage** and create a bucket with a unique name such as `welp-payment-proofs`.
2. Keep the bucket private. Do not enable public access or attach a public custom domain.
3. Use the Standard storage class.

## 2. Create scoped credentials

Create an R2 API token scoped to this bucket with object read and write permissions. Read is needed to verify an upload and serve a proof to its invoice creator; write is needed for uploads. Keep the Access Key ID and Secret Access Key private.

Copy the account ID, bucket name, Access Key ID, and Secret Access Key into these server-only environment variables:

```text
R2_ACCOUNT_ID=...
R2_BUCKET_NAME=welp-payment-proofs
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
```

Add them to `.env.local` for local development and to the Vercel and Netlify environment settings for each environment where recipients can upload proofs. Redeploy after changing deployment variables. Never use a `NEXT_PUBLIC_` prefix for these keys.

Also set the public base URL used in invoice emails:

```text
WELP_APP_URL=https://welp.co.in
```

If a different domain becomes the canonical public site, update this variable in both deployment providers.

## 3. Configure bucket CORS

In the bucket's CORS settings, add this rule. Remove origins you do not use; include each exact app origin from which recipients may upload. Local development needs `http://localhost:3000`.

```json
[
  {
    "AllowedOrigins": [
      "https://welp.co.in",
      "https://www.welp.co.in",
      "https://welp-invoice.netlify.app",
      "http://localhost:3000"
    ],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["Content-Type"],
    "MaxAgeSeconds": 3600
  }
]
```

The client sends a `PUT` to a short-lived signed URL with the exact content type chosen for the proof. The CORS origins must match the browser's origin exactly. Do not add `GET` or enable public read; downloads go through Welp after checking invoice ownership.

## 4. Check setup

Open a UPI-enabled invoice's payment page and upload a small test image or PDF. Confirm that:

- the upload succeeds from `welp.co.in` (and localhost when testing locally);
- the object is visible in the private R2 bucket;
- the invoice creator can download it from the invoice page;
- opening the R2 object without credentials does not work.

Welp accepts JPG, PNG, WEBP, and PDF files up to 10 MB each, with up to five files per invoice. Upload URLs expire after five minutes. Creators can choose payment-proof retention in Settings; the default is one year. The scheduled retention task needs working Vercel Cron, `CRON_SECRET`, Resend, and R2 configuration to process expiry and deliver notices. See `/legal/data-retention` for the current policy details.

Cloudflare's current Standard free allowance includes 10 GB-month of storage, 1 million Class A operations, and 10 million Class B operations per month, with no egress charge. Usage beyond included amounts is billed at the rates shown on Cloudflare's [R2 pricing page](https://developers.cloudflare.com/r2/pricing/).
