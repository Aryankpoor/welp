"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export default function AppNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const hideAppLinks = pathname === "/";

  async function signOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <nav className="flex min-h-[10vh] items-center justify-between border-b px-8">
      <Link href="/" className="text-3xl font-extrabold text-blue-700">WELP</Link>
      {!hideAppLinks && session && (
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost"><Link href="/dashboard">Create</Link></Button>
          <Button asChild variant="ghost"><Link href="/history">My Invoices</Link></Button>
          <Button asChild variant="ghost"><Link href="/customers">Customers</Link></Button>
          <Button asChild variant="ghost"><Link href="/settings">Settings</Link></Button>
        </div>
      )}
      <div className="flex items-center gap-3">
        <Link href="https://github.com/Aryankpoor/welp/blob/master/README.md" className="text-sm text-blue-700 hover:underline">Documentation</Link>
        {isPending ? null : session ? (
          <>
            <span className="hidden text-sm text-gray-600 sm:inline">{session.user.name || session.user.email}</span>
            <Button variant="outline" size="sm" onClick={signOut}>Sign out</Button>
          </>
        ) : (
          <Button asChild size="sm"><Link href="/sign-in">Sign in</Link></Button>
        )}
      </div>
    </nav>
  );
}
