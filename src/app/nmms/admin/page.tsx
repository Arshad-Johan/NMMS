import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PortalLoginClient from "@/components/auth/portal-login-client";
import { getSession } from "@/lib/cookies";

export const metadata: Metadata = {
  title: "NMMS Meetings Admin | CEO - Madurai",
  description: "NMMS Online Classes Administration — CEO Madurai",
};

export default async function NmmsAdminLoginPage() {
  const session = await getSession();
  if (session?.role === "admin") {
    redirect("/nmms/admin/dashboard");
  }

  return <PortalLoginClient variant="nmms-admin" />;
}
