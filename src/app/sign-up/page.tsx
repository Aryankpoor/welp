import AuthForm from "@/app/components/AuthForm";
import { newsletterConfigured } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

export default function SignUpPage() {
  return <AuthForm mode="sign-up" newsletterAvailable={newsletterConfigured()} />;
}
