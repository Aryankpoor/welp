import { betterAuth } from "better-auth";
import { eq } from "drizzle-orm";
import { emailOTP } from "better-auth/plugins";
import { Resend } from "resend";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "@/app/db";
import * as schema from "@/app/db/schema";

const secret = process.env.BETTER_AUTH_SECRET;
if (!secret) {
  throw new Error("BETTER_AUTH_SECRET must be set to a strong, private value.");
}

const appUrl = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_APP_URL;
if (!appUrl) {
  throw new Error("Set BETTER_AUTH_URL to the deployed Welp origin (for example, https://welp.example.com).");
}
const configuredTrustedOrigins = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const trustedOrigins = [appUrl].concat(configuredTrustedOrigins).filter(
  (origin, index, origins) => origins.indexOf(origin) === index,
);

const resend = new Resend(process.env.RESEND_API_KEY || "");

export const auth = betterAuth({
  appName: "Welp",
  baseURL: appUrl,
  secret,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  user: {
    additionalFields: {
      nationality: { type: "string", required: true, input: true },
      termsAcceptedAt: { type: "date", required: true, input: true },
      termsVersion: { type: "string", required: true, input: true },
      hasCompletedGuide: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  trustedOrigins,
  databaseHooks: {
    user: {
      create: {
        async after(createdUser) {
          // Only send signup verification after a genuinely new user row is created.
          await db.update(schema.user).set({ hasCompletedGuide: false }).where(eq(schema.user.id, createdUser.id));
          await auth.api.sendVerificationOTP({
            body: { email: createdUser.email, type: "email-verification" },
          });
        },
      },
    },
  },
  plugins: [emailOTP({
    otpLength: 6,
    expiresIn: 300,
    allowedAttempts: 3,
    overrideDefaultEmailVerification: true,
    sendVerificationOnSignUp: false,
    changeEmail: { enabled: true, verifyCurrentEmail: true },
    async sendVerificationOTP({ email, otp, type }) {
      if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY must be configured to send verification codes.");
      const subject = type === "change-email" ? "Confirm your Welp email change" : "Verify your Welp email";
      const { error } = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "Welp <onboarding@resend.dev>",
        to: [email], subject,
        html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#111"><p style="font-size:20px;font-weight:700">welp.</p><h1 style="font-size:24px">Your verification code</h1><p>Enter this code in Welp to continue:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;padding:16px 0">${otp}</p><p>This code expires in 5 minutes. If you did not request it, you can ignore this email.</p></div>`,
      });
      if (error) throw new Error(error.message);
    },
  })],
});
