import { redirect } from "next/navigation";
import AdminDashboardClient from "@/components/admin/admin-dashboard-client";
import { getAdminDashboardData } from "@/lib/admin-dashboard";

export default async function HmAdminDashboardPage() {
  const data = await getAdminDashboardData("hm");
  if (!data) redirect("/hm/admin");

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
      scope="hm"
    />
  );
}
