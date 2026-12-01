import { redirect } from "next/navigation";
import TeacherDashboardClient from "@/components/teacher/teacher-dashboard-client";
import { getTeacherDashboardData } from "@/lib/teacher-dashboard";

export default async function TeacherDashboard() {
  const data = await getTeacherDashboardData();
  if (!data) redirect("/login");

  return (
    <TeacherDashboardClient
      teacher={data.teacher}
      stats={data.stats}
      assignedSessions={data.assignedSessions}
      recentAttendance={data.recentAttendance}
    />
  );
}
