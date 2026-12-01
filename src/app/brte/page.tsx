import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PortalLoginClient from "@/components/auth/portal-login-client";
import { getSession } from "@/lib/cookies";
import { prisma } from "@/db/index";

export const metadata: Metadata = {
  title: "BRTE Meetings | CEO - Madurai",
  description: "Dedicated BRTE Meetings Portal — CEO Madurai",
};

export default async function BrteLoginPage() {
  const session = await getSession();
  if (session?.role === "brte") {
    const brte = await prisma.brte.findUnique({
      where: { id: session.id },
      select: { id: true, isActive: true },
    });
    if (brte?.isActive) {
      redirect("/brte/dashboard");
    }
  }

  return <PortalLoginClient variant="brte" />;
}
