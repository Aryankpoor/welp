import { removeNewsletterContact } from "@/lib/newsletter";
import { accountSender } from "@/lib/mail-addresses";
import { betterAuth } from "better-auth";
import { passkey } from "@better-auth/passkey";
import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { emailOTP } from "better-auth/plugins";
import { Resend } from "resend";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "@/app/db";
import * as schema from "@/app/db/schema";

const configuredSender = accountSender();

const secret = process.env.BETTER_AUTH_SECRET;
if (!secret) throw new Error("BETTER_AUTH_SECRET must be set to a strong, private value.");
const appUrl = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL;
if (!appUrl) throw new Error("Set BETTER_AUTH_URL to the deployed Welp origin.");
const configuredTrustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "").split(",").map((origin) => origin.trim()).filter(Boolean);
const trustedOrigins = [appUrl].concat(configuredTrustedOrigins).filter((origin, index, origins) => origins.indexOf(origin) === index);
const resend = new Resend(process.env.RESEND_API_KEY || "");

export const auth = betterAuth({
  appName: "Welp", baseURL: appUrl, secret,
  database: drizzleAdapter(db, { provider: "pg", schema: { user: schema.user, session: schema.session, account: schema.account, verification: schema.verification, passkey: schema.passkey } }),
  user: { additionalFields: { nationality: { type: "string", required: true, input: true }, termsAcceptedAt: { type: "date", required: true, input: true }, termsVersion: { type: "string", required: true, input: true }, hasCompletedGuide: { type: "boolean", required: false, defaultValue: false, input: false } } },
  emailAndPassword: { enabled: true, requireEmailVerification: true, minPasswordLength: 8, maxPasswordLength: 128 },
  trustedOrigins,
  databaseHooks: {
    session: { create: {
      async before(session, context) {
        if (session.userId === process.env.WELP_ADMIN_USER_ID && context?.path !== "/passkey/verify-authentication") {
          throw APIError.from("FORBIDDEN", { code: "ADMIN_PASSKEY_REQUIRED", message: "Verify your passkey to finish signing in." });
        }
      },
      async after(session, context) {
        if (session.userId === process.env.WELP_ADMIN_USER_ID && context?.path === "/passkey/verify-authentication") {
          await db.insert(schema.adminPasskeySession).values({ sessionId: session.id });
        }
      },
    } },
    user: {
      update: { async before(updates, context) {
        const previous = context?.context.session?.user.email;
        if (typeof updates.email === "string" && previous && updates.email !== previous) {
          await removeNewsletterContact(previous);
        }
      } },
      create: { async after(createdUser) { await db.update(schema.user).set({ hasCompletedGuide: false }).where(eq(schema.user.id, createdUser.id)); await auth.api.sendVerificationOTP({ body: { email: createdUser.email, type: "email-verification" } }); } } } },
  plugins: [...((process.env.WELP_ADMIN_ENROLLMENT_USER_ID || process.env.WELP_ADMIN_USER_ID) ? [passkey({
    rpID: new URL(appUrl).hostname,
    rpName: "Welp",
    origin: new URL(appUrl).origin,
    authenticatorSelection: { userVerification: "required", residentKey: "required" },
  })] : []), emailOTP({ otpLength: 6, expiresIn: 300, allowedAttempts: 3, overrideDefaultEmailVerification: true, sendVerificationOnSignUp: false, changeEmail: { enabled: true, verifyCurrentEmail: true }, async sendVerificationOTP({ email, otp, type }) {
    if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY must be configured to send verification codes.");
    const subject = type === "change-email" ? "Confirm your Welp email change" : "Verify your Welp email";
    const { error } = await resend.emails.send({ from: configuredSender || "Welp <onboarding@resend.dev>", to: [email], subject, html: "<div><h1>Your Welp verification code</h1><p style=\"font-size:32px\">" + otp + "</p><p>This code expires in 5 minutes.</p></div>" });
    if (error) throw new Error(error.message);
  } })],
});
