import { redirect } from "next/navigation";
import { getSession } from "@/lib/cookies";

export default async function BrteDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "brte") redirect("/brte");
  return <>{children}</>;
}
