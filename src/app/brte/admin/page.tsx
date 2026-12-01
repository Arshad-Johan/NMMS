import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PortalLoginClient from "@/components/auth/portal-login-client";
import { getSession } from "@/lib/cookies";

export const metadata: Metadata = {
  title: "BRTE Meetings Admin | CEO - Madurai",
  description: "BRTE Meetings Administration — CEO Madurai",
};

export default async function BrteAdminLoginPage() {
  const session = await getSession();
  if (session?.role === "admin") {
    redirect("/brte/admin/dashboard");
  }

  return <PortalLoginClient variant="brte-admin" />;
}
