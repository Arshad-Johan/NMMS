import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PortalLoginClient from "@/components/auth/portal-login-client";
import { getSession } from "@/lib/cookies";

export const metadata: Metadata = {
  title: "HM Meetings Admin | CEO - Madurai",
  description: "Headmaster Meetings Administration — CEO Madurai",
};

export default async function HmAdminLoginPage() {
  const session = await getSession();
  if (session?.role === "admin") {
    redirect("/hm/admin/dashboard");
  }

  return <PortalLoginClient variant="hm-admin" />;
}
