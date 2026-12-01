import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PortalLoginClient from "@/components/auth/portal-login-client";
import { getSession } from "@/lib/cookies";
import { isTeacherSessionReady } from "@/lib/teacher-dashboard";

export const metadata: Metadata = {
  title: "NMMS Meetings | CEO - Madurai",
  description: "Dedicated NMMS Online Classes Portal — CEO Madurai",
};

export default async function NmmsLoginPage() {
  const session = await getSession();
  if (session?.role === "teacher" && (await isTeacherSessionReady(session.id))) {
    redirect("/nmms/dashboard");
  }

  return <PortalLoginClient variant="nmms" />;
}
