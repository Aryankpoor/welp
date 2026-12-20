import { betterAuth } from "better-auth";
import { APIError, getOAuthState } from "better-auth/api";
import { eq } from "drizzle-orm";
import { emailOTP } from "better-auth/plugins";
import { Resend } from "resend";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "@/app/db";
import * as schema from "@/app/db/schema";
import { isSupportedSignupNationality, TERMS_VERSION } from "@/lib/signup-policy";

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
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

type GoogleSignupState = {
  nationality?: unknown;
  termsAcceptedAt?: unknown;
  termsVersion?: unknown;
};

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
  account: {
    encryptOAuthTokens: true,
    accountLinking: { enabled: true, requireLocalEmailVerified: true },
  },
  user: {
    additionalFields: {
      nationality: { type: "string", required: false, input: true },
      termsAcceptedAt: { type: "date", required: false, input: true },
      termsVersion: { type: "string", required: false, input: true },
      hasCompletedGuide: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  ...(googleClientId && googleClientSecret ? {
    socialProviders: {
      google: {
        clientId: googleClientId,
        clientSecret: googleClientSecret,
        disableImplicitSignUp: true,
        requireEmailVerification: true,
        prompt: "select_account" as const,
      },
    },
  } : {}),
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
        async before(createdUser, ctx) {
          let nationality: unknown = createdUser.nationality;
          let termsAcceptedAt: unknown = createdUser.termsAcceptedAt;
          let termsVersion: unknown = createdUser.termsVersion;
          if (ctx.path === "/callback/:id") {
            const state = await getOAuthState<GoogleSignupState>();
            nationality = state?.nationality;
            termsAcceptedAt = state?.termsAcceptedAt;
            termsVersion = state?.termsVersion;
          }

          const acceptedAt = termsAcceptedAt instanceof Date
            ? termsAcceptedAt
            : typeof termsAcceptedAt === "string" ? new Date(termsAcceptedAt) : null;
          if (!isSupportedSignupNationality(nationality) || !(acceptedAt instanceof Date) || !Number.isFinite(acceptedAt.getTime()) || acceptedAt.getTime() > Date.now() + 60_000 || termsVersion !== TERMS_VERSION) {
            throw new APIError("BAD_REQUEST", { message: "Choose a country and accept the current Terms before creating your account." });
          }
          return { data: { nationality: nationality.trim(), termsAcceptedAt: acceptedAt, termsVersion: TERMS_VERSION } };
        },
        async after(createdUser, ctx) {
          // Only send signup verification after a genuinely new user row is created.
          await db.update(schema.user).set({ hasCompletedGuide: false }).where(eq(schema.user.id, createdUser.id));
          if (ctx.path === "/callback/:id") return;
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
