import { redirect } from "next/navigation";
import AdminDashboardClient from "@/components/admin/admin-dashboard-client";
import { getAdminDashboardData } from "@/lib/admin-dashboard";

export default async function BrteAdminDashboardPage() {
  const data = await getAdminDashboardData("brte");
  if (!data) redirect("/brte/admin");

  return (
    <AdminDashboardClient
      adminName={data.adminName}
      availableSchoolTypes={data.availableSchoolTypes}
      availableBlocks={data.availableBlocks}
      availableBrteBlocks={data.availableBrteBlocks}
      stats={data.stats}
      initialSessions={data.initialSessions}
      initialBrteSessions={data.initialBrteSessions}
      initialSchools={data.initialSchools}
      initialAttendance={data.initialAttendance}
      scope="brte"
    />
  );
}
