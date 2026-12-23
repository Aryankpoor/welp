import AuthForm from "@/app/components/AuthForm";
import AdminPasskeySignIn from "@/app/components/AdminPasskeySignIn";

export default function SignInPage() {
  return (
    <>
      <AuthForm mode="sign-in" />
      {process.env.WELP_ADMIN_USER_ID && !process.env.WELP_ADMIN_ENROLLMENT_USER_ID && (
        <div className="workspace-page">
          <AdminPasskeySignIn />
        </div>
      )}
    </>
  );
}
