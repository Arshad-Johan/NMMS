import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PortalLoginClient from "@/components/auth/portal-login-client";
import { getSession } from "@/lib/cookies";
import { isTeacherSessionReady } from "@/lib/teacher-dashboard";

export const metadata: Metadata = {
  title: "HM Meetings | CEO - Madurai",
  description: "Dedicated Headmaster Meetings Portal — CEO Madurai",
};

export default async function HmLoginPage() {
  const session = await getSession();
  if (session?.role === "teacher" && (await isTeacherSessionReady(session.id))) {
    redirect("/hm/dashboard");
  }

  return <PortalLoginClient variant="hm" />;
}
