export function accountSender() {
  return process.env.RESEND_ACCOUNT_FROM_EMAIL || process.env.RESEND_FROM_EMAIL;
}

export function invoiceSender() {
  return process.env.RESEND_INVOICE_FROM_EMAIL || process.env.RESEND_FROM_EMAIL;
}

export function supportAddress() {
  return process.env.NEXT_PUBLIC_WELP_SUPPORT_EMAIL || "aryankap.hatbox791@simplelogin.fr";
}

export function privacyAddress() {
  return process.env.NEXT_PUBLIC_WELP_PRIVACY_EMAIL || supportAddress();
}
