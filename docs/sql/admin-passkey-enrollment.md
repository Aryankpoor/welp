# Welp admin passkey enrollment

Create the passkey table in the production Neon database before enabling enrollment. Set WELP_ADMIN_ENROLLMENT_USER_ID in the production deployment to the intended account's immutable Better Auth user ID. Redeploy, sign into that account on the canonical Welp domain, and visit /settings/admin-enrollment. Enroll a primary authenticator and a backup on a separate device or hardware key.

This deployment stage only enrolls passkeys. It does not enable passkey sign-in or grant admin permissions. Remove WELP_ADMIN_ENROLLMENT_USER_ID and redeploy after enrollment to close the enrollment window. The passkey records stay in Neon for the subsequent sign-in rollout.
