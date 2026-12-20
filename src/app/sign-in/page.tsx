import AuthForm from "@/app/components/AuthForm";

export default function SignInPage() {
  const googleAuthEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  return <AuthForm mode="sign-in" googleAuthEnabled={googleAuthEnabled} />;
}
