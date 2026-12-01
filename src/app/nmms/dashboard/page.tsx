import { redirect } from "next/navigation";
import TeacherDashboardClient from "@/components/teacher/teacher-dashboard-client";
import { getTeacherDashboardData } from "@/lib/teacher-dashboard";

export default async function NmmsDashboardPage() {
  const data = await getTeacherDashboardData("NMMS");
  if (!data) redirect("/nmms");

  return (
    <TeacherDashboardClient
      teacher={data.teacher}
      stats={data.stats}
      assignedSessions={data.assignedSessions}
      recentAttendance={data.recentAttendance}
      fixedMeetingType="NMMS"
    />
  );
}
